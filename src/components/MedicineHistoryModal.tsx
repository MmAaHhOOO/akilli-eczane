import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Archive,
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  PackagePlus,
  RotateCcw,
  X,
} from 'lucide-react';
import { daysUntilExpiry, todayYMD, usePharmacy } from '../context/PharmacyContext';
import { formatCurrency, formatDate, formatDateTime } from '../i18n';
import { StockMovementType } from '../types';
import {
  computeMedicinePerformanceReports,
  getReturnableQtyForSaleBatch,
} from '../utils/reportingAnalytics';

type HistoryTab = 'active' | 'archived' | 'expired' | 'sales' | 'movements';

interface ReturnTarget {
  saleId: string;
  receiptNo: string;
  batchId: string;
  batchNumber: string;
  maxQty: number;
  unitPrice: number;
  isBatchArchived: boolean;
}

export const MedicineHistoryModal: React.FC = () => {
  const {
    language,
    t,
    historyMedicineId,
    setHistoryMedicineId,
    medicines,
    batches,
    sales,
    customerReturns,
    expiryOperations,
    stockMovements,
    suppliers,
    setPreselectedStockMedicineId,
    setActivePage,
    recordCustomerReturn,
  } = usePharmacy();

  const [tab, setTab] = useState<HistoryTab>('active');
  const [returnTarget, setReturnTarget] = useState<ReturnTarget | null>(null);
  const [returnQty, setReturnQty] = useState('1');
  const [returnReason, setReturnReason] = useState('');
  const [returnDate, setReturnDate] = useState(todayYMD());
  const [returnError, setReturnError] = useState('');
  const [submittingReturn, setSubmittingReturn] = useState(false);

  useEffect(() => {
    setTab('active');
    setReturnTarget(null);
    setReturnError('');
  }, [historyMedicineId]);

  const medicine = useMemo(
    () => medicines.find((m) => m.id === historyMedicineId) ?? null,
    [medicines, historyMedicineId]
  );

  const reportRow = useMemo(() => {
    if (!medicine) return null;
    const result = computeMedicinePerformanceReports({
      medicines: [medicine],
      batches,
      sales,
      customerReturns,
      expiryOperations,
    });
    return result.rows[0] ?? null;
  }, [medicine, batches, sales, customerReturns, expiryOperations]);

  const { activeBatches, archivedBatches, expiredBatches } = useMemo(() => {
    if (!medicine) {
      return { activeBatches: [], archivedBatches: [], expiredBatches: [] };
    }
    const medBatches = batches.filter((b) => b.medicineId === medicine.id);
    const active = medBatches.filter(
      (b) => b.quantity > 0 && daysUntilExpiry(b.expiryDate) > 0
    );
    const archived = medBatches.filter(
      (b) => b.quantity <= 0 && daysUntilExpiry(b.expiryDate) > 0
    );
    const expired = medBatches.filter((b) => daysUntilExpiry(b.expiryDate) <= 0);
    return { activeBatches: active, archivedBatches: archived, expiredBatches: expired };
  }, [medicine, batches]);

  const batchPerfMap = useMemo(() => {
    const map = new Map<string, NonNullable<typeof reportRow>['batches'][number]>();
    if (!reportRow) return map;
    for (const row of reportRow.batches) {
      map.set(row.batchId, row);
    }
    return map;
  }, [reportRow]);

  const medicineSales = useMemo(() => {
    if (!medicine) return [];
    return sales
      .filter((s) => s.items.some((it) => it.medicineId === medicine.id))
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [medicine, sales]);

  const medicineMovements = useMemo(() => {
    if (!medicine) return [];
    return stockMovements
      .filter((m) => m.medicineId === medicine.id)
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  }, [medicine, stockMovements]);

  if (!medicine || !reportRow) return null;

  const { availability } = reportRow;
  const isOut = availability.status === 'out_of_stock';
  const isLow = availability.status === 'low_stock';

  const getMovementLabel = (type: StockMovementType): string => {
    switch (type) {
      case 'intake':
        return t.history.movementIntake;
      case 'sale':
        return t.history.movementSale;
      case 'customer_return':
        return t.history.movementCustomerReturn;
      case 'supplier_return':
        return t.history.movementSupplierReturn;
      case 'disposal':
        return t.history.movementDisposal;
      case 'adjustment':
        return t.history.movementAdjustment;
    }
  };

  const openCustomerReturnForm = (params: ReturnTarget) => {
    setReturnTarget(params);
    setReturnQty('1');
    setReturnReason(t.history.customerReturnReasons[0] ?? '');
    setReturnDate(todayYMD());
    setReturnError('');
  };

  const handleConfirmCustomerReturn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!returnTarget || submittingReturn) return;
    setReturnError('');
    const qty = Number(returnQty);
    if (!Number.isInteger(qty) || qty < 1) {
      setReturnError(t.history.validationInvalidQty);
      return;
    }
    if (qty > returnTarget.maxQty) {
      setReturnError(t.history.validationExceedsReturnable);
      return;
    }
    if (!returnReason.trim()) {
      setReturnError(t.history.validationReasonRequired);
      return;
    }

    setSubmittingReturn(true);
    const res = recordCustomerReturn({
      saleId: returnTarget.saleId,
      medicineId: medicine.id,
      batchId: returnTarget.batchId,
      quantity: qty,
      reason: returnReason.trim(),
      returnDate,
      requestKey: `cret-${returnTarget.saleId}-${returnTarget.batchId}-${Date.now()}`,
    });
    setSubmittingReturn(false);

    if (!res.ok) {
      setReturnError(res.error ?? t.common.requiredField);
      return;
    }
    setReturnTarget(null);
  };

  const tabs: { id: HistoryTab; label: string; count: number }[] = [
    { id: 'active', label: t.history.tabActiveBatches, count: activeBatches.length },
    { id: 'archived', label: t.history.tabArchivedBatches, count: archivedBatches.length },
    { id: 'expired', label: t.history.tabExpiredBatches, count: expiredBatches.length },
    { id: 'sales', label: t.history.tabSalesHistory, count: medicineSales.length },
    { id: 'movements', label: t.history.tabMovements, count: medicineMovements.length },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-5xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-xl">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-start justify-between gap-4 shrink-0">
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="text-lg font-bold text-slate-900">{medicine.name}</h2>
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                  isOut
                    ? 'text-slate-600'
                    : isLow
                    ? 'text-amber-700'
                    : 'text-emerald-700'
                }`}
              >
                {isOut ? (
                  <span className="h-2 w-2 rounded-full bg-slate-500 shrink-0" />
                ) : isLow ? (
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                ) : (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                )}
                <span>
                  {isOut
                    ? t.medicines.statusOutOfStock
                    : isLow
                    ? t.medicines.statusLowStock
                    : t.medicines.statusInStock}
                </span>
              </span>
            </div>
            <p className="text-xs text-slate-500">
              <span dir="ltr" className="font-mono">
                {medicine.barcode}
              </span>{' '}
              · {medicine.activeIngredient} · {medicine.dosage} · {medicine.form} ·{' '}
              <span dir="ltr" className="font-mono">
                {medicine.shelfLocation}
              </span>
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setPreselectedStockMedicineId(medicine.id);
                setHistoryMedicineId(null);
                setActivePage('stock');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
            >
              <PackagePlus className="h-3.5 w-3.5" />
              <span>{t.alerts.restockAction}</span>
            </button>
            <button
              type="button"
              onClick={() => setHistoryMedicineId(null)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              aria-label={t.common.close}
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Lifecycle KPI Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
              <p className="text-[11px] font-medium text-slate-500">{t.reports.purchasedQty}</p>
              <p dir="ltr" className="mt-1 text-base font-bold font-mono tabular-nums text-slate-900 text-start">
                {reportRow.totalPurchasedQty}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
              <p className="text-[11px] font-medium text-slate-500">{t.reports.netSoldQty}</p>
              <p dir="ltr" className="mt-1 text-base font-bold font-mono tabular-nums text-slate-900 text-start">
                {reportRow.totalSoldQty}
              </p>
              {reportRow.customerReturnedQty > 0 && (
                <p className="text-[10px] text-amber-700 mt-0.5">
                  -{reportRow.customerReturnedQty} {t.reports.customerReturned}
                </p>
              )}
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
              <p className="text-[11px] font-medium text-slate-500">{t.reports.sellableStock}</p>
              <p
                dir="ltr"
                className={`mt-1 text-base font-bold font-mono tabular-nums text-start ${
                  isOut ? 'text-slate-600' : isLow ? 'text-amber-700' : 'text-emerald-700'
                }`}
              >
                {reportRow.currentSellableStock}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
              <p className="text-[11px] font-medium text-slate-500">{t.reports.revenue}</p>
              <p dir="ltr" className="mt-1 text-base font-bold font-mono tabular-nums text-slate-900 text-start">
                {formatCurrency(reportRow.totalRevenue)}
              </p>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3">
              <p className="text-[11px] font-medium text-emerald-800">{t.reports.grossProfit}</p>
              <p dir="ltr" className="mt-1 text-base font-bold font-mono tabular-nums text-emerald-800 text-start">
                {formatCurrency(reportRow.grossProfit)}
              </p>
            </div>
            <div className="rounded-xl border border-red-200 bg-red-50/50 p-3">
              <p className="text-[11px] font-medium text-red-800">{t.reports.expiredLoss}</p>
              <p dir="ltr" className="mt-1 text-base font-bold font-mono tabular-nums text-red-700 text-start">
                -{formatCurrency(reportRow.expiredLosses)}
              </p>
              {reportRow.supplierRefunds > 0 && (
                <p className="text-[10px] text-emerald-700 mt-0.5">
                  +<span dir="ltr">{formatCurrency(reportRow.supplierRefunds)}</span>
                </p>
              )}
            </div>
          </div>

          {/* Section Tabs */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl overflow-x-auto">
            {tabs.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 ${
                  tab === item.id
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>{item.label}</span>
                <span
                  dir="ltr"
                  className={`font-mono tabular-nums text-[11px] ${
                    tab === item.id ? 'text-emerald-700' : 'text-slate-400'
                  }`}
                >
                  ({item.count})
                </span>
              </button>
            ))}
          </div>

          {/* Customer Return Form Panel (if triggered from Sales History) */}
          {returnTarget && (
            <form
              onSubmit={handleConfirmCustomerReturn}
              className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    {t.history.customerReturnTitle}
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {t.dashboard.receipt}:{' '}
                    <span dir="ltr" className="font-mono font-semibold">
                      {returnTarget.receiptNo}
                    </span>{' '}
                    · {t.stock.batchNumber}:{' '}
                    <span dir="ltr" className="font-mono font-semibold">
                      {returnTarget.batchNumber}
                    </span>
                    {returnTarget.isBatchArchived && (
                      <span className="ms-1.5 text-emerald-800 font-semibold">
                        ({t.history.customerReturnSubtitle})
                      </span>
                    )}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setReturnTarget(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.history.returnQty} ({t.history.maxReturnableHint}:{' '}
                    <span dir="ltr">{returnTarget.maxQty}</span>)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max={returnTarget.maxQty}
                    step="1"
                    required
                    value={returnQty}
                    onChange={(e) => setReturnQty(e.target.value)}
                    dir="ltr"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.history.returnDate}
                  </label>
                  <input
                    type="date"
                    required
                    value={returnDate}
                    onChange={(e) => setReturnDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.history.refundToCustomer}
                  </label>
                  <div
                    dir="ltr"
                    className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm font-mono tabular-nums font-bold text-slate-900"
                  >
                    {formatCurrency(
                      Math.max(0, Math.min(returnTarget.maxQty, Number(returnQty) || 0)) *
                        returnTarget.unitPrice
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  {t.history.returnReason}
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {t.history.customerReturnReasons.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setReturnReason(preset)}
                      className={`px-2.5 py-1 rounded-lg border text-xs transition-colors cursor-pointer ${
                        returnReason === preset
                          ? 'bg-emerald-700 border-emerald-700 text-white font-semibold'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  required
                  value={returnReason}
                  onChange={(e) => setReturnReason(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              {returnError && (
                <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                  {returnError}
                </div>
              )}

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReturnTarget(null)}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  disabled={submittingReturn}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{t.history.confirmReturnBtn}</span>
                </button>
              </div>
            </form>
          )}

          {/* Tab 1: Active Batches */}
          {tab === 'active' && (
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              {activeBatches.length === 0 ? (
                <div className="py-8 px-4 text-center text-xs text-slate-500">
                  {t.history.noActiveBatches}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-semibold whitespace-nowrap">
                        <th className="py-2.5 px-4 text-start">{t.stock.batchNumber}</th>
                        <th className="py-2.5 px-3 text-start">{t.stock.supplier}</th>
                        <th className="py-2.5 px-3 text-start">{t.stock.entryDate}</th>
                        <th className="py-2.5 px-3 text-start">{t.stock.expiryDate}</th>
                        <th className="py-2.5 px-3 text-end">{t.stock.remaining}</th>
                        <th className="py-2.5 px-3 text-end">{t.stock.soldQtyLabel}</th>
                        <th className="py-2.5 px-3 text-end">{t.medicines.purchasePrice}</th>
                        <th className="py-2.5 px-3 text-end">{t.stock.batchSalePrice}</th>
                        <th className="py-2.5 px-4 text-end">{t.reports.grossProfit}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {activeBatches.map((b) => {
                        const sup = suppliers.find((s) => s.id === b.supplierId);
                        const perf = batchPerfMap.get(b.id);
                        return (
                          <tr key={b.id} className="hover:bg-slate-50/70">
                            <td className="py-2.5 px-4 font-mono font-semibold text-slate-900 whitespace-nowrap">
                              <span dir="ltr">{b.batchNumber}</span>
                            </td>
                            <td className="py-2.5 px-3 text-slate-600">{sup?.name ?? '—'}</td>
                            <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">
                              {formatDate(b.entryDate, language)}
                            </td>
                            <td className="py-2.5 px-3 font-mono tabular-nums text-slate-700 whitespace-nowrap">
                              {formatDate(b.expiryDate, language)}
                            </td>
                            <td className="py-2.5 px-3 text-end font-mono tabular-nums font-bold text-emerald-800 whitespace-nowrap">
                              <span dir="ltr">
                                {b.quantity} / {b.initialQuantity}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-end font-mono tabular-nums text-slate-700">
                              <span dir="ltr">{perf?.netSoldQty ?? 0}</span>
                            </td>
                            <td className="py-2.5 px-3 text-end font-mono tabular-nums text-slate-600 whitespace-nowrap">
                              <span dir="ltr">{formatCurrency(b.unitCost)}</span>
                            </td>
                            <td className="py-2.5 px-3 text-end font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                              <span dir="ltr">{formatCurrency(b.salePrice ?? medicine.salePrice)}</span>
                            </td>
                            <td className="py-2.5 px-4 text-end font-mono tabular-nums font-semibold text-emerald-700 whitespace-nowrap">
                              <span dir="ltr">{formatCurrency(perf?.grossProfit ?? 0)}</span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Tab 2: Depleted (Archived) Batches */}
          {tab === 'archived' && (
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              {archivedBatches.length === 0 ? (
                <div className="py-8 px-4 text-center text-xs text-slate-500">
                  {t.history.noArchivedBatches}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-semibold whitespace-nowrap">
                        <th className="py-2.5 px-4 text-start">{t.stock.batchNumber}</th>
                        <th className="py-2.5 px-3 text-start">{t.stock.supplier}</th>
                        <th className="py-2.5 px-3 text-start">{t.stock.expiryDate}</th>
                        <th className="py-2.5 px-3 text-start">{t.stock.archivedAtLabel}</th>
                        <th className="py-2.5 px-3 text-end">{t.stock.originalLabel}</th>
                        <th className="py-2.5 px-3 text-end">{t.stock.soldQtyLabel}</th>
                        <th className="py-2.5 px-3 text-end">{t.medicines.purchasePrice}</th>
                        <th className="py-2.5 px-3 text-end">{t.stock.batchSalePrice}</th>
                        <th className="py-2.5 px-3 text-end">{t.reports.revenue}</th>
                        <th className="py-2.5 px-4 text-end">{t.reports.grossProfit}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {archivedBatches.map((b) => {
                        const sup = suppliers.find((s) => s.id === b.supplierId);
                        const perf = batchPerfMap.get(b.id);
                        return (
                          <tr key={b.id} className="bg-slate-50/70">
                            <td className="py-2.5 px-4 font-mono font-semibold text-slate-800 whitespace-nowrap">
                              <span className="inline-flex items-center gap-1.5">
                                <Archive className="h-3.5 w-3.5 text-slate-500" />
                                <span dir="ltr">{b.batchNumber}</span>
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-slate-600">{sup?.name ?? '—'}</td>
                            <td className="py-2.5 px-3 font-mono tabular-nums text-slate-600 whitespace-nowrap">
                              {formatDate(b.expiryDate, language)}
                            </td>
                            <td className="py-2.5 px-3 text-slate-500 whitespace-nowrap">
                              {b.archivedAt
                                ? formatDate(b.archivedAt.slice(0, 10), language)
                                : formatDate(b.entryDate, language)}
                            </td>
                            <td className="py-2.5 px-3 text-end font-mono tabular-nums text-slate-700">
                              <span dir="ltr">{b.initialQuantity}</span>
                            </td>
                            <td className="py-2.5 px-3 text-end font-mono tabular-nums font-semibold text-slate-800">
                              <span dir="ltr">{perf?.netSoldQty ?? 0}</span>
                            </td>
                            <td className="py-2.5 px-3 text-end font-mono tabular-nums text-slate-600 whitespace-nowrap">
                              <span dir="ltr">{formatCurrency(b.unitCost)}</span>
                            </td>
                            <td className="py-2.5 px-3 text-end font-mono tabular-nums font-semibold text-slate-800 whitespace-nowrap">
                              <span dir="ltr">{formatCurrency(b.salePrice ?? medicine.salePrice)}</span>
                            </td>
                            <td className="py-2.5 px-3 text-end font-mono tabular-nums text-slate-900 whitespace-nowrap">
                              <span dir="ltr">{formatCurrency(perf?.revenue ?? 0)}</span>
                            </td>
                            <td className="py-2.5 px-4 text-end font-mono tabular-nums font-semibold text-emerald-700 whitespace-nowrap">
                              <span dir="ltr">{formatCurrency(perf?.grossProfit ?? 0)}</span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Tab 3: Expired Batches */}
          {tab === 'expired' && (
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              {expiredBatches.length === 0 ? (
                <div className="py-8 px-4 text-center text-xs text-slate-500">
                  {t.history.noExpiredBatches}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-semibold whitespace-nowrap">
                        <th className="py-2.5 px-4 text-start">{t.stock.batchNumber}</th>
                        <th className="py-2.5 px-3 text-start">{t.stock.supplier}</th>
                        <th className="py-2.5 px-3 text-start">{t.stock.expiryDate}</th>
                        <th className="py-2.5 px-3 text-end">{t.expired.remainingExpiredQty}</th>
                        <th className="py-2.5 px-3 text-end">{t.reports.supplierReturned}</th>
                        <th className="py-2.5 px-3 text-end">{t.reports.disposed}</th>
                        <th className="py-2.5 px-3 text-end">{t.medicines.purchasePrice}</th>
                        <th className="py-2.5 px-4 text-end">{t.reports.expiredLoss}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {expiredBatches.map((b) => {
                        const sup = suppliers.find((s) => s.id === b.supplierId);
                        const perf = batchPerfMap.get(b.id);
                        return (
                          <tr key={b.id} className="bg-red-50/50">
                            <td className="py-2.5 px-4 font-mono font-semibold text-red-950 whitespace-nowrap">
                              <span dir="ltr">{b.batchNumber}</span>
                            </td>
                            <td className="py-2.5 px-3 text-red-900">{sup?.name ?? '—'}</td>
                            <td className="py-2.5 px-3 font-mono tabular-nums text-red-800 whitespace-nowrap">
                              {formatDate(b.expiryDate, language)}
                            </td>
                            <td className="py-2.5 px-3 text-end font-mono tabular-nums font-bold text-red-900">
                              <span dir="ltr">
                                {b.quantity} / {b.initialQuantity}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-end font-mono tabular-nums text-emerald-800">
                              <span dir="ltr">{perf?.supplierReturnedQty ?? 0}</span>
                            </td>
                            <td className="py-2.5 px-3 text-end font-mono tabular-nums text-red-800">
                              <span dir="ltr">{perf?.disposedQty ?? 0}</span>
                            </td>
                            <td className="py-2.5 px-3 text-end font-mono tabular-nums text-slate-700 whitespace-nowrap">
                              <span dir="ltr">{formatCurrency(b.unitCost)}</span>
                            </td>
                            <td className="py-2.5 px-4 text-end font-mono tabular-nums font-bold text-red-700 whitespace-nowrap">
                              <span dir="ltr">-{formatCurrency(perf?.expiredLoss ?? 0)}</span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Tab 4: Sales History (Per-Batch Prices, Profit & Valid Customer Return Trigger) */}
          {tab === 'sales' && (
            <div className="space-y-3">
              {medicineSales.length === 0 ? (
                <div className="border border-slate-200 rounded-xl py-8 px-4 text-center text-xs text-slate-500">
                  {t.history.noSalesHistory}
                </div>
              ) : (
                medicineSales.map((sale) => {
                  const discFactor = 1 - (sale.discountPercent || 0) / 100;
                  const items = sale.items.filter((it) => it.medicineId === medicine.id);

                  return (
                    <div
                      key={sale.id}
                      className="border border-slate-200 rounded-xl p-4 space-y-2.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span dir="ltr" className="font-mono font-bold text-slate-900">
                            {sale.receiptNo}
                          </span>
                          <span className="text-slate-300" aria-hidden="true">
                            ·
                          </span>
                          <span className="font-mono tabular-nums text-slate-500">
                            {formatDateTime(sale.date, language)}
                          </span>
                          <span className="text-slate-300" aria-hidden="true">
                            ·
                          </span>
                          <span className="font-medium text-slate-700">{sale.customerName}</span>
                          {sale.discountPercent > 0 && (
                            <>
                              <span className="text-slate-300" aria-hidden="true">
                                ·
                              </span>
                              <span className="text-amber-700 font-medium">
                                -{sale.discountPercent}%
                              </span>
                            </>
                          )}
                        </div>
                        <span className="text-slate-500">{sale.cashierName}</span>
                      </div>

                      <div className="space-y-2">
                        {items.map((item, idx) => {
                          const allocs = item.allocations ?? [];
                          if (allocs.length === 0) {
                            const netRev = item.subtotal * discFactor;
                            const prof = netRev - item.unitCost * item.quantity;
                            return (
                              <div
                                key={idx}
                                className="flex items-center justify-between gap-3 text-xs bg-slate-50 rounded-lg px-3 py-2"
                              >
                                <span className="text-slate-600">
                                  {t.reports.legacyUnlinkedBatch} ·{' '}
                                  <span dir="ltr" className="font-mono">
                                    {item.quantity} × {formatCurrency(item.unitPrice)}
                                  </span>
                                </span>
                                <span
                                  dir="ltr"
                                  className="font-mono tabular-nums font-semibold text-emerald-700"
                                >
                                  {formatCurrency(netRev)} ({t.reports.grossProfit}:{' '}
                                  {formatCurrency(prof)})
                                </span>
                              </div>
                            );
                          }

                          return allocs.map((alloc) => {
                            const batchObj = batches.find((b) => b.id === alloc.batchId);
                            const isExpiredBatch = batchObj
                              ? daysUntilExpiry(batchObj.expiryDate) <= 0
                              : true;
                            const retInfo = getReturnableQtyForSaleBatch({
                              sale,
                              medicineId: medicine.id,
                              batchId: alloc.batchId,
                              customerReturns,
                            });
                            const netRev = alloc.subtotal * discFactor;
                            const lineCost = alloc.quantity * alloc.unitCost;
                            const lineProfit = netRev - lineCost;

                            return (
                              <div
                                key={`${idx}-${alloc.batchId}`}
                                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs bg-slate-50 rounded-lg px-3 py-2"
                              >
                                <div className="space-y-0.5">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span className="font-semibold text-slate-800">
                                      {t.pos.batchLabel}:{' '}
                                      <span dir="ltr" className="font-mono">
                                        {alloc.batchNumber}
                                      </span>
                                    </span>
                                    <span dir="ltr" className="font-mono tabular-nums text-slate-600">
                                      {alloc.quantity} × {formatCurrency(alloc.unitPrice)}
                                    </span>
                                    <span className="text-slate-400">
                                      ({t.medicines.purchasePrice}:{' '}
                                      <span dir="ltr" className="font-mono">
                                        {formatCurrency(alloc.unitCost)}
                                      </span>
                                      )
                                    </span>
                                  </div>
                                  {retInfo.alreadyReturnedQty > 0 && (
                                    <p className="text-[11px] text-amber-700 font-medium">
                                      {t.reports.customerReturned}:{' '}
                                      <span dir="ltr">{retInfo.alreadyReturnedQty}</span>{' '}
                                      {t.common.units}
                                    </p>
                                  )}
                                </div>

                                <div className="flex items-center gap-3 shrink-0">
                                  <div className="text-end font-mono tabular-nums">
                                    <div className="font-semibold text-slate-900" dir="ltr">
                                      {formatCurrency(netRev)}
                                    </div>
                                    <div className="text-[11px] text-emerald-700" dir="ltr">
                                      +{formatCurrency(lineProfit)}
                                    </div>
                                  </div>

                                  {batchObj &&
                                    !isExpiredBatch &&
                                    retInfo.remainingReturnable > 0 && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          openCustomerReturnForm({
                                            saleId: sale.id,
                                            receiptNo: sale.receiptNo,
                                            batchId: alloc.batchId,
                                            batchNumber: alloc.batchNumber,
                                            maxQty: retInfo.remainingReturnable,
                                            unitPrice: retInfo.effectiveUnitPrice,
                                            isBatchArchived: batchObj.quantity <= 0,
                                          })
                                        }
                                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-emerald-50 hover:border-emerald-300 text-slate-700 hover:text-emerald-800 text-[11px] font-semibold whitespace-nowrap cursor-pointer"
                                      >
                                        <RotateCcw className="h-3 w-3" />
                                        <span>{t.reports.customerReturnAction}</span>
                                      </button>
                                    )}
                                </div>
                              </div>
                            );
                          });
                        })}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* Tab 5: Stock Movements Timeline */}
          {tab === 'movements' && (
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              {medicineMovements.length === 0 ? (
                <div className="py-8 px-4 text-center text-xs text-slate-500">
                  {t.history.noMovements}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-semibold whitespace-nowrap">
                        <th className="py-2.5 px-4 text-start">{t.common.date}</th>
                        <th className="py-2.5 px-3 text-start">{t.history.movementType}</th>
                        <th className="py-2.5 px-3 text-start">{t.stock.batchNumber}</th>
                        <th className="py-2.5 px-3 text-end">{t.history.qtyDelta}</th>
                        <th className="py-2.5 px-3 text-start">{t.history.referenceNo}</th>
                        <th className="py-2.5 px-3 text-start">{t.history.actor}</th>
                        <th className="py-2.5 px-4 text-start">{t.history.reason}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {medicineMovements.map((mov) => {
                        const isPositive = mov.quantityDelta > 0;
                        return (
                          <tr key={mov.id} className="hover:bg-slate-50/70">
                            <td className="py-2.5 px-4 font-mono tabular-nums text-slate-500 whitespace-nowrap">
                              {formatDateTime(mov.timestamp, language)}
                            </td>
                            <td className="py-2.5 px-3 font-semibold whitespace-nowrap">
                              <span
                                className={`inline-flex items-center gap-1.5 ${
                                  mov.type === 'intake' || mov.type === 'customer_return'
                                    ? 'text-emerald-800'
                                    : mov.type === 'disposal' || mov.type === 'supplier_return'
                                    ? 'text-red-700'
                                    : 'text-slate-800'
                                }`}
                              >
                                {isPositive ? (
                                  <ArrowDownLeft className="h-3.5 w-3.5 shrink-0" />
                                ) : (
                                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                                )}
                                <span>{getMovementLabel(mov.type)}</span>
                              </span>
                            </td>
                            <td className="py-2.5 px-3 font-mono text-slate-700 whitespace-nowrap">
                              <span dir="ltr">{mov.batchNumber}</span>
                            </td>
                            <td
                              className={`py-2.5 px-3 text-end font-mono tabular-nums font-bold whitespace-nowrap ${
                                isPositive ? 'text-emerald-700' : 'text-slate-700'
                              }`}
                            >
                              <span dir="ltr">
                                {isPositive ? `+${mov.quantityDelta}` : mov.quantityDelta}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 font-mono text-slate-600 whitespace-nowrap">
                              <span dir="ltr">{mov.referenceNo ?? '—'}</span>
                            </td>
                            <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">
                              {mov.performedByName ?? '—'}
                            </td>
                            <td className="py-2.5 px-4 text-slate-500 max-w-xs truncate">
                              {mov.reason ?? '—'}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50/70 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Clock className="h-3.5 w-3.5 shrink-0" />
            <span>{t.history.subtitle}</span>
          </div>
          <button
            type="button"
            onClick={() => setHistoryMedicineId(null)}
            className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            {t.common.close}
          </button>
        </div>
      </div>
    </div>
  );
};
