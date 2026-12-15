import {
  ExpiryOperation,
  ExpiryOperationType,
  Medicine,
  StockBatch,
  Supplier,
  User,
} from '../types';
import { daysUntilExpiry } from './batchAllocation';

export interface ExpiryBatchAggregate {
  returnedQty: number;
  disposedQty: number;
  recoveredRefund: number;
  finalizedLoss: number;
}

export interface ExpiryFinancialSummary {
  activeExpiredBatchCount: number;
  activeExpiredUnits: number;
  potentialLoss: number;
  recoveredRefunds: number;
  finalizedLoss: number;
  totalGrossCostProcessed: number;
  returnCount: number;
  disposalCount: number;
  byBatchId: Record<string, ExpiryBatchAggregate>;
}

export function computeExpiryFinancialSummary(
  batches: StockBatch[],
  operations: ExpiryOperation[]
): ExpiryFinancialSummary {
  let activeExpiredBatchCount = 0;
  let activeExpiredUnits = 0;
  let potentialLoss = 0;

  for (const batch of batches) {
    if (daysUntilExpiry(batch.expiryDate) <= 0 && batch.quantity > 0) {
      activeExpiredBatchCount += 1;
      activeExpiredUnits += batch.quantity;
      potentialLoss += batch.quantity * batch.unitCost;
    }
  }

  let recoveredRefunds = 0;
  let finalizedLoss = 0;
  let totalGrossCostProcessed = 0;
  let returnCount = 0;
  let disposalCount = 0;
  const byBatchId: Record<string, ExpiryBatchAggregate> = {};

  for (const op of operations) {
    recoveredRefunds += op.refundAmount;
    finalizedLoss += op.netLoss;
    totalGrossCostProcessed += op.grossCost;
    if (op.type === 'return') returnCount += 1;
    else disposalCount += 1;

    const current = byBatchId[op.batchId] ?? {
      returnedQty: 0,
      disposedQty: 0,
      recoveredRefund: 0,
      finalizedLoss: 0,
    };
    if (op.type === 'return') {
      current.returnedQty += op.quantity;
    } else {
      current.disposedQty += op.quantity;
    }
    current.recoveredRefund = Number((current.recoveredRefund + op.refundAmount).toFixed(2));
    current.finalizedLoss = Number((current.finalizedLoss + op.netLoss).toFixed(2));
    byBatchId[op.batchId] = current;
  }

  return {
    activeExpiredBatchCount,
    activeExpiredUnits,
    potentialLoss: Number(potentialLoss.toFixed(2)),
    recoveredRefunds: Number(recoveredRefunds.toFixed(2)),
    finalizedLoss: Number(finalizedLoss.toFixed(2)),
    totalGrossCostProcessed: Number(totalGrossCostProcessed.toFixed(2)),
    returnCount,
    disposalCount,
    byBatchId,
  };
}

export interface ExpiryOperationInput {
  type: ExpiryOperationType;
  batchId: string;
  quantity: number;
  refundAmount?: number;
  reason: string;
  notes?: string;
  operationDate: string;
  requestKey?: string;
}

export type ExpiryValidationErrorCode =
  | 'pharmacist_only'
  | 'batch_not_found'
  | 'not_expired'
  | 'already_settled'
  | 'invalid_qty'
  | 'exceeds_remaining'
  | 'negative_refund'
  | 'refund_exceeds_cost'
  | 'reason_required'
  | 'date_required'
  | 'duplicate_operation';

