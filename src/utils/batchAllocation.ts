import { BatchAllocation, Medicine, StockBatch } from '../types';

export function daysUntilExpiry(expiryYMD: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const parts = expiryYMD.split('-').map(Number);
  if (parts.length !== 3) return 0;
  const target = new Date(parts[0], parts[1] - 1, parts[2]);
  target.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export function todayYMD(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function extractIdEpochMs(id: string): number | null {
  const match = /^bat-(\d{12,})(?:-|$)/.exec(id);
  if (!match) return null;
  const ms = Number(match[1]);
  return Number.isFinite(ms) ? ms : null;
}

/**
 * Recovers deterministic creation sequence for legacy batches that do not yet have
 * `creationSeq` persisted, without inventing historical `entryTimestamp` values.
 * Because `addStockBatch` / `saveMedicine` previously prepended new batches at index 0,
 * higher original array index within the same calendar entryDate corresponds to an earlier insertion.
 */
export function recoverBatchCreationSequence(
  rawBatches: StockBatch[],
  storedSeqCounter?: number
): { batches: StockBatch[]; nextSeq: number; migrated: boolean } {
  const existingMax = rawBatches.reduce(
    (max, b) => (typeof b.creationSeq === 'number' && b.creationSeq > max ? b.creationSeq : max),
    0
  );
  const needsRecovery = rawBatches.some((b) => typeof b.creationSeq !== 'number');

  if (!needsRecovery) {
    const baseNext = Math.max(existingMax + 1, storedSeqCounter ?? 1);
    return { batches: rawBatches, nextSeq: baseNext, migrated: false };
  }

  const missingWithIndex = rawBatches
    .map((batch, index) => ({ batch, index }))
    .filter(({ batch }) => typeof batch.creationSeq !== 'number');

  missingWithIndex.sort((a, b) => {
    const aTs = a.batch.entryTimestamp ? Date.parse(a.batch.entryTimestamp) : NaN;
    const bTs = b.batch.entryTimestamp ? Date.parse(b.batch.entryTimestamp) : NaN;
    const aHasTs = !Number.isNaN(aTs);
    const bHasTs = !Number.isNaN(bTs);

    if (aHasTs && bHasTs && aTs !== bTs) {
      return aTs - bTs;
    }

    const dateCmp = a.batch.entryDate.localeCompare(b.batch.entryDate);
    if (dateCmp !== 0) return dateCmp;

    const aIdMs = extractIdEpochMs(a.batch.id);
    const bIdMs = extractIdEpochMs(b.batch.id);
    if (aIdMs !== null && bIdMs !== null && aIdMs !== bIdMs) {
      return aIdMs - bIdMs;
    }

    // Reverse prepended insertion order (higher index in array = inserted earlier)
    return b.index - a.index;
  });

  const recoveredSeqById = new Map<string, number>();
  let seqCursor = existingMax;
  for (const item of missingWithIndex) {
    seqCursor += 1;
    recoveredSeqById.set(item.batch.id, seqCursor);
  }

  const normalized = rawBatches.map((b) => {
    const recovered = recoveredSeqById.get(b.id);
    if (recovered === undefined) return b;
    return {
      ...b,
      creationSeq: recovered,
    };
  });

  const nextSeq = Math.max(seqCursor + 1, storedSeqCounter ?? 1);
  return { batches: normalized, nextSeq, migrated: true };
}

/**
 * Strict FEFO -> FIFO -> Creation Sequence comparator:
 * 1. Expiry date ascending (FEFO)
 * 2. Exact stock entry timestamp ascending (FIFO, down to ms)
 * 3. Persistent batch creation sequence ascending (deterministic tie-breaker)
 *
 * Never considers salePrice, last modification date, or array position.
 */
export function compareBatchesFefoFifo(a: StockBatch, b: StockBatch): number {
  const expCmp = a.expiryDate.localeCompare(b.expiryDate);
  if (expCmp !== 0) return expCmp;

  const aTs = a.entryTimestamp ? Date.parse(a.entryTimestamp) : NaN;
  const bTs = b.entryTimestamp ? Date.parse(b.entryTimestamp) : NaN;
  const aHasTs = !Number.isNaN(aTs);
  const bHasTs = !Number.isNaN(bTs);

  if (aHasTs && bHasTs) {
    if (aTs !== bTs) return aTs - bTs;
  } else {
    // Legacy batch comparison (no invented historical timestamps):
    // compare calendar entryDate first, then fall through to recovered creationSeq.
    const dateCmp = a.entryDate.localeCompare(b.entryDate);
    if (dateCmp !== 0) return dateCmp;
  }

  const aSeq = typeof a.creationSeq === 'number' ? a.creationSeq : Number.MAX_SAFE_INTEGER;
  const bSeq = typeof b.creationSeq === 'number' ? b.creationSeq : Number.MAX_SAFE_INTEGER;
  if (aSeq !== bSeq) return aSeq - bSeq;

  return a.id.localeCompare(b.id);
}

/**
 * Reverse FIFO order for finding the most recently entered batch (for price suggestion).
 */
export function compareBatchesFifoDesc(a: StockBatch, b: StockBatch): number {
  const aTs = a.entryTimestamp ? Date.parse(a.entryTimestamp) : NaN;
  const bTs = b.entryTimestamp ? Date.parse(b.entryTimestamp) : NaN;
  const aHasTs = !Number.isNaN(aTs);
  const bHasTs = !Number.isNaN(bTs);

  if (aHasTs && bHasTs) {
    if (bTs !== aTs) return bTs - aTs;
  } else {
    const dateCmp = b.entryDate.localeCompare(a.entryDate);
    if (dateCmp !== 0) return dateCmp;
  }

  const aSeq = typeof a.creationSeq === 'number' ? a.creationSeq : -1;
  const bSeq = typeof b.creationSeq === 'number' ? b.creationSeq : -1;
  if (bSeq !== aSeq) return bSeq - aSeq;

  return b.id.localeCompare(a.id);
}

export function resolveBatchSalePrice(
  batch: StockBatch,
  med: Medicine | undefined,
  batchPricingMode: boolean
): number {
  if (batchPricingMode) {
    if (batch.salePrice !== undefined) return batch.salePrice;
    return med?.salePrice ?? 0;
  }
  return med?.salePrice ?? batch.salePrice ?? 0;
}

export function getEligibleSortedBatches(
  batches: StockBatch[],
  medicineId: string
): StockBatch[] {
  return batches
    .filter(
      (b) =>
        b.medicineId === medicineId &&
        b.quantity > 0 &&
        daysUntilExpiry(b.expiryDate) > 0
    )
    .sort(compareBatchesFefoFifo);
}

export function allocateBatchesFefoFifo(
  batches: StockBatch[],
  medicineId: string,
  quantity: number,
  med: Medicine | undefined,
  batchPricingMode: boolean
): {
  allocations: BatchAllocation[];
  remainingUnfulfilled: number;
  totalCost: number;
  subtotal: number;
} {
  if (quantity <= 0) {
    return { allocations: [], remainingUnfulfilled: 0, totalCost: 0, subtotal: 0 };
  }

  const eligible = getEligibleSortedBatches(batches, medicineId);
  let remaining = quantity;
  let totalCost = 0;
  let subtotal = 0;
  const allocations: BatchAllocation[] = [];

  for (const batch of eligible) {
    if (remaining <= 0) break;
    const take = Math.min(batch.quantity, remaining);
    const unitPrice = resolveBatchSalePrice(batch, med, batchPricingMode);
    const allocSubtotal = Number((take * unitPrice).toFixed(2));
    totalCost += take * batch.unitCost;
    subtotal += allocSubtotal;
    allocations.push({
      batchId: batch.id,
      batchNumber: batch.batchNumber,
      expiryDate: batch.expiryDate,
      quantity: take,
      unitCost: batch.unitCost,
      unitPrice,
      subtotal: allocSubtotal,
    });
    remaining -= take;
  }

  return {
    allocations,
    remainingUnfulfilled: remaining,
    totalCost: Number(totalCost.toFixed(2)),
    subtotal: Number(subtotal.toFixed(2)),
  };
}
