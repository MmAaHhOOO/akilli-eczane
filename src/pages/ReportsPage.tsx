import React, { useMemo, useState } from 'react';
import {
  Award,
  ChevronDown,
  ChevronRight,
  Download,
  History,
  Search,
  TrendingUp,
} from 'lucide-react';
import { ChartDataPoint, RevenueChart } from '../components/RevenueChart';
import { todayYMD, usePharmacy } from '../context/PharmacyContext';
import { formatCurrency, formatDate, formatDateTime } from '../i18n';
import {
  BatchLifecycleBadge,
  computeMedicinePerformanceReports,
  isYmdInRange,
  toLocalYMD,
} from '../utils/reportingAnalytics';

type ReportPeriod = 'daily' | 'monthly' | 'custom' | 'all';

function shiftDaysYMD(daysBack: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysBack);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

function monthsAgoFirstYMD(monthsBack: number): string {
  const now = new Date();
  const d = new Date(now.getFullYear(), now.getMonth() - monthsBack, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
}

export const ReportsPage: React.FC = () => {
  const {
    language,
    t,
    medicines,
    batches,
    sales,
    customerReturns,
    expiryOperations,
    expirySummary,
    setHistoryMedicineId,
    pushToast,
  } = usePharmacy();

  const [period, setPeriod] = useState<ReportPeriod>('daily');
  const [customStart, setCustomStart] = useState(() => shiftDaysYMD(30));
  const [customEnd, setCustomEnd] = useState(() => todayYMD());
  const [medQuery, setMedQuery] = useState('');
  const [expandedMedIds, setExpandedMedIds] = useState<Record<string, boolean>>({});

  const { startYMD, endYMD } = useMemo(() => {
    if (period === 'daily') {
      return { startYMD: shiftDaysYMD(13), endYMD: todayYMD() };
    }
    if (period === 'monthly') {
      return { startYMD: monthsAgoFirstYMD(5), endYMD: todayYMD() };
    }
    if (period === 'custom') {
      return {
        startYMD: customStart || undefined,
        endYMD: customEnd || undefined,
      };
    }
    return { startYMD: undefined, endYMD: undefined };
  }, [period, customStart, customEnd]);

  const performance = useMemo(
    () =>
      computeMedicinePerformanceReports({
        medicines,
        batches,
        sales,
        customerReturns,
        expiryOperations,
        startYMD,
        endYMD,
      }),
    [medicines, batches, sales, customerReturns, expiryOperations, startYMD, endYMD]
  );

  const filteredSales = useMemo(
    () =>
      sales
        .filter((s) => isYmdInRange(toLocalYMD(s.date), startYMD, endYMD))
        .sort((a, b) => b.date.localeCompare(a.date)),
    [sales, startYMD, endYMD]
  );

  const filteredCustomerReturns = useMemo(
    () =>
      customerReturns
        .filter((r) => isYmdInRange(r.returnDate, startYMD, endYMD))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [customerReturns, startYMD, endYMD]
  );

  const filteredExpiryOps = useMemo(
    () =>
      expiryOperations
        .filter((op) => isYmdInRange(op.operationDate, startYMD, endYMD))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [expiryOperations, startYMD, endYMD]
  );

  const summary = useMemo(() => {
    const totalRevenue = performance.totals.revenue;
    const totalCost = performance.totals.cogs;
    const grossSalesProfit = performance.totals.grossProfit;
    const expiryLosses = performance.totals.expiredLosses;
    const recoveredRefunds = performance.totals.supplierRefunds;
    const netProfit = performance.totals.netProfit;
    const margin = totalRevenue > 0 ? Math.round((netProfit / totalRevenue) * 100) : 0;
    const avgBasket = filteredSales.length > 0 ? totalRevenue / filteredSales.length : 0;

    return {
      totalRevenue,
      totalCost,
      grossSalesProfit,
      expiryLosses,
      recoveredRefunds,
      netProfit,
      margin,
      transactions: filteredSales.length,
      avgBasket,
    };
  }, [performance.totals, filteredSales.length]);

  const chartData: ChartDataPoint[] = useMemo(() => {
    const locale = language === 'ar' ? 'ar-EG' : language === 'en' ? 'en-GB' : 'tr-TR';
    const now = new Date();

    if (period === 'daily') {
      const points: ChartDataPoint[] = [];
      for (let offset = 13; offset >= 0; offset--) {
        const d = new Date();
        d.setDate(d.getDate() - offset);
        const ymd = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
          d.getDate()
        ).padStart(2, '0')}`;
        const daySales = sales.filter((s) => toLocalYMD(s.date) === ymd);
        const dayReturns = customerReturns.filter((r) => r.returnDate === ymd);
        const dayExpiryLoss = expiryOperations
          .filter((op) => op.operationDate === ymd)
          .reduce((sum, op) => sum + op.netLoss, 0);

        const dayRevenue =
          daySales.reduce((sum, s) => sum + s.totalAmount, 0) -
          dayReturns.reduce((sum, r) => sum + r.refundAmount, 0);
        const dayProfit =
          daySales.reduce((sum, s) => sum + s.profit, 0) -
          dayReturns.reduce((sum, r) => sum + r.profitReversed, 0) -
          dayExpiryLoss;

        const label = new Intl.DateTimeFormat(locale, {
          day: 'numeric',
          month: 'numeric',
        }).format(d);
        points.push({
          label,
          revenue: Number(dayRevenue.toFixed(2)),
          profit: Number(dayProfit.toFixed(2)),
        });
      }
      return points;
    }

    const points: ChartDataPoint[] = [];
    for (let mOffset = 5; mOffset >= 0; mOffset--) {
      const d = new Date(now.getFullYear(), now.getMonth() - mOffset, 1);
      const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const monthSales = sales.filter((s) => toLocalYMD(s.date).slice(0, 7) === ym);
      const monthReturns = customerReturns.filter((r) => r.returnDate.slice(0, 7) === ym);
      const monthExpiryLoss = expiryOperations
        .filter((op) => op.operationDate.slice(0, 7) === ym)
        .reduce((sum, op) => sum + op.netLoss, 0);

      const monthRevenue =
        monthSales.reduce((sum, s) => sum + s.totalAmount, 0) -
        monthReturns.reduce((sum, r) => sum + r.refundAmount, 0);
      const monthProfit =
        monthSales.reduce((sum, s) => sum + s.profit, 0) -
        monthReturns.reduce((sum, r) => sum + r.profitReversed, 0) -
        monthExpiryLoss;

      const label = new Intl.DateTimeFormat(locale, { month: 'short' }).format(d);
      points.push({
        label,
        revenue: Number(monthRevenue.toFixed(2)),
        profit: Number(monthProfit.toFixed(2)),
      });
    }
    return points;
  }, [sales, customerReturns, expiryOperations, period, language]);

  const filteredMedicineRows = useMemo(() => {
    const q = medQuery.trim().toLowerCase();
    return performance.rows
      .filter((r) => {
        if (!q) return true;
        return (
          r.medicine.name.toLowerCase().includes(q) ||
          r.medicine.barcode.toLowerCase().includes(q) ||
          r.medicine.activeIngredient.toLowerCase().includes(q)
        );
      })
      .sort(
        (a, b) =>
          b.totalRevenue - a.totalRevenue ||
          b.totalSoldQty - a.totalSoldQty ||
          b.totalPurchasedQty - a.totalPurchasedQty
      );
  }, [performance.rows, medQuery]);

  const toggleExpandMedicine = (medId: string) => {
    setExpandedMedIds((prev) => ({ ...prev, [medId]: !prev[medId] }));
  };

  const getBatchLifecycleLabel = (status: BatchLifecycleBadge): string => {
    switch (status) {
      case 'active':
        return t.common.active;
      case 'archived':
        return t.stock.archivedStatusDepleted;
      case 'expired_active':
        return t.expired.statusActiveExpired;
      case 'expired_settled':
        return t.stock.archivedStatusSettled;
      case 'legacy_sales':
        return t.reports.legacyUnlinkedBatch;
    }
  };

  const handleExportCsv = () => {
    const medHeaders = [
      t.medicines.name,
      t.medicines.barcode,
      t.reports.purchasedQty,
      t.reports.netSoldQty,
      t.reports.customerReturned,
      t.reports.sellableStock,
      t.reports.revenue,
      t.reports.cogs,
      t.reports.grossProfit,
      t.reports.expiredLoss,
      t.reports.supplierRefunds,
    ];

    const medRows = filteredMedicineRows.map((r) => [
      `"${r.medicine.name.replace(/"/g, '""')}"`,
      r.medicine.barcode,
      String(r.totalPurchasedQty),
      String(r.totalSoldQty),
      String(r.customerReturnedQty),
      String(r.currentSellableStock),
      r.totalRevenue.toFixed(2),
      r.cogs.toFixed(2),
      r.grossProfit.toFixed(2),
      r.expiredLosses.toFixed(2),
      r.supplierRefunds.toFixed(2),
    ]);

    const batchHeaders = [
      t.medicines.name,
      t.stock.batchNumber,
      t.common.status,
      t.stock.expiryDate,
      t.medicines.purchasePrice,
      t.stock.batchSalePrice,
      t.reports.purchasedQty,
      t.reports.netSoldQty,
      t.reports.customerReturned,
      t.reports.supplierReturned,
      t.reports.disposed,
      t.reports.currentQty,
      t.reports.revenue,
      t.reports.cogs,
      t.reports.grossProfit,
      t.reports.expiredLoss,
    ];

    const batchRows = filteredMedicineRows.flatMap((r) =>
      r.batches.map((b) => [
        `"${r.medicine.name.replace(/"/g, '""')}"`,
        b.batchNumber,
        `"${getBatchLifecycleLabel(b.lifecycleStatus).replace(/"/g, '""')}"`,
        b.expiryDate,
        b.unitCost.toFixed(2),
        b.salePrice.toFixed(2),
        String(b.purchasedQty),
        String(b.netSoldQty),
        String(b.customerReturnedQty),
        String(b.supplierReturnedQty),
        String(b.disposedQty),
        String(b.currentQty),
        b.revenue.toFixed(2),
        b.cogs.toFixed(2),
        b.grossProfit.toFixed(2),
        b.expiredLoss.toFixed(2),
      ])
    );

    const salesHeaders = [
      t.dashboard.receipt,
      t.common.date,
      t.pos.customerName,
      t.dashboard.cashier,
      t.pos.paymentMethod,
      t.pos.discount,
      t.reports.revenue,
      t.reports.totalCost,
      t.reports.profit,
    ];

    const salesRows = filteredSales.map((s) => [
      s.receiptNo,
      s.date.slice(0, 16).replace('T', ' '),
      `"${s.customerName.replace(/"/g, '""')}"`,
      `"${s.cashierName.replace(/"/g, '""')}"`,
      t.paymentMethods[s.paymentMethod],
      `${s.discountPercent}%`,
      s.totalAmount.toFixed(2),
      s.totalCost.toFixed(2),
      s.profit.toFixed(2),
    ]);

    const expiryHeaders = [
      t.expired.referenceNo,
      t.expired.operationDate,
      t.expired.operationType,
      t.expired.medicine,
      t.expired.batchNumber,
      t.expired.supplier,
      t.expired.qty,
      t.expired.originalCost,
      t.expired.refundAmount,
      t.expired.actualLoss,
    ];

    const expiryRows = filteredExpiryOps.map((op) => [
      op.referenceNo,
      op.operationDate,
      op.type === 'return' ? t.expired.typeReturn : t.expired.typeDisposal,
      `"${op.medicineName.replace(/"/g, '""')}"`,
      op.batchNumber,
      `"${op.supplierName.replace(/"/g, '""')}"`,
      String(op.quantity),
      op.grossCost.toFixed(2),
      op.refundAmount.toFixed(2),
      op.netLoss.toFixed(2),
    ]);

    const summaryRows = [
      [t.reports.totalRevenue, summary.totalRevenue.toFixed(2)],
      [t.reports.cogs, summary.totalCost.toFixed(2)],
      [t.reports.grossSalesProfit, summary.grossSalesProfit.toFixed(2)],
      [t.reports.recoveredRefunds, summary.recoveredRefunds.toFixed(2)],
      [t.reports.expiryLosses, summary.expiryLosses.toFixed(2)],
      [t.reports.adjustedNetProfit, summary.netProfit.toFixed(2)],
      [t.reports.potentialExpiryValue, expirySummary.potentialLoss.toFixed(2)],
    ];

    const csvContent =
      '\uFEFF' +
      [
        medHeaders.join(','),
        ...medRows.map((r) => r.join(',')),
        '',
        batchHeaders.join(','),
        ...batchRows.map((r) => r.join(',')),
        '',
        salesHeaders.join(','),
        ...salesRows.map((r) => r.join(',')),
        '',
        expiryHeaders.join(','),
        ...expiryRows.map((r) => r.join(',')),
        '',
        ...summaryRows.map((r) => r.join(',')),
      ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `akilli-eczane-rapor-${period}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    pushToast('success', t.reports.csvExported);
  };

  return (
    <div className="space-y-6">
      {/* Header + Period Tabs */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {t.reports.title}
          </h1>
          <p className="mt-1 text-sm text-slate-500">{t.reports.subtitle}</p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl overflow-x-auto">
            {(
              [
                ['daily', t.reports.dailyTab],
                ['monthly', t.reports.monthlyTab],
                ['custom', t.reports.customTab],
                ['all', t.reports.allTimeTab],
              ] as [ReportPeriod, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setPeriod(key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  period === key
                    ? 'bg-emerald-700 text-white font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>{t.common.exportCsv}</span>
          </button>
        </div>
      </div>

      {/* Custom Date Range Picker */}
      {period === 'custom' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-slate-600 whitespace-nowrap">
              {t.reports.startDate}:
            </label>
            <input
              type="date"
              value={customStart}
              onChange={(e) => setCustomStart(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-slate-600 whitespace-nowrap">
              {t.reports.endDate}:
            </label>
            <input
              type="date"
              value={customEnd}
              onChange={(e) => setCustomEnd(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>
        </div>
      )}

      {/* Summary Metrics (Including Net Customer Returns & Finalized Expiry Losses) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <p className="text-xs text-slate-500 font-medium">{t.reports.totalRevenue}</p>
          <p
            dir="ltr"
            className="mt-2 text-lg font-bold font-mono tabular-nums text-slate-900 text-start"
          >
            {formatCurrency(summary.totalRevenue)}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <p className="text-xs text-slate-500 font-medium">{t.reports.cogs}</p>
          <p
            dir="ltr"
            className="mt-2 text-lg font-bold font-mono tabular-nums text-slate-700 text-start"
          >
            {formatCurrency(summary.totalCost)}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <p className="text-xs text-slate-500 font-medium">{t.reports.grossSalesProfit}</p>
          <p
            dir="ltr"
            className="mt-2 text-lg font-bold font-mono tabular-nums text-slate-900 text-start"
          >
            {formatCurrency(summary.grossSalesProfit)}
          </p>
        </div>
        <div className="bg-white border border-red-200 rounded-2xl p-4">
          <p className="text-xs text-red-700 font-medium">{t.reports.expiryLosses}</p>
          <p
            dir="ltr"
            className="mt-2 text-lg font-bold font-mono tabular-nums text-red-700 text-start"
          >
            -{formatCurrency(summary.expiryLosses)}
          </p>
        </div>
        <div className="bg-white border border-emerald-200 rounded-2xl p-4">
          <p className="text-xs text-emerald-800 font-medium">{t.reports.adjustedNetProfit}</p>
          <p
            dir="ltr"
            className="mt-2 text-lg font-bold font-mono tabular-nums text-emerald-700 text-start"
          >
            {formatCurrency(summary.netProfit)}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <p className="text-xs text-slate-500 font-medium">{t.reports.recoveredRefunds}</p>
          <p
            dir="ltr"
            className="mt-2 text-lg font-bold font-mono tabular-nums text-emerald-700 text-start"
          >
            {formatCurrency(summary.recoveredRefunds)}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <p className="text-xs text-slate-500 font-medium">{t.reports.profitMargin}</p>
          <p
            dir="ltr"
            className="mt-2 text-lg font-bold font-mono tabular-nums text-emerald-700 text-start"
          >
            %{summary.margin}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <p className="text-xs text-slate-500 font-medium">
            {t.reports.totalTransactions} / {t.reports.avgBasket}
          </p>
          <p className="mt-2 text-lg font-bold font-mono tabular-nums text-slate-900">
            <span dir="ltr">{summary.transactions}</span>{' '}
            <span className="text-xs font-normal text-slate-500">
              · <span dir="ltr">{formatCurrency(summary.avgBasket)}</span>
            </span>
          </p>
        </div>
      </div>

      {/* Double-Counting Prevention Separation Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
        <span className="text-slate-600">{t.reports.periodNetProfitNote}</span>
        <span className="font-semibold text-red-700 whitespace-nowrap shrink-0">
          {t.reports.potentialExpiryValue}:{' '}
          <span dir="ltr" className="font-mono tabular-nums">
            {formatCurrency(expirySummary.potentialLoss)}
          </span>
        </span>
      </div>

      {/* Chart + Best-Selling & Most Profitable Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900">
              {period === 'daily' ? t.reports.chartTitleDaily : t.reports.chartTitleMonthly}
            </h2>
            <TrendingUp className="h-4 w-4 text-emerald-700" />
          </div>
          <RevenueChart
            data={chartData}
            revenueLabel={t.dashboard.revenueLegend}
            profitLabel={t.dashboard.profitLegend}
          />
        </section>

        <section className="lg:col-span-3 bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-slate-900">
              {t.reports.bestSellingTitle}
            </h2>
            <Award className="h-4 w-4 text-emerald-700" />
          </div>
          <div className="divide-y divide-slate-100">
            {performance.bestSelling.slice(0, 6).map((item) => (
              <div
                key={item.medicine.id}
                className="py-2.5 flex items-center justify-between gap-2 text-xs"
              >
                <button
                  type="button"
                  onClick={() => setHistoryMedicineId(item.medicine.id)}
                  className="font-medium text-slate-800 hover:text-emerald-700 hover:underline truncate text-start cursor-pointer"
                >
                  {item.medicine.name}
                </button>
                <div className="text-end shrink-0 font-mono tabular-nums">
                  <div className="font-bold text-slate-900" dir="ltr">
                    {item.totalSoldQty} {t.common.units}
                  </div>
                  <div className="text-[11px] text-slate-500" dir="ltr">
                    {formatCurrency(item.totalRevenue)}
                  </div>
                </div>
              </div>
            ))}
            {performance.bestSelling.length === 0 && (
              <p className="py-6 text-center text-xs text-slate-400">{t.common.noResults}</p>
            )}
          </div>
        </section>

        <section className="lg:col-span-3 bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-slate-900">
              {t.reports.mostProfitableTitle}
            </h2>
            <TrendingUp className="h-4 w-4 text-emerald-700" />
          </div>
          <div className="divide-y divide-slate-100">
            {performance.mostProfitable.slice(0, 6).map((item) => (
              <div
                key={item.medicine.id}
                className="py-2.5 flex items-center justify-between gap-2 text-xs"
              >
                <button
                  type="button"
                  onClick={() => setHistoryMedicineId(item.medicine.id)}
                  className="font-medium text-slate-800 hover:text-emerald-700 hover:underline truncate text-start cursor-pointer"
                >
                  {item.medicine.name}
                </button>
                <div className="text-end shrink-0 font-mono tabular-nums">
                  <div className="font-bold text-emerald-700" dir="ltr">
                    {formatCurrency(item.grossProfit)}
                  </div>
                  <div className="text-[11px] text-slate-500" dir="ltr">
                    {formatCurrency(item.totalRevenue)}
                  </div>
                </div>
              </div>
            ))}
            {performance.mostProfitable.length === 0 && (
              <p className="py-6 text-center text-xs text-slate-400">{t.common.noResults}</p>
            )}
          </div>
        </section>
      </div>

      {/* Detailed Medicine Performance & Expandable Batch Breakdown */}
      <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              {t.reports.medicinePerformanceTitle}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {t.reports.medicinePerformanceSubtitle}
            </p>
          </div>
          <div className="relative w-full md:w-72">
            <Search className="h-4 w-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3" />
            <input
              type="text"
              value={medQuery}
              onChange={(e) => setMedQuery(e.target.value)}
              placeholder={t.reports.searchMedicinePlaceholder}
              className="w-full ps-9 pe-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/90 text-slate-600 font-semibold whitespace-nowrap">
                <th className="py-3 px-4 text-start">{t.medicines.name}</th>
                <th className="py-3 px-3 text-end">{t.reports.purchasedQty}</th>
                <th className="py-3 px-3 text-end">{t.reports.netSoldQty}</th>
                <th className="py-3 px-3 text-end">{t.reports.sellableStock}</th>
                <th className="py-3 px-3 text-end">{t.reports.revenue}</th>
                <th className="py-3 px-3 text-end">{t.reports.cogs}</th>
                <th className="py-3 px-3 text-end">{t.reports.grossProfit}</th>
                <th className="py-3 px-3 text-end">{t.reports.expiredLoss}</th>
                <th className="py-3 px-3 text-end">{t.reports.supplierRefunds}</th>
                <th className="py-3 px-4 text-end">{t.common.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredMedicineRows.map((row) => {
                const isExpanded = Boolean(expandedMedIds[row.medicine.id]);
                const isOut = row.availability.status === 'out_of_stock';
                const isLow = row.availability.status === 'low_stock';
                return (
                  <React.Fragment key={row.medicine.id}>
                    <tr className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-start gap-2">
                          <button
                            type="button"
                            onClick={() => toggleExpandMedicine(row.medicine.id)}
                            className="mt-0.5 p-0.5 rounded text-slate-400 hover:text-slate-700 cursor-pointer shrink-0"
                            aria-label={t.reports.batchBreakdownTitle}
                          >
                            {isExpanded ? (
                              <ChevronDown className="h-4 w-4" />
                            ) : (
                              <ChevronRight className="h-4 w-4" />
                            )}
                          </button>
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => setHistoryMedicineId(row.medicine.id)}
                              className="font-semibold text-slate-900 hover:text-emerald-700 hover:underline text-start cursor-pointer"
                            >
                              {row.medicine.name}
                            </button>
                            <div className="text-[11px] font-mono text-slate-500">
                              <span dir="ltr">{row.medicine.barcode}</span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-end font-mono tabular-nums text-slate-700 whitespace-nowrap">
                        <span dir="ltr">{row.totalPurchasedQty}</span>
                      </td>
                      <td className="py-3 px-3 text-end font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                        <span dir="ltr">{row.totalSoldQty}</span>
                        {row.customerReturnedQty > 0 && (
                          <div className="text-[10px] font-sans text-amber-700">
                            -<span dir="ltr">{row.customerReturnedQty}</span>{' '}
                            {t.reports.customerReturned}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-3 text-end font-mono tabular-nums whitespace-nowrap">
                        {isOut ? (
                          <span className="inline-flex items-center gap-1 font-sans font-semibold text-slate-600">
                            <span className="h-1.5 w-1.5 rounded-full bg-slate-500 shrink-0" />
                            <span>{t.medicines.statusOutOfStock}</span>
                          </span>
                        ) : (
                          <span
                            dir="ltr"
                            className={`font-semibold ${
                              isLow ? 'text-amber-700' : 'text-emerald-700'
                            }`}
                          >
                            {row.currentSellableStock}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-end font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                        <span dir="ltr">{formatCurrency(row.totalRevenue)}</span>
                      </td>
                      <td className="py-3 px-3 text-end font-mono tabular-nums text-slate-600 whitespace-nowrap">
                        <span dir="ltr">{formatCurrency(row.cogs)}</span>
                      </td>
                      <td className="py-3 px-3 text-end font-mono tabular-nums font-bold text-emerald-700 whitespace-nowrap">
                        <span dir="ltr">{formatCurrency(row.grossProfit)}</span>
                      </td>
                      <td className="py-3 px-3 text-end font-mono tabular-nums font-semibold text-red-700 whitespace-nowrap">
                        <span dir="ltr">
                          {row.expiredLosses > 0 ? `-${formatCurrency(row.expiredLosses)}` : formatCurrency(0)}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-end font-mono tabular-nums text-emerald-700 whitespace-nowrap">
                        <span dir="ltr">{formatCurrency(row.supplierRefunds)}</span>
                      </td>
                      <td className="py-3 px-4 text-end whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setHistoryMedicineId(row.medicine.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-emerald-50 hover:border-emerald-300 text-slate-700 hover:text-emerald-800 text-[11px] font-semibold cursor-pointer"
                        >
                          <History className="h-3 w-3" />
                          <span>{t.reports.openFullHistory}</span>
                        </button>
                      </td>
                    </tr>

                    {isExpanded && (
                      <tr className="bg-slate-50/90">
                        <td colSpan={10} className="px-6 py-4">
                          <div className="space-y-2">
                            <p className="text-[11px] font-bold text-slate-700">
                              {t.reports.batchBreakdownTitle} ({row.batches.length})
                            </p>
                            <div className="overflow-x-auto border border-slate-200 rounded-xl bg-white">
                              <table className="w-full text-[11px]">
                                <thead>
                                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-semibold whitespace-nowrap">
                                    <th className="py-2 px-3 text-start">{t.stock.batchNumber}</th>
                                    <th className="py-2 px-2.5 text-start">{t.common.status}</th>
                                    <th className="py-2 px-2.5 text-start">{t.stock.expiryDate}</th>
                                    <th className="py-2 px-2.5 text-end">{t.medicines.purchasePrice}</th>
                                    <th className="py-2 px-2.5 text-end">{t.stock.batchSalePrice}</th>
                                    <th className="py-2 px-2.5 text-end">{t.reports.purchasedQty}</th>
                                    <th className="py-2 px-2.5 text-end">{t.reports.netSoldQty}</th>
                                    <th className="py-2 px-2.5 text-end">{t.reports.supplierReturned}</th>
                                    <th className="py-2 px-2.5 text-end">{t.reports.disposed}</th>
                                    <th className="py-2 px-2.5 text-end">{t.reports.currentQty}</th>
                                    <th className="py-2 px-2.5 text-end">{t.reports.revenue}</th>
                                    <th className="py-2 px-2.5 text-end">{t.reports.grossProfit}</th>
                                    <th className="py-2 px-3 text-end">{t.reports.expiredLoss}</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                  {row.batches.map((b) => (
                                    <tr key={b.batchId} className="hover:bg-slate-50/70">
                                      <td className="py-2 px-3 font-mono font-semibold text-slate-900 whitespace-nowrap">
                                        <span dir="ltr">{b.batchNumber}</span>
                                      </td>
                                      <td className="py-2 px-2.5 whitespace-nowrap">
                                        <span
                                          className={`font-medium ${
                                            b.lifecycleStatus === 'active'
                                              ? 'text-emerald-700'
                                              : b.lifecycleStatus === 'expired_active' ||
                                                b.lifecycleStatus === 'expired_settled'
                                              ? 'text-red-700'
                                              : 'text-slate-600'
                                          }`}
                                        >
                                          {getBatchLifecycleLabel(b.lifecycleStatus)}
                                        </span>
                                      </td>
                                      <td className="py-2 px-2.5 font-mono text-slate-600 whitespace-nowrap">
                                        {b.expiryDate === '—'
                                          ? '—'
                                          : formatDate(b.expiryDate, language)}
                                      </td>
                                      <td className="py-2 px-2.5 text-end font-mono tabular-nums text-slate-600 whitespace-nowrap">
                                        <span dir="ltr">{formatCurrency(b.unitCost)}</span>
                                      </td>
                                      <td className="py-2 px-2.5 text-end font-mono tabular-nums font-medium text-slate-800 whitespace-nowrap">
                                        <span dir="ltr">{formatCurrency(b.salePrice)}</span>
                                      </td>
                                      <td className="py-2 px-2.5 text-end font-mono tabular-nums text-slate-700">
                                        <span dir="ltr">{b.purchasedQty}</span>
                                      </td>
                                      <td className="py-2 px-2.5 text-end font-mono tabular-nums font-semibold text-slate-900">
                                        <span dir="ltr">{b.netSoldQty}</span>
                                      </td>
                                      <td className="py-2 px-2.5 text-end font-mono tabular-nums text-slate-600">
                                        <span dir="ltr">{b.supplierReturnedQty}</span>
                                      </td>
                                      <td className="py-2 px-2.5 text-end font-mono tabular-nums text-slate-600">
                                        <span dir="ltr">{b.disposedQty}</span>
                                      </td>
                                      <td className="py-2 px-2.5 text-end font-mono tabular-nums font-semibold text-slate-800">
                                        <span dir="ltr">{b.currentQty}</span>
                                      </td>
                                      <td className="py-2 px-2.5 text-end font-mono tabular-nums text-slate-900 whitespace-nowrap">
                                        <span dir="ltr">{formatCurrency(b.revenue)}</span>
                                      </td>
                                      <td className="py-2 px-2.5 text-end font-mono tabular-nums font-semibold text-emerald-700 whitespace-nowrap">
                                        <span dir="ltr">{formatCurrency(b.grossProfit)}</span>
                                      </td>
                                      <td className="py-2 px-3 text-end font-mono tabular-nums text-red-700 whitespace-nowrap">
                                        <span dir="ltr">
                                          {b.expiredLoss > 0
                                            ? `-${formatCurrency(b.expiredLoss)}`
                                            : formatCurrency(0)}
                                        </span>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Period Customer Returns Ledger (if any) */}
      {filteredCustomerReturns.length > 0 && (
        <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-4">
            <h2 className="text-base font-semibold text-slate-900">
              {t.reports.customerReturnsTitle}
            </h2>
            <span dir="ltr" className="text-xs font-mono tabular-nums font-semibold text-amber-700">
              {filteredCustomerReturns.length}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 font-semibold text-slate-500 whitespace-nowrap">
                  <th className="py-3 px-6 text-start">{t.history.referenceNo}</th>
                  <th className="py-3 px-4 text-start">{t.dashboard.receipt}</th>
                  <th className="py-3 px-4 text-start">{t.history.returnDate}</th>
                  <th className="py-3 px-4 text-start">{t.medicines.name}</th>
                  <th className="py-3 px-4 text-start">{t.stock.batchNumber}</th>
                  <th className="py-3 px-4 text-end">{t.history.returnQty}</th>
                  <th className="py-3 px-4 text-end">{t.history.refundToCustomer}</th>
                  <th className="py-3 px-6 text-start">{t.history.returnReason}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCustomerReturns.map((ret) => (
                  <tr key={ret.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-6 font-mono font-semibold text-slate-900">
                      <span dir="ltr">{ret.referenceNo}</span>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-600">
                      <span dir="ltr">{ret.receiptNo}</span>
                    </td>
                    <td className="py-3 px-4 text-slate-500 whitespace-nowrap">
                      {formatDate(ret.returnDate, language)}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-800">
                      <button
                        type="button"
                        onClick={() => setHistoryMedicineId(ret.medicineId)}
                        className="hover:text-emerald-700 hover:underline cursor-pointer"
                      >
                        {ret.medicineName}
                      </button>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-600">
                      <span dir="ltr">{ret.batchNumber}</span>
                    </td>
                    <td className="py-3 px-4 text-end font-mono tabular-nums font-semibold text-slate-900">
                      <span dir="ltr">{ret.quantity}</span>
                    </td>
                    <td className="py-3 px-4 text-end font-mono tabular-nums font-semibold text-amber-700">
                      <span dir="ltr">-{formatCurrency(ret.refundAmount)}</span>
                    </td>
                    <td className="py-3 px-6 text-slate-600">{ret.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Period Expiry Returns & Disposals Ledger */}
      <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-4">
          <h2 className="text-base font-semibold text-slate-900">
            {t.reports.expiryHistoryTitle}
          </h2>
          <span dir="ltr" className="text-xs font-mono tabular-nums font-bold text-red-700">
            -{formatCurrency(summary.expiryLosses)}
          </span>
        </div>

        {filteredExpiryOps.length === 0 ? (
          <div className="py-8 px-6 text-center text-xs text-slate-500">
            {t.expired.noOperations}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500 whitespace-nowrap">
                  <th className="py-3 px-6 text-start">{t.expired.referenceNo}</th>
                  <th className="py-3 px-4 text-start">{t.expired.operationDate}</th>
                  <th className="py-3 px-4 text-start">{t.expired.operationType}</th>
                  <th className="py-3 px-4 text-start">{t.expired.medicine}</th>
                  <th className="py-3 px-4 text-end">{t.expired.qty}</th>
                  <th className="py-3 px-4 text-end">{t.expired.originalCost}</th>
                  <th className="py-3 px-4 text-end">{t.expired.refundAmount}</th>
                  <th className="py-3 px-6 text-end">{t.expired.actualLoss}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredExpiryOps.map((op) => (
                  <tr key={op.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-6 font-mono tabular-nums text-xs font-semibold text-slate-900">
                      <span dir="ltr">{op.referenceNo}</span>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-500 whitespace-nowrap">
                      {formatDate(op.operationDate, language)}
                    </td>
                    <td className="py-3 px-4 text-xs font-semibold whitespace-nowrap">
                      <span className={op.type === 'return' ? 'text-emerald-800' : 'text-red-700'}>
                        {op.type === 'return' ? t.expired.typeReturn : t.expired.typeDisposal}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-800">
                      <button
                        type="button"
                        onClick={() => setHistoryMedicineId(op.medicineId)}
                        className="font-medium hover:text-emerald-700 hover:underline cursor-pointer"
                      >
                        {op.medicineName}
                      </button>{' '}
                      <span dir="ltr" className="font-mono text-slate-500">
                        ({op.batchNumber})
                      </span>
                    </td>
                    <td className="py-3 px-4 text-end font-mono tabular-nums text-xs text-slate-700">
                      <span dir="ltr">{op.quantity}</span>
                    </td>
                    <td className="py-3 px-4 text-end font-mono tabular-nums text-xs text-slate-700">
                      <span dir="ltr">{formatCurrency(op.grossCost)}</span>
                    </td>
                    <td className="py-3 px-4 text-end font-mono tabular-nums text-xs font-semibold text-emerald-700">
                      <span dir="ltr">{formatCurrency(op.refundAmount)}</span>
                    </td>
                    <td className="py-3 px-6 text-end font-mono tabular-nums text-xs font-bold text-red-700">
                      <span dir="ltr">-{formatCurrency(op.netLoss)}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Detailed Sales Ledger */}
      <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="text-base font-semibold text-slate-900">
            {t.reports.salesHistoryTitle}
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500 whitespace-nowrap">
                <th className="py-3 px-6 text-start">{t.dashboard.receipt}</th>
                <th className="py-3 px-4 text-start">{t.common.date}</th>
                <th className="py-3 px-4 text-start">{t.pos.customerName}</th>
                <th className="py-3 px-4 text-start">{t.dashboard.cashier}</th>
                <th className="py-3 px-4 text-start">{t.pos.paymentMethod}</th>
                <th className="py-3 px-4 text-end">{t.reports.revenue}</th>
                <th className="py-3 px-6 text-end">{t.reports.profit}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredSales.map((sale) => (
                <tr key={sale.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-6 font-mono tabular-nums text-xs font-semibold text-slate-900">
                    <span dir="ltr">{sale.receiptNo}</span>
                  </td>
                  <td className="py-3 px-4 text-xs font-mono tabular-nums text-slate-500">
                    {formatDateTime(sale.date, language)}
                  </td>
                  <td className="py-3 px-4 text-slate-800">{sale.customerName}</td>
                  <td className="py-3 px-4 text-xs text-slate-600">{sale.cashierName}</td>
                  <td className="py-3 px-4 text-xs text-slate-600">
                    {t.paymentMethods[sale.paymentMethod]}
                  </td>
                  <td className="py-3 px-4 text-end font-mono tabular-nums font-semibold text-slate-900">
                    <span dir="ltr">{formatCurrency(sale.totalAmount)}</span>
                  </td>
                  <td className="py-3 px-6 text-end font-mono tabular-nums font-semibold text-emerald-700">
                    <span dir="ltr">{formatCurrency(sale.profit)}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