export function processExpiryOperation(params: {
  input: ExpiryOperationInput;
  batches: StockBatch[];
  medicines: Medicine[];
  suppliers: Supplier[];
  operations: ExpiryOperation[];
  performedBy: User | null;
  usedRequestKeys?: Set<string>;
  existingOpsCount?: number;
}):
  | { ok: true; updatedBatches: StockBatch[]; operation: ExpiryOperation }
  | { ok: false; errorCode: ExpiryValidationErrorCode } {
  const {
    input,
    batches,
    medicines,
    suppliers,
    performedBy,
    usedRequestKeys,
    existingOpsCount = 0,
  } = params;

  if (!performedBy || performedBy.role !== 'pharmacist') {
    return { ok: false, errorCode: 'pharmacist_only' };
  }

  if (input.requestKey && usedRequestKeys?.has(input.requestKey)) {
    return { ok: false, errorCode: 'duplicate_operation' };
  }

  const targetBatch = batches.find((b) => b.id === input.batchId);
  if (!targetBatch) {
    return { ok: false, errorCode: 'batch_not_found' };
  }

  if (daysUntilExpiry(targetBatch.expiryDate) > 0) {
    return { ok: false, errorCode: 'not_expired' };
  }

  if (targetBatch.quantity <= 0) {
    return { ok: false, errorCode: 'already_settled' };
  }

  if (!Number.isInteger(input.quantity) || input.quantity < 1) {
    return { ok: false, errorCode: 'invalid_qty' };
  }

  if (input.quantity > targetBatch.quantity) {
    return { ok: false, errorCode: 'exceeds_remaining' };
  }

  const trimmedReason = input.reason.trim();
  if (!trimmedReason) {
    return { ok: false, errorCode: 'reason_required' };
  }

  if (!input.operationDate || !/^\d{4}-\d{2}-\d{2}$/.test(input.operationDate)) {
    return { ok: false, errorCode: 'date_required' };
  }

  const grossCost = Number((input.quantity * targetBatch.unitCost).toFixed(2));
  let refundAmount = 0;

  if (input.type === 'return') {
    const rawRefund = input.refundAmount ?? 0;
    if (Number.isNaN(rawRefund) || rawRefund < 0) {
      return { ok: false, errorCode: 'negative_refund' };
    }
    refundAmount = Number(rawRefund.toFixed(2));
    if (refundAmount > grossCost) {
      return { ok: false, errorCode: 'refund_exceeds_cost' };
    }
  }

  const netLoss = Number((grossCost - refundAmount).toFixed(2));
  const med = medicines.find((m) => m.id === targetBatch.medicineId);
  const sup = suppliers.find((s) => s.id === targetBatch.supplierId);

  const prefix = input.type === 'return' ? 'RET' : 'DSP';
  const year = new Date().getFullYear();
  const seqNum = String(existingOpsCount + 1).padStart(4, '0');

  const operation: ExpiryOperation = {
    id: `expop-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    referenceNo: `${prefix}-${year}-${seqNum}`,
    type: input.type,
    batchId: targetBatch.id,
    batchNumber: targetBatch.batchNumber,
    medicineId: targetBatch.medicineId,
    medicineName: med?.name ?? targetBatch.batchNumber,
    barcode: med?.barcode ?? '—',
    supplierId: targetBatch.supplierId,
    supplierName: sup?.name ?? '—',
    expiryDate: targetBatch.expiryDate,
    quantity: input.quantity,
    unitCost: targetBatch.unitCost,
    grossCost,
    refundAmount,
    netLoss,
    reason: trimmedReason,
    notes: input.notes?.trim() || undefined,
    operationDate: input.operationDate,
    createdAt: new Date().toISOString(),
    performedById: performedBy.id,
    performedByName: performedBy.fullName,
    performedByRole: performedBy.role,
  };

  if (input.requestKey && usedRequestKeys) {
    usedRequestKeys.add(input.requestKey);
  }

  // Deduct remaining expired quantity while NEVER deleting the batch record
  const nowIso = new Date().toISOString();
  const updatedBatches = batches.map((b) => {
    if (b.id !== targetBatch.id) return b;
    const nextQty = b.quantity - input.quantity;
    return {
      ...b,
      quantity: nextQty,
      archivedAt: nextQty <= 0 ? nowIso : b.archivedAt,
    };
  });

  return { ok: true, updatedBatches, operation };
}
