import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArchiveX,
  ArrowUpRight,
  Boxes,
  Clock,
  RotateCcw,
  ShoppingCart,
  TrendingUp,
} from 'lucide-react';
import { ChartDataPoint, RevenueChart } from '../components/RevenueChart';
import { daysUntilExpiry, todayYMD, usePharmacy } from '../context/PharmacyContext';
import { formatCurrency, formatDateTime } from '../i18n';

export const DashboardPage: React.FC = () => {
  const {
    language,
    t,
    medicines,
    batches,
    sales,
    customerReturns,
    expiryOperations,
    expirySummary,
    getValidStock,
    alertsCount,
    setActivePage,
  } = usePharmacy();

  const [chartMode, setChartMode] = useState<'daily' | 'monthly'>('daily');

  const todayStr = todayYMD();
  const now = new Date();

  const todayStats = useMemo(() => {
    const todays = sales.filter((s) => s.date.slice(0, 10) === todayStr);
    const todaysRet = customerReturns.filter((r) => r.returnDate === todayStr);
    const revenue = Number(
      (
        todays.reduce((sum, s) => sum + s.totalAmount, 0) -
        todaysRet.reduce((sum, r) => sum + r.refundAmount, 0)
      ).toFixed(2)
    );
    return { revenue, count: todays.length };
  }, [sales, customerReturns, todayStr]);

  const totalValidStock = useMemo(() => {
    return medicines.reduce((sum, m) => sum + getValidStock(m.id), 0);
  }, [medicines, batches]);

  const monthlyStats = useMemo(() => {
    const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const thisMonth = sales.filter((s) => s.date.slice(0, 7) === ym);
    const thisMonthRet = customerReturns.filter((r) => r.returnDate.slice(0, 7) === ym);
    const thisMonthExpiryLoss = expiryOperations
      .filter((op) => op.operationDate.slice(0, 7) === ym)
      .reduce((sum, op) => sum + op.netLoss, 0);
    const revenue =
      thisMonth.reduce((sum, s) => sum + s.totalAmount, 0) -
      thisMonthRet.reduce((sum, r) => sum + r.refundAmount, 0);
    const profit = Number(
      (
        thisMonth.reduce((sum, s) => sum + s.profit, 0) -
        thisMonthRet.reduce((sum, r) => sum + r.profitReversed, 0) -
        thisMonthExpiryLoss
      ).toFixed(2)
    );
    const margin = revenue > 0 ? Math.round((profit / revenue) * 100) : 0;
    return { profit, margin };
  }, [sales, customerReturns, expiryOperations]);

  const chartData: ChartDataPoint[] = useMemo(() => {
    const locale = language === 'ar' ? 'ar-EG' : language === 'en' ? 'en-GB' : 'tr-TR';

    if (chartMode === 'daily') {
      const points: ChartDataPoint[] = [];
      for (let offset = 6; offset >= 0; offset--) {
        const d = new Date();
        d.setDate(d.getDate() - offset);
        const ymd = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
          d.getDate()
        ).padStart(2, '0')}`;
        const daySales = sales.filter((s) => s.date.slice(0, 10) === ymd);
        const dayRet = customerReturns.filter((r) => r.returnDate === ymd);
        const dayExpiryLoss = expiryOperations
          .filter((op) => op.operationDate === ymd)
          .reduce((sum, op) => sum + op.netLoss, 0);
        const label = new Intl.DateTimeFormat(locale, {
          month: 'short',
          day: 'numeric',
        }).format(d);
        points.push({
          label,
          revenue: Number(
            (
              daySales.reduce((sum, s) => sum + s.totalAmount, 0) -
              dayRet.reduce((sum, r) => sum + r.refundAmount, 0)
            ).toFixed(2)
          ),
          profit: Number(
            (
              daySales.reduce((sum, s) => sum + s.profit, 0) -
              dayRet.reduce((sum, r) => sum + r.profitReversed, 0) -
              dayExpiryLoss
            ).toFixed(2)
          ),
        });
      }
      return points;
    }

    const points: ChartDataPoint[] = [];
    for (let mOffset = 5; mOffset >= 0; mOffset--) {
      const d = new Date(now.getFullYear(), now.getMonth() - mOffset, 1);
      const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const monthSales = sales.filter((s) => s.date.slice(0, 7) === ym);
      const monthRet = customerReturns.filter((r) => r.returnDate.slice(0, 7) === ym);
      const monthExpiryLoss = expiryOperations
        .filter((op) => op.operationDate.slice(0, 7) === ym)
        .reduce((sum, op) => sum + op.netLoss, 0);
      const label = new Intl.DateTimeFormat(locale, { month: 'short' }).format(d);
      points.push({
        label,
        revenue: Number(
          (
            monthSales.reduce((sum, s) => sum + s.totalAmount, 0) -
            monthRet.reduce((sum, r) => sum + r.refundAmount, 0)
          ).toFixed(2)
        ),
        profit: Number(
          (
            monthSales.reduce((sum, s) => sum + s.profit, 0) -
            monthRet.reduce((sum, r) => sum + r.profitReversed, 0) -
            monthExpiryLoss
          ).toFixed(2)
        ),
      });
    }
    return points;
  }, [chartMode, sales, customerReturns, expiryOperations, language]);

  const priorityAlerts = useMemo(() => {
    const items: {
      id: string;
      title: string;
      detail: string;
      severity: 'expired' | 'out_of_stock' | 'warning';
    }[] = [];

    for (const m of medicines) {
      const stock = getValidStock(m.id);
      if (stock <= m.minStock) {
        items.push({
          id: `low-${m.id}`,
          title: m.name,
          detail: `${stock} / ${m.minStock} ${t.common.units}`,
          severity: stock === 0 ? 'out_of_stock' : 'warning',
        });
      }
    }

    for (const b of batches) {
      if (b.quantity <= 0) continue;
      const days = daysUntilExpiry(b.expiryDate);
      if (days <= 90) {
        const med = medicines.find((m) => m.id === b.medicineId);
        items.push({
          id: `exp-${b.id}`,
          title: med ? `${med.name} (${b.batchNumber})` : b.batchNumber,
          detail:
            days <= 0
              ? `${Math.abs(days)} ${t.common.expiredDaysAgo}`
              : `${days} ${t.common.daysLeft}`,
          severity: days <= 0 ? 'expired' : 'warning',
        });
      }
    }

    const rank = { expired: 0, out_of_stock: 1, warning: 2 };
    return items.sort((a, b) => rank[a.severity] - rank[b.severity]).slice(0, 6);
  }, [medicines, batches, t]);

  const recentSales = useMemo(() => sales.slice(0, 5), [sales]);

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {t.dashboard.title}
          </h1>
          <p className="mt-1 text-sm text-slate-500">{t.dashboard.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => setActivePage('pos')}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ShoppingCart className="h-4 w-4" />
          <span>{t.dashboard.goToPos}</span>
        </button>
      </div>

      {/* 4-Column KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>{t.dashboard.todaySales}</span>
            <TrendingUp className="h-4 w-4 text-emerald-700" />
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {formatCurrency(todayStats.revenue)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
            {todayStats.count} {t.dashboard.salesCountLabel}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>{t.dashboard.totalStock}</span>
            <Boxes className="h-4 w-4 text-emerald-700" />
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {totalValidStock.toLocaleString()} {t.common.units}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
            {medicines.length} {t.dashboard.skuCountLabel}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setActivePage('alerts')}
          className="text-start bg-white border border-slate-200 hover:border-amber-300 rounded-2xl p-5 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>{t.dashboard.activeAlerts}</span>
            <AlertTriangle
              className={`h-4 w-4 ${alertsCount > 0 ? 'text-amber-600' : 'text-emerald-600'}`}
            />
          </div>
          <p
            className={`mt-3 text-2xl font-bold font-mono tabular-nums ${
              alertsCount > 0 ? 'text-amber-700' : 'text-slate-900'
            }`}
          >
            {alertsCount}
          </p>
          <p className="mt-1.5 text-xs text-slate-500">{t.dashboard.criticalLabel}</p>
        </button>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>{t.dashboard.monthlyProfit}</span>
            <ArrowUpRight className="h-4 w-4 text-emerald-700" />
          </div>
          <p className="mt-3 text-2xl font-bold text-emerald-800 font-mono tabular-nums">
            {formatCurrency(monthlyStats.profit)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
            %{monthlyStats.margin} {t.dashboard.marginLabel}
          </p>
        </div>
      </div>

      {/* 3-Column Expiry Financial Summary Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => setActivePage('expired')}
          className="text-start bg-white border border-red-200 hover:border-red-300 rounded-2xl p-5 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs font-medium text-red-700">
            <span>{t.dashboard.expiredStockValue}</span>
            <AlertTriangle className="h-4 w-4 text-red-600 shrink-0" />
          </div>
          <p
            dir="ltr"
            className="mt-3 text-2xl font-bold text-red-700 font-mono tabular-nums text-start"
          >
            {formatCurrency(expirySummary.potentialLoss)}
          </p>
          <div className="mt-1.5 flex items-center justify-between gap-2 text-xs">
            <span className="text-slate-500">{t.dashboard.potentialLossNote}</span>
            <span className="font-semibold text-red-700 whitespace-nowrap">
              {t.dashboard.manageExpired}
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActivePage('expired')}
          className="text-start bg-white border border-slate-200 hover:border-emerald-300 rounded-2xl p-5 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>{t.dashboard.recoveredRefunds}</span>
            <RotateCcw className="h-4 w-4 text-emerald-700 shrink-0" />
          </div>
          <p
            dir="ltr"
            className="mt-3 text-2xl font-bold text-emerald-800 font-mono tabular-nums text-start"
          >
            {formatCurrency(expirySummary.recoveredRefunds)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
            <span dir="ltr">{expirySummary.returnCount}</span> {t.dashboard.refundOpsCount}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActivePage('expired')}
          className="text-start bg-white border border-slate-200 hover:border-slate-300 rounded-2xl p-5 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>{t.dashboard.finalizedExpiryLosses}</span>
            <ArchiveX className="h-4 w-4 text-slate-700 shrink-0" />
          </div>
          <p
            dir="ltr"
            className="mt-3 text-2xl font-bold text-slate-900 font-mono tabular-nums text-start"
          >
            {formatCurrency(expirySummary.finalizedLoss)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500">{t.dashboard.netAfterCompensation}</p>
        </button>
      </div>

      {/* Main Content Split: Chart + Priority Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                {t.dashboard.revenueChartTitle}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {t.dashboard.revenueChartSubtitle}
              </p>
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setChartMode('daily')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  chartMode === 'daily'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.dashboard.dailyView}
              </button>
              <button
                type="button"
                onClick={() => setChartMode('monthly')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  chartMode === 'monthly'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.dashboard.monthlyView}
              </button>
            </div>
          </div>

          <RevenueChart
            data={chartData}
            revenueLabel={t.dashboard.revenueLegend}
            profitLabel={t.dashboard.profitLegend}
          />
        </section>

        <section className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="text-base font-semibold text-slate-900">
              {t.dashboard.recentAlertsTitle}
            </h2>
            <button
              type="button"
              onClick={() => setActivePage('alerts')}
              className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 whitespace-nowrap cursor-pointer"
            >
              {t.dashboard.viewAllAlerts}
            </button>
          </div>

          {priorityAlerts.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-center py-8 text-sm text-slate-500">
              {t.dashboard.noAlerts}
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {priorityAlerts.map((alert) => (
                <li key={alert.id} className="py-3 first:pt-1 last:pb-0 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">{alert.title}</p>
                    <p className="text-xs font-mono tabular-nums text-slate-500 mt-0.5">
                      {alert.detail}
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold shrink-0 ${
                      alert.severity === 'expired'
                        ? 'text-red-700'
                        : alert.severity === 'out_of_stock'
                        ? 'text-slate-600'
                        : 'text-amber-700'
                    }`}
                  >
                    {alert.severity === 'expired' ? (
                      <AlertTriangle className="h-3.5 w-3.5" />
                    ) : alert.severity === 'out_of_stock' ? (
                      <span className="h-2 w-2 rounded-full bg-slate-500 shrink-0" />
                    ) : (
                      <Clock className="h-3.5 w-3.5" />
                    )}
                    <span>
                      {alert.severity === 'expired'
                        ? t.alerts.alreadyExpired
                        : alert.severity === 'out_of_stock'
                        ? t.medicines.statusOutOfStock
                        : t.alerts.expiringSoon.split(' ')[0]}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Recent Sales Table */}
      <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-4">
          <h2 className="text-base font-semibold text-slate-900">
            {t.dashboard.recentSalesTitle}
          </h2>
          <button
            type="button"
            onClick={() => setActivePage('reports')}
            className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 whitespace-nowrap cursor-pointer"
          >
            {t.nav.reports}
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500">
                <th className="py-3 px-6 text-start">{t.dashboard.receipt}</th>
                <th className="py-3 px-4 text-start">{t.common.date}</th>
                <th className="py-3 px-4 text-start">{t.pos.customerName}</th>
                <th className="py-3 px-4 text-start">{t.dashboard.cashier}</th>
                <th className="py-3 px-4 text-start">{t.dashboard.payment}</th>
                <th className="py-3 px-6 text-end">{t.dashboard.amount}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentSales.map((sale) => (
                <tr key={sale.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-6 font-mono tabular-nums text-xs font-semibold text-slate-900">
                    {sale.receiptNo}
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-500 tabular-nums whitespace-nowrap">
                    {formatDateTime(sale.date, language)}
                  </td>
                  <td className="py-3 px-4 text-slate-800 font-medium">{sale.customerName}</td>
                  <td className="py-3 px-4 text-slate-600 text-xs">{sale.cashierName}</td>
                  <td className="py-3 px-4 text-xs text-slate-600">
                    {t.paymentMethods[sale.paymentMethod]}
                  </td>
                  <td className="py-3 px-6 text-end font-mono tabular-nums font-semibold text-emerald-800">
                    {formatCurrency(sale.totalAmount)}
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
