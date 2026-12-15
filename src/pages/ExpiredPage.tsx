import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArchiveX,
  CheckCircle2,
  Lock,
  RotateCcw,
  Search,
  ShieldAlert,
  Trash2,
  X,
} from 'lucide-react';
import { daysUntilExpiry, todayYMD, usePharmacy } from '../context/PharmacyContext';
import { formatCurrency, formatDate } from '../i18n';
import { ExpiryOperationType, StockBatch } from '../types';

type BatchViewFilter = 'active' | 'all' | 'settled';
type HistoryFilter = 'all' | ExpiryOperationType;

export const ExpiredPage: React.FC = () => {
  const {
    language,
    t,
    currentUser,
    medicines,
    batches,
    suppliers,
    expiryOperations,
    expirySummary,
    recordExpiryOperation,
  } = usePharmacy();

  const isPharmacist = currentUser?.role === 'pharmacist';

  const [query, setQuery] = useState('');
  const [batchFilter, setBatchFilter] = useState<BatchViewFilter>('active');
  const [historyFilter, setHistoryFilter] = useState<HistoryFilter>('all');

  // Action modal state ('return' | 'disposal')
  const [actionType, setActionType] = useState<ExpiryOperationType | null>(null);
  const [selectedBatch, setSelectedBatch] = useState<StockBatch | null>(null);
  const [opQty, setOpQty] = useState('1');
  const [opReason, setOpReason] = useState('');
  const [opNotes, setOpNotes] = useState('');
  const [opDate, setOpDate] = useState(todayYMD());
  const [refundAmount, setRefundAmount] = useState('0');
  const [disposalConfirmStep, setDisposalConfirmStep] = useState(false);
  const [disposalChecked, setDisposalChecked] = useState(false);
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [requestKey, setRequestKey] = useState('');

  const expiredBatches = useMemo(() => {
    return batches
      .filter((b) => daysUntilExpiry(b.expiryDate) <= 0)
      .sort((a, b) => a.expiryDate.localeCompare(b.expiryDate));
  }, [batches]);

  const filterCounts = useMemo(() => {
    let active = 0;
    let settled = 0;
    for (const b of expiredBatches) {
      if (b.quantity > 0) active += 1;
      else settled += 1;
    }
    return { active, all: expiredBatches.length, settled };
  }, [expiredBatches]);

  const visibleBatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return expiredBatches.filter((b) => {
      if (batchFilter === 'active' && b.quantity <= 0) return false;
      if (batchFilter === 'settled' && b.quantity > 0) return false;

      if (!q) return true;
      const med = medicines.find((m) => m.id === b.medicineId);
      const sup = suppliers.find((s) => s.id === b.supplierId);
      return (
        b.batchNumber.toLowerCase().includes(q) ||
        (med?.name.toLowerCase().includes(q) ?? false) ||
        (med?.barcode.toLowerCase().includes(q) ?? false) ||
        (sup?.name.toLowerCase().includes(q) ?? false)
      );
    });
  }, [expiredBatches, batchFilter, query, medicines, suppliers]);

  const visibleHistory = useMemo(() => {
    const q = query.trim().toLowerCase();
    return expiryOperations.filter((op) => {
      if (historyFilter !== 'all' && op.type !== historyFilter) return false;
      if (!q) return true;
      return (
        op.referenceNo.toLowerCase().includes(q) ||
        op.batchNumber.toLowerCase().includes(q) ||
        op.medicineName.toLowerCase().includes(q) ||
        op.barcode.toLowerCase().includes(q) ||
        op.supplierName.toLowerCase().includes(q)
      );
    });
  }, [expiryOperations, historyFilter, query]);

  const openActionModal = (type: ExpiryOperationType, batch: StockBatch) => {
    if (!isPharmacist || batch.quantity <= 0) return;
    setActionType(type);
    setSelectedBatch(batch);
    setOpQty(String(batch.quantity));
    setOpReason(
      type === 'return' ? t.expired.returnReasons[0] : t.expired.disposalReasons[0]
    );
    setOpNotes('');
    setOpDate(todayYMD());
    setRefundAmount(
      type === 'return' ? String(Number((batch.quantity * batch.unitCost).toFixed(2))) : '0'
    );
    setDisposalConfirmStep(false);
    setDisposalChecked(false);
    setFormError('');
    setIsSubmitting(false);
    setRequestKey(`req-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);
  };

  const closeModal = () => {
    setActionType(null);
    setSelectedBatch(null);
    setDisposalConfirmStep(false);
    setDisposalChecked(false);
    setFormError('');
    setIsSubmitting(false);
  };

  const parsedQty = Number(opQty);
  const isValidQty =
    Number.isInteger(parsedQty) &&
    parsedQty >= 1 &&
    selectedBatch !== null &&
    parsedQty <= selectedBatch.quantity;
  const previewGrossCost =
    selectedBatch && Number.isInteger(parsedQty) && parsedQty > 0
      ? Number((parsedQty * selectedBatch.unitCost).toFixed(2))
      : 0;
  const parsedRefund = Number(refundAmount);
  const previewRefund =
    actionType === 'return' && !Number.isNaN(parsedRefund) && parsedRefund >= 0
      ? Number(parsedRefund.toFixed(2))
      : 0;
  const previewNetLoss = Number((previewGrossCost - previewRefund).toFixed(2));

  const validateOperationForm = (): boolean => {
    if (!selectedBatch || !actionType) return false;
    if (!isPharmacist) {
      setFormError(t.expired.validationPharmacistOnly);
      return false;
    }
    if (selectedBatch.quantity <= 0) {
      setFormError(t.expired.validationAlreadySettled);
      return false;
    }
    if (!Number.isInteger(parsedQty) || parsedQty < 1) {
      setFormError(t.expired.validationInvalidQty);
      return false;
    }
    if (parsedQty > selectedBatch.quantity) {
      setFormError(t.expired.validationExceedsRemaining);
      return false;
    }
    if (!opReason.trim()) {
      setFormError(t.expired.validationReasonRequired);
      return false;
    }
    if (!opDate || !/^\d{4}-\d{2}-\d{2}$/.test(opDate)) {
      setFormError(t.expired.validationDateRequired);
      return false;
    }
    if (actionType === 'return') {
      if (refundAmount === '' || Number.isNaN(parsedRefund) || parsedRefund < 0) {
        setFormError(t.expired.validationNegativeRefund);
        return false;
      }
      if (Number(parsedRefund.toFixed(2)) > previewGrossCost) {
        setFormError(t.expired.validationRefundExceedsCost);
        return false;
      }
    }
    return true;
  };

  const handleSubmitOperation = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!selectedBatch || !actionType || isSubmitting) return;

    if (!validateOperationForm()) return;

    if (actionType === 'disposal' && !disposalConfirmStep) {
      setDisposalConfirmStep(true);
      return;
    }

    if (actionType === 'disposal' && !disposalChecked) {
      setFormError(t.expired.validationConfirmRequired);
      return;
    }

    setIsSubmitting(true);
    const res = recordExpiryOperation({
      type: actionType,
      batchId: selectedBatch.id,
      quantity: parsedQty,
      refundAmount: actionType === 'return' ? Number(parsedRefund.toFixed(2)) : 0,
      reason: opReason.trim(),
      notes: opNotes.trim() || undefined,
      operationDate: opDate,
      requestKey,
    });

    if (!res.ok) {
      setFormError(res.error ?? t.common.requiredField);
      setIsSubmitting(false);
      return;
    }

    closeModal();
  };

  const selectedMed = selectedBatch
    ? medicines.find((m) => m.id === selectedBatch.medicineId)
    : undefined;
  const selectedSup = selectedBatch
    ? suppliers.find((s) => s.id === selectedBatch.supplierId)
    : undefined;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {t.expired.title}
          </h1>
          <p className="mt-1 text-sm text-slate-500">{t.expired.subtitle}</p>
        </div>
      </div>

      {/* Prototype Accounting Disclaimer */}
      <div className="bg-white border border-slate-200 rounded-2xl px-4 py-3 text-xs text-slate-600">
        {t.expired.prototypeDisclaimer}
      </div>

      {/* Role Restriction Notice for Non-Pharmacist */}
      {!isPharmacist && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3.5 flex items-start gap-3 text-xs text-amber-900">
          <Lock className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
          <p className="font-medium leading-relaxed">{t.expired.pharmacistOnlyBanner}</p>
        </div>
      )}

      {/* 4-Column Financial & Operational Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-red-200 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-medium text-red-700">
            <span>{t.expired.potentialLossCard}</span>
            <AlertTriangle className="h-4 w-4 text-red-600 shrink-0" />
          </div>
          <p
            dir="ltr"
            className="mt-3 text-2xl font-bold text-red-700 font-mono tabular-nums text-start"
          >
            {formatCurrency(expirySummary.potentialLoss)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500">{t.expired.potentialLossHint}</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>{t.expired.recoveredRefundsCard}</span>
            <RotateCcw className="h-4 w-4 text-emerald-700 shrink-0" />
          </div>
          <p
            dir="ltr"
            className="mt-3 text-2xl font-bold text-emerald-800 font-mono tabular-nums text-start"
          >
            {formatCurrency(expirySummary.recoveredRefunds)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500">{t.expired.recoveredRefundsHint}</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>{t.expired.finalizedLossCard}</span>
            <ArchiveX className="h-4 w-4 text-slate-700 shrink-0" />
          </div>
          <p
            dir="ltr"
            className="mt-3 text-2xl font-bold text-slate-900 font-mono tabular-nums text-start"
          >
            {formatCurrency(expirySummary.finalizedLoss)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500">{t.expired.finalizedLossHint}</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>{t.expired.activeExpiredCard}</span>
            <ShieldAlert className="h-4 w-4 text-red-600 shrink-0" />
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900 font-mono tabular-nums">
            <span dir="ltr">{expirySummary.activeExpiredBatchCount}</span>{' '}
            <span className="text-sm font-sans font-medium text-slate-500">
              (<span dir="ltr">{expirySummary.activeExpiredUnits}</span> {t.common.units})
            </span>
          </p>
          <p className="mt-1.5 text-xs text-slate-500">{t.expired.activeExpiredHint}</p>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-lg">
          <Search className="h-4 w-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.expired.searchPlaceholder}
            className="w-full ps-10 pe-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl overflow-x-auto">
          {(
            [
              ['active', t.expired.filterActive, filterCounts.active],
              ['all', t.expired.filterAll, filterCounts.all],
              ['settled', t.expired.filterSettled, filterCounts.settled],
            ] as [BatchViewFilter, string, number][]
          ).map(([key, label, count]) => (
            <button
              key={key}
              type="button"
              onClick={() => setBatchFilter(key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 ${
                batchFilter === key
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>{label}</span>
              <span
                dir="ltr"
                className={`font-mono tabular-nums text-[11px] ${
                  batchFilter === key ? 'text-red-700' : 'text-slate-400'
                }`}
              >
                ({count})
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Expired Batches Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        {visibleBatches.length === 0 ? (
          <div className="py-12 px-6 text-center space-y-1.5">
            <CheckCircle2 className="h-9 w-9 text-emerald-600 mx-auto" />
            <p className="text-sm font-semibold text-slate-800">{t.expired.noExpiredBatches}</p>
            <p className="text-xs text-slate-500">{t.expired.noExpiredBatchesHint}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/90 text-xs font-semibold text-slate-600 whitespace-nowrap">
                  <th className="py-3 px-5 text-start">{t.expired.medicine}</th>
                  <th className="py-3 px-4 text-start">{t.expired.barcode}</th>
                  <th className="py-3 px-4 text-start">{t.expired.batchNumber}</th>
                  <th className="py-3 px-4 text-start">{t.expired.supplier}</th>
                  <th className="py-3 px-4 text-start">{t.expired.expiryDate}</th>
                  <th className="py-3 px-4 text-start">{t.expired.remainingExpiredQty}</th>
                  <th className="py-3 px-4 text-end">{t.expired.purchasePrice}</th>
                  <th className="py-3 px-4 text-end">{t.expired.potentialLoss}</th>
                  <th className="py-3 px-5 text-end">{t.common.actions}</th>
                </tr>
              </thead>
              <tbody>
                {visibleBatches.map((batch) => {
                  const med = medicines.find((m) => m.id === batch.medicineId);
                  const sup = suppliers.find((s) => s.id === batch.supplierId);
                  const daysOverdue = Math.abs(daysUntilExpiry(batch.expiryDate));
                  const agg = expirySummary.byBatchId[batch.id];
                  const potentialLoss = Number((batch.quantity * batch.unitCost).toFixed(2));
                  const isActiveExpired = batch.quantity > 0;

                  const rowClass = isActiveExpired
                    ? 'bg-red-50/90 hover:bg-red-100/80 border-b border-red-200/80'
                    : 'bg-rose-50/35 hover:bg-rose-50/60 border-b border-rose-200/60';

                  return (
                    <tr key={batch.id} className={`${rowClass} transition-colors`}>
                      <td className="py-3.5 px-5">
                        <div className="font-semibold text-red-950">{med?.name ?? '—'}</div>
                        <div className="text-xs text-red-800/80 mt-0.5 flex items-center gap-1.5 flex-wrap">
                          <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-red-700" />
                          <span>
                            {isActiveExpired
                              ? agg && (agg.returnedQty > 0 || agg.disposedQty > 0)
                                ? t.expired.statusPartiallyProcessed
                                : t.expired.statusActiveExpired
                              : t.expired.statusSettled}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono tabular-nums text-xs text-red-900 whitespace-nowrap">
                        <span dir="ltr">{med?.barcode ?? '—'}</span>
                      </td>
                      <td className="py-3.5 px-4 font-mono tabular-nums text-xs font-semibold text-red-950 whitespace-nowrap">
                        <span dir="ltr">{batch.batchNumber}</span>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-red-900">{sup?.name ?? '—'}</td>
                      <td className="py-3.5 px-4 font-mono tabular-nums text-xs whitespace-nowrap">
                        <div className="font-semibold text-red-950">
                          {formatDate(batch.expiryDate, language)}
                        </div>
                        <div className="text-red-800">
                          <span dir="ltr">{daysOverdue}</span> {t.common.expiredDaysAgo}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs whitespace-nowrap">
                        <div className="font-mono tabular-nums font-bold text-red-950">
                          <span dir="ltr">{batch.quantity}</span> {t.common.units}
                          <span className="font-normal text-red-800/80 ms-1.5">
                            (<span dir="ltr">{batch.initialQuantity}</span>)
                          </span>
                        </div>
                        {agg && (agg.returnedQty > 0 || agg.disposedQty > 0) && (
                          <div className="text-[11px] text-red-800/90 mt-0.5 font-mono tabular-nums">
                            {agg.returnedQty > 0 && (
                              <span>
                                {t.expired.returnedQtyTag}: <span dir="ltr">{agg.returnedQty}</span>
                              </span>
                            )}
                            {agg.returnedQty > 0 && agg.disposedQty > 0 && ' · '}
                            {agg.disposedQty > 0 && (
                              <span>
                                {t.expired.disposedQtyTag}: <span dir="ltr">{agg.disposedQty}</span>
                              </span>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-end font-mono tabular-nums text-xs text-red-900 whitespace-nowrap">
                        <span dir="ltr">{formatCurrency(batch.unitCost)}</span>
                      </td>
                      <td className="py-3.5 px-4 text-end font-mono tabular-nums whitespace-nowrap">
                        <div
                          className={`font-bold text-xs ${
                            isActiveExpired ? 'text-red-800' : 'text-slate-500'
                          }`}
                        >
                          <span dir="ltr">{formatCurrency(potentialLoss)}</span>
                        </div>
                        {agg && agg.finalizedLoss > 0 && (
                          <div className="text-[11px] text-slate-600 mt-0.5">
                            {t.expired.actualLoss}:{' '}
                            <span dir="ltr" className="font-semibold">
                              {formatCurrency(agg.finalizedLoss)}
                            </span>
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-5 text-end whitespace-nowrap">
                        {isActiveExpired ? (
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              disabled={!isPharmacist}
                              onClick={() => openActionModal('return', batch)}
                              title={
                                isPharmacist
                                  ? t.expired.returnToSupplier
                                  : t.expired.pharmacistOnlyShort
                              }
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                                isPharmacist
                                  ? 'bg-emerald-700 hover:bg-emerald-800 text-white cursor-pointer'
                                  : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                              }`}
                            >
                              <RotateCcw className="h-3.5 w-3.5 shrink-0" />
                              <span>{t.expired.returnToSupplier}</span>
                            </button>
                            <button
                              type="button"
                              disabled={!isPharmacist}
                              onClick={() => openActionModal('disposal', batch)}
                              title={
                                isPharmacist
                                  ? t.expired.recordDisposal
                                  : t.expired.pharmacistOnlyShort
                              }
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                                isPharmacist
                                  ? 'bg-red-700 hover:bg-red-800 text-white cursor-pointer'
                                  : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                              }`}
                            >
                              <Trash2 className="h-3.5 w-3.5 shrink-0" />
                              <span>{t.expired.recordDisposal}</span>
                            </button>
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600">
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
                            <span>{t.expired.settledLabel}</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Permanent Operations History */}
      <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">{t.expired.historyTitle}</h2>
            <p className="text-xs text-slate-500 mt-0.5">{t.expired.historySubtitle}</p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl self-start sm:self-auto">
            {(
              [
                ['all', t.expired.filterAllOps],
                ['return', t.expired.filterReturns],
                ['disposal', t.expired.filterDisposals],
              ] as [HistoryFilter, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setHistoryFilter(key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  historyFilter === key
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {visibleHistory.length === 0 ? (
          <div className="py-10 px-6 text-center text-sm text-slate-500">
            {t.expired.noOperations}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/80 text-xs font-semibold text-slate-500 whitespace-nowrap">
                  <th className="py-3 px-5 text-start">{t.expired.referenceNo}</th>
                  <th className="py-3 px-4 text-start">{t.expired.operationDate}</th>
                  <th className="py-3 px-4 text-start">{t.expired.operationType}</th>
                  <th className="py-3 px-4 text-start">{t.expired.medicine}</th>
                  <th className="py-3 px-4 text-start">{t.expired.supplier}</th>
                  <th className="py-3 px-4 text-end">{t.expired.qty}</th>
                  <th className="py-3 px-4 text-end">{t.expired.originalCost}</th>
                  <th className="py-3 px-4 text-end">{t.expired.refundAmount}</th>
                  <th className="py-3 px-4 text-end">{t.expired.actualLoss}</th>
                  <th className="py-3 px-5 text-start">{t.expired.performedBy}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleHistory.map((op) => (
                  <tr key={op.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-5 font-mono tabular-nums text-xs font-semibold text-slate-900 whitespace-nowrap">
                      <span dir="ltr">{op.referenceNo}</span>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 whitespace-nowrap">
                      {formatDate(op.operationDate, language)}
                    </td>
                    <td className="py-3 px-4 text-xs font-semibold whitespace-nowrap">
                      <span
                        className={
                          op.type === 'return' ? 'text-emerald-800' : 'text-red-700'
                        }
                      >
                        {op.type === 'return' ? t.expired.typeReturn : t.expired.typeDisposal}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-xs font-semibold text-slate-900">
                        {op.medicineName}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        <span dir="ltr" className="font-mono">
                          {op.batchNumber}
                        </span>{' '}
                        · {op.reason}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600">{op.supplierName}</td>
                    <td className="py-3 px-4 text-end font-mono tabular-nums text-xs font-semibold text-slate-800 whitespace-nowrap">
                      <span dir="ltr">{op.quantity}</span>
                    </td>
                    <td className="py-3 px-4 text-end font-mono tabular-nums text-xs text-slate-700 whitespace-nowrap">
                      <span dir="ltr">{formatCurrency(op.grossCost)}</span>
                    </td>
                    <td className="py-3 px-4 text-end font-mono tabular-nums text-xs font-semibold text-emerald-700 whitespace-nowrap">
                      <span dir="ltr">{formatCurrency(op.refundAmount)}</span>
                    </td>
                    <td className="py-3 px-4 text-end font-mono tabular-nums text-xs font-bold text-red-700 whitespace-nowrap">
                      <span dir="ltr">{formatCurrency(op.netLoss)}</span>
                    </td>
                    <td className="py-3 px-5 text-xs text-slate-600 whitespace-nowrap">
                      {op.performedByName}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Return to Supplier / Record Disposal Modal */}
      {actionType && selectedBatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full max-h-[92vh] overflow-y-auto p-6">
            <div className="flex items-start justify-between pb-4 border-b border-slate-100 gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {actionType === 'return'
                    ? t.expired.returnModalTitle
                    : disposalConfirmStep
                    ? t.expired.disposalConfirmTitle
                    : t.expired.disposalModalTitle}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {actionType === 'return'
                    ? t.expired.returnModalSubtitle
                    : disposalConfirmStep
                    ? t.expired.disposalConfirmDesc
                    : t.expired.disposalModalSubtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Batch Summary Strip */}
            <div className="mt-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-red-950">{selectedMed?.name ?? '—'}</span>
                <span dir="ltr" className="font-mono font-semibold text-red-900">
                  {selectedBatch.batchNumber}
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-red-800">
                <span>{selectedSup?.name ?? '—'}</span>
                <span className="font-mono tabular-nums">
                  {t.expired.remainingExpiredQty}:{' '}
                  <strong dir="ltr">{selectedBatch.quantity}</strong> ·{' '}
                  {t.expired.purchasePrice}:{' '}
                  <strong dir="ltr">{formatCurrency(selectedBatch.unitCost)}</strong>
                </span>
              </div>
            </div>

            <form onSubmit={handleSubmitOperation} className="mt-5 space-y-4">
              {!(actionType === 'disposal' && disposalConfirmStep) ? (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {t.expired.operationQty}
                      </label>
                      <input
                        type="number"
                        min="1"
                        max={selectedBatch.quantity}
                        step="1"
                        required
                        value={opQty}
                        onChange={(e) => {
                          const nextVal = e.target.value;
                          setOpQty(nextVal);
                          const qNum = Number(nextVal);
                          if (
                            actionType === 'return' &&
                            Number.isInteger(qNum) &&
                            qNum >= 1 &&
                            qNum <= selectedBatch.quantity
                          ) {
                            const maxCost = Number((qNum * selectedBatch.unitCost).toFixed(2));
                            if (Number(refundAmount) > maxCost) {
                              setRefundAmount(String(maxCost));
                            }
                          }
                        }}
                        dir="ltr"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-600"
                      />
                      <p className="text-[11px] text-slate-500 mt-1">
                        {t.expired.maxQtyHint}:{' '}
                        <span dir="ltr" className="font-mono font-semibold">
                          {selectedBatch.quantity}
                        </span>
                      </p>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {actionType === 'return'
                          ? t.expired.returnDate
                          : t.expired.disposalDate}
                      </label>
                      <input
                        type="date"
                        required
                        value={opDate}
                        onChange={(e) => setOpDate(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-600"
                      />
                    </div>
                  </div>

                  {actionType === 'return' && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {t.expired.actualRefundAmount} ({t.common.currencySymbol})
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        max={previewGrossCost > 0 ? previewGrossCost : undefined}
                        required
                        value={refundAmount}
                        onChange={(e) => setRefundAmount(e.target.value)}
                        dir="ltr"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-600"
                      />
                      <p className="text-[11px] text-slate-500 mt-1">
                        {t.expired.maxRefundHint}:{' '}
                        <span dir="ltr" className="font-mono font-semibold">
                          {formatCurrency(previewGrossCost)}
                        </span>
                      </p>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t.expired.reasonLabel}
                    </label>
                    <select
                      value={
                        (actionType === 'return'
                          ? t.expired.returnReasons
                          : t.expired.disposalReasons
                        ).includes(opReason)
                          ? opReason
                          : '__custom__'
                      }
                      onChange={(e) => {
                        if (e.target.value !== '__custom__') {
                          setOpReason(e.target.value);
                        } else {
                          setOpReason('');
                        }
                      }}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600 mb-2"
                    >
                      {(actionType === 'return'
                        ? t.expired.returnReasons
                        : t.expired.disposalReasons
                      ).map((reason) => (
                        <option key={reason} value={reason}>
                          {reason}
                        </option>
                      ))}
                      <option value="__custom__">{t.expired.reasonPlaceholder}</option>
                    </select>
                    <input
                      type="text"
                      required
                      value={opReason}
                      onChange={(e) => setOpReason(e.target.value)}
                      placeholder={t.expired.reasonPlaceholder}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t.expired.notesLabel}
                    </label>
                    <input
                      type="text"
                      value={opNotes}
                      onChange={(e) => setOpNotes(e.target.value)}
                      placeholder={t.expired.notesPlaceholder}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                </>
              ) : (
                /* Explicit Disposal Confirmation Step */
                <div className="space-y-4">
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2 text-xs">
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">{t.expired.operationQty}</span>
                      <span dir="ltr" className="font-mono font-bold text-slate-900">
                        {parsedQty} {t.common.units}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">{t.expired.disposalDate}</span>
                      <span className="font-medium text-slate-900">
                        {formatDate(opDate, language)}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">{t.expired.reasonLabel}</span>
                      <span className="font-medium text-slate-900 text-end">{opReason}</span>
                    </div>
                    {opNotes && (
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500">{t.common.notes}</span>
                        <span className="text-slate-700 text-end">{opNotes}</span>
                      </div>
                    )}
                  </div>

                  <label className="flex items-start gap-2.5 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-950 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={disposalChecked}
                      onChange={(e) => setDisposalChecked(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-red-300 text-red-700 focus:ring-red-600 shrink-0"
                    />
                    <span className="font-semibold leading-relaxed">
                      {t.expired.disposalConfirmCheckbox}
                    </span>
                  </label>
                </div>
              )}

              {/* Financial Impact Preview */}
              <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 space-y-1.5 text-xs">
                <div className="flex items-center justify-between text-slate-600">
                  <span>{t.expired.originalPurchaseCost}</span>
                  <span dir="ltr" className="font-mono tabular-nums font-medium text-slate-900">
                    {formatCurrency(isValidQty ? previewGrossCost : 0)}
                  </span>
                </div>
                {actionType === 'return' && (
                  <div className="flex items-center justify-between text-emerald-800">
                    <span>{t.expired.supplierCompensation}</span>
                    <span dir="ltr" className="font-mono tabular-nums font-semibold">
                      -{formatCurrency(isValidQty ? previewRefund : 0)}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between pt-1.5 border-t border-slate-200 font-bold text-red-700">
                  <span>{t.expired.finalizedLossPreview}</span>
                  <span dir="ltr" className="font-mono tabular-nums">
                    {formatCurrency(isValidQty ? Math.max(0, previewNetLoss) : 0)}
                  </span>
                </div>
              </div>

              {formError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                  {formError}
                </div>
              )}

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
                {actionType === 'disposal' && disposalConfirmStep ? (
                  <button
                    type="button"
                    onClick={() => {
                      setDisposalConfirmStep(false);
                      setFormError('');
                    }}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    {t.expired.backToEdit}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={closeModal}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    {t.common.cancel}
                  </button>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`px-5 py-2 rounded-xl text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60 ${
                    actionType === 'return'
                      ? 'bg-emerald-700 hover:bg-emerald-800'
                      : 'bg-red-700 hover:bg-red-800'
                  }`}
                >
                  {actionType === 'return'
                    ? t.expired.confirmReturnAction
                    : disposalConfirmStep
                    ? t.expired.confirmDisposalAction
                    : t.expired.proceedToConfirm}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
