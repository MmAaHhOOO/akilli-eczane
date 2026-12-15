import {
  CustomerReturn,
  ExpiryOperation,
  Medicine,
  MedicineAvailabilityStatus,
  Sale,
  StockBatch,
  StockMovement,
  User,
} from '../types';
import { daysUntilExpiry } from './batchAllocation';

export interface MedicineAvailabilityInfo {
  validStock: number;
  expiredStock: number;
  activeValidBatchCount: number;
  archivedBatchCount: number;
  status: MedicineAvailabilityStatus;
}

export function isBatchArchived(batch: StockBatch): boolean {
  return batch.quantity <= 0;
}

export function getMedicineAvailability(
  medicine: Medicine,
  batches: StockBatch[]
): MedicineAvailabilityInfo {
  let validStock = 0;
  let expiredStock = 0;
  let activeValidBatchCount = 0;
  let archivedBatchCount = 0;

  for (const b of batches) {
    if (b.medicineId !== medicine.id) continue;
    if (b.quantity <= 0) {
      archivedBatchCount += 1;
      continue;
    }
    if (daysUntilExpiry(b.expiryDate) > 0) {
      validStock += b.quantity;
      activeValidBatchCount += 1;
    } else {
      expiredStock += b.quantity;
    }
  }

  const status: MedicineAvailabilityStatus =
    validStock <= 0
      ? 'out_of_stock'
      : validStock <= medicine.minStock
      ? 'low_stock'
      : 'in_stock';

  return {
    validStock,
    expiredStock,
    activeValidBatchCount,
    archivedBatchCount,
    status,
  };
}

export function toLocalYMD(isoOrYmd: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(isoOrYmd)) return isoOrYmd;
  const d = new Date(isoOrYmd);
  if (Number.isNaN(d.getTime())) return isoOrYmd.slice(0, 10);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

export function isYmdInRange(ymd: string, startYMD?: string, endYMD?: string): boolean {
  if (startYMD && ymd < startYMD) return false;
  if (endYMD && ymd > endYMD) return false;
  return true;
}

export function bootstrapStockMovements(params: {
  batches: StockBatch[];
  medicines: Medicine[];
  sales: Sale[];
  expiryOperations: ExpiryOperation[];
  customerReturns: CustomerReturn[];
}): StockMovement[] {
  const { batches, medicines, sales, expiryOperations, customerReturns } = params;
  const medById = new Map(medicines.map((m) => [m.id, m]));
  const movements: StockMovement[] = [];

  for (const b of batches) {
    const med = medById.get(b.medicineId);
    movements.push({
      id: `mov-init-in-${b.id}`,
      type: 'intake',
      medicineId: b.medicineId,
      medicineName: med?.name ?? b.batchNumber,
      barcode: med?.barcode ?? '—',
      batchId: b.id,
      batchNumber: b.batchNumber,
      quantityDelta: b.initialQuantity,
      unitCost: b.unitCost,
      unitPrice: b.salePrice ?? med?.salePrice,
      referenceNo: b.batchNumber,
      timestamp: b.entryTimestamp ?? `${b.entryDate}T09:00:00.000Z`,
    });
  }

  for (const s of sales) {
    for (let idx = 0; idx < s.items.length; idx++) {
      const item = s.items[idx];
      const allocs = item.allocations ?? [];
      if (allocs.length > 0) {
        for (const alloc of allocs) {
          movements.push({
            id: `mov-init-sal-${s.id}-${idx}-${alloc.batchId}`,
            type: 'sale',
            medicineId: item.medicineId,
            medicineName: item.medicineName,
            barcode: item.barcode,
            batchId: alloc.batchId,
            batchNumber: alloc.batchNumber,
            quantityDelta: -alloc.quantity,
            unitCost: alloc.unitCost,
            unitPrice: Number(
              (alloc.unitPrice * (1 - (s.discountPercent || 0) / 100)).toFixed(2)
            ),
            referenceNo: s.receiptNo,
            timestamp: s.date,
            performedById: s.cashierId,
            performedByName: s.cashierName,
          });
        }
      } else {
        movements.push({
          id: `mov-init-sal-${s.id}-${idx}`,
          type: 'sale',
          medicineId: item.medicineId,
          medicineName: item.medicineName,
          barcode: item.barcode,
          batchId: `legacy-${item.medicineId}`,
          batchNumber: '—',
          quantityDelta: -item.quantity,
          unitCost: item.unitCost,
          unitPrice: Number(
            (item.unitPrice * (1 - (s.discountPercent || 0) / 100)).toFixed(2)
          ),
          referenceNo: s.receiptNo,
          timestamp: s.date,
          performedById: s.cashierId,
          performedByName: s.cashierName,
        });
      }
    }
  }

  for (const op of expiryOperations) {
    movements.push({
      id: `mov-init-exp-${op.id}`,
      type: op.type === 'return' ? 'supplier_return' : 'disposal',
      medicineId: op.medicineId,
      medicineName: op.medicineName,
      barcode: op.barcode,
      batchId: op.batchId,
      batchNumber: op.batchNumber,
      quantityDelta: -op.quantity,
      unitCost: op.unitCost,
      referenceNo: op.referenceNo,
      reason: op.reason,
      timestamp: op.createdAt,
      performedById: op.performedById,
      performedByName: op.performedByName,
    });
  }

  for (const ret of customerReturns) {
    movements.push({
      id: `mov-init-ret-${ret.id}`,
      type: 'customer_return',
      medicineId: ret.medicineId,
      medicineName: ret.medicineName,
      barcode: ret.barcode,
      batchId: ret.batchId,
      batchNumber: ret.batchNumber,
      quantityDelta: ret.quantity,
      unitCost: ret.unitCost,
      unitPrice: ret.unitPrice,
      referenceNo: ret.referenceNo,
      reason: ret.reason,
      timestamp: ret.createdAt,
      performedById: ret.performedById,
      performedByName: ret.performedByName,
    });
  }

  return movements.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
}

export interface CustomerReturnInput {
  saleId: string;
  medicineId: string;
  batchId: string;
  quantity: number;
  reason: string;
  returnDate: string; // YYYY-MM-DD
  requestKey?: string;
}

export type CustomerReturnErrorCode =
  | 'sale_not_found'
  | 'batch_not_found'
  | 'batch_expired'
  | 'invalid_qty'
  | 'exceeds_returnable'
  | 'reason_required'
  | 'date_required'
  | 'duplicate_operation';

export function getReturnableQtyForSaleBatch(params: {
  sale: Sale;
  medicineId: string;
  batchId: string;
  customerReturns: CustomerReturn[];
}): {
  soldQty: number;
  alreadyReturnedQty: number;
  remainingReturnable: number;
  unitCost: number;
  effectiveUnitPrice: number;
} {
  const { sale, medicineId, batchId, customerReturns } = params;
  const discFactor = 1 - (sale.discountPercent || 0) / 100;
  let soldQty = 0;
  let totalCost = 0;
  let totalNetRev = 0;

  for (const item of sale.items) {
    if (item.medicineId !== medicineId) continue;
    const allocs = item.allocations ?? [];
    for (const alloc of allocs) {
      if (alloc.batchId === batchId) {
        soldQty += alloc.quantity;
        totalCost += alloc.quantity * alloc.unitCost;
        totalNetRev += alloc.subtotal * discFactor;
      }
    }
  }

  const alreadyReturnedQty = customerReturns
    .filter(
      (r) =>
        r.saleId === sale.id && r.medicineId === medicineId && r.batchId === batchId
    )
    .reduce((sum, r) => sum + r.quantity, 0);

  return {
    soldQty,
    alreadyReturnedQty,
    remainingReturnable: Math.max(0, soldQty - alreadyReturnedQty),
    unitCost: soldQty > 0 ? Number((totalCost / soldQty).toFixed(2)) : 0,
    effectiveUnitPrice: soldQty > 0 ? Number((totalNetRev / soldQty).toFixed(2)) : 0,
  };
}

export function processCustomerReturn(params: {
  input: CustomerReturnInput;
  sales: Sale[];
  batches: StockBatch[];
  medicines: Medicine[];
  customerReturns: CustomerReturn[];
  performedBy: User | null;
  usedRequestKeys?: Set<string>;
}):
  | {
      ok: true;
      updatedBatches: StockBatch[];
      customerReturn: CustomerReturn;
      movement: StockMovement;
      reactivatedBatch: boolean;
    }
  | { ok: false; errorCode: CustomerReturnErrorCode } {
  const {
    input,
    sales,
    batches,
    medicines,
    customerReturns,
    performedBy,
    usedRequestKeys,
  } = params;

  if (input.requestKey && usedRequestKeys?.has(input.requestKey)) {
    return { ok: false, errorCode: 'duplicate_operation' };
  }

  const sale = sales.find((s) => s.id === input.saleId);
  if (!sale) {
    return { ok: false, errorCode: 'sale_not_found' };
  }

  const targetBatch = batches.find((b) => b.id === input.batchId);
  if (!targetBatch) {
    return { ok: false, errorCode: 'batch_not_found' };
  }

  if (daysUntilExpiry(targetBatch.expiryDate) <= 0) {
    return { ok: false, errorCode: 'batch_expired' };
  }

  if (!Number.isInteger(input.quantity) || input.quantity < 1) {
    return { ok: false, errorCode: 'invalid_qty' };
  }

  const { remainingReturnable, unitCost, effectiveUnitPrice } =
    getReturnableQtyForSaleBatch({
      sale,
      medicineId: input.medicineId,
      batchId: input.batchId,
      customerReturns,
    });

  if (input.quantity > remainingReturnable) {
    return { ok: false, errorCode: 'exceeds_returnable' };
  }

  const trimmedReason = input.reason.trim();
  if (!trimmedReason) {
    return { ok: false, errorCode: 'reason_required' };
  }

  if (!input.returnDate || !/^\d{4}-\d{2}-\d{2}$/.test(input.returnDate)) {
    return { ok: false, errorCode: 'date_required' };
  }

  const med = medicines.find((m) => m.id === input.medicineId);
  const nowIso = new Date().toISOString();
  const refundAmount = Number((input.quantity * effectiveUnitPrice).toFixed(2));
  const cogsReversed = Number((input.quantity * unitCost).toFixed(2));
  const profitReversed = Number((refundAmount - cogsReversed).toFixed(2));
  const seq = String(customerReturns.length + 1).padStart(4, '0');
  const referenceNo = `CRT-${new Date().getFullYear()}-${seq}`;

  const customerReturn: CustomerReturn = {
    id: `cret-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    referenceNo,
    saleId: sale.id,
    receiptNo: sale.receiptNo,
    medicineId: input.medicineId,
    medicineName: med?.name ?? targetBatch.batchNumber,
    barcode: med?.barcode ?? '—',
    batchId: targetBatch.id,
    batchNumber: targetBatch.batchNumber,
    quantity: input.quantity,
    unitCost,
    unitPrice: effectiveUnitPrice,
    refundAmount,
    cogsReversed,
    profitReversed,
    reason: trimmedReason,
    returnDate: input.returnDate,
    createdAt: nowIso,
    performedById: performedBy?.id ?? 'usr-1',
    performedByName: performedBy?.fullName ?? 'Ecz. Zeynep Kaya',
  };

  const wasDepleted = targetBatch.quantity <= 0;
  const newQty = targetBatch.quantity + input.quantity;

  const updatedBatches = batches.map((b) =>
    b.id === targetBatch.id
      ? {
          ...b,
          quantity: newQty,
          archivedAt: undefined, // Automatically reactivate depleted batch
        }
      : b
  );

  const movement: StockMovement = {
    id: `mov-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type: 'customer_return',
    medicineId: input.medicineId,
    medicineName: customerReturn.medicineName,
    barcode: customerReturn.barcode,
    batchId: targetBatch.id,
    batchNumber: targetBatch.batchNumber,
    quantityDelta: input.quantity,
    resultingQuantity: newQty,
    unitCost,
    unitPrice: effectiveUnitPrice,
    referenceNo,
    reason: trimmedReason,
    timestamp: nowIso,
    performedById: customerReturn.performedById,
    performedByName: customerReturn.performedByName,
  };

  if (input.requestKey && usedRequestKeys) {
    usedRequestKeys.add(input.requestKey);
  }

  return {
    ok: true,
    updatedBatches,
    customerReturn,
    movement,
    reactivatedBatch: wasDepleted && newQty > 0,
  };
}

export type BatchLifecycleBadge =
  | 'active'
  | 'archived'
  | 'expired_active'
  | 'expired_settled'
  | 'legacy_sales';

export interface BatchPerformanceRow {
  batchId: string;
  batchNumber: string;
  expiryDate: string;
  entryDate: string;
  lifecycleStatus: BatchLifecycleBadge;
  unitCost: number;
  salePrice: number;
  purchasedQty: number;
  grossSoldQty: number;
  customerReturnedQty: number;
  netSoldQty: number;
  supplierReturnedQty: number;
  disposedQty: number;
  currentQty: number;
  revenue: number;
  cogs: number;
  grossProfit: number;
  expiredLoss: number;
  supplierRefunds: number;
}

export interface MedicinePerformanceRow {
  medicine: Medicine;
  availability: MedicineAvailabilityInfo;
  totalPurchasedQty: number;
  grossSoldQty: number;
  customerReturnedQty: number;
  totalSoldQty: number; // Net sold qty (gross sold - customer returns)
  currentSellableStock: number;
  totalRevenue: number;
  cogs: number;
  grossProfit: number;
  expiredLosses: number;
  supplierRefunds: number;
  netContribution: number; // grossProfit - expiredLosses
  batches: BatchPerformanceRow[];
}

export function computeMedicinePerformanceReports(params: {
  medicines: Medicine[];
  batches: StockBatch[];
  sales: Sale[];
  customerReturns: CustomerReturn[];
  expiryOperations: ExpiryOperation[];
  startYMD?: string;
  endYMD?: string;
}): {
  rows: MedicinePerformanceRow[];
  bestSelling: MedicinePerformanceRow[];
  mostProfitable: MedicinePerformanceRow[];
  totals: {
    purchasedQty: number;
    soldQty: number;
    returnedByCustomersQty: number;
    sellableStock: number;
    revenue: number;
    cogs: number;
    grossProfit: number;
    expiredLosses: number;
    supplierRefunds: number;
    netProfit: number;
  };
} {
  const {
    medicines,
    batches,
    sales,
    customerReturns,
    expiryOperations,
    startYMD,
    endYMD,
  } = params;

  const filteredSales = sales.filter((s) =>
    isYmdInRange(toLocalYMD(s.date), startYMD, endYMD)
  );
  const filteredReturns = customerReturns.filter((r) =>
    isYmdInRange(r.returnDate, startYMD, endYMD)
  );
  const filteredExpiryOps = expiryOperations.filter((op) =>
    isYmdInRange(op.operationDate, startYMD, endYMD)
  );

  const rows: MedicinePerformanceRow[] = medicines.map((med) => {
    const availability = getMedicineAvailability(med, batches);
    const medBatches = batches.filter((b) => b.medicineId === med.id);

    const batchPerfMap = new Map<string, BatchPerformanceRow>();
    for (const b of medBatches) {
      const isExp = daysUntilExpiry(b.expiryDate) <= 0;
      let lifecycleStatus: BatchLifecycleBadge = 'active';
      if (isExp) {
        lifecycleStatus = b.quantity > 0 ? 'expired_active' : 'expired_settled';
      } else if (b.quantity <= 0) {
        lifecycleStatus = 'archived';
      }
      const inRangeIntake = isYmdInRange(b.entryDate, startYMD, endYMD);

      batchPerfMap.set(b.id, {
        batchId: b.id,
        batchNumber: b.batchNumber,
        expiryDate: b.expiryDate,
        entryDate: b.entryDate,
        lifecycleStatus,
        unitCost: b.unitCost,
        salePrice: b.salePrice ?? med.salePrice,
        purchasedQty: inRangeIntake ? b.initialQuantity : 0,
        grossSoldQty: 0,
        customerReturnedQty: 0,
        netSoldQty: 0,
        supplierReturnedQty: 0,
        disposedQty: 0,
        currentQty: b.quantity,
        revenue: 0,
        cogs: 0,
        grossProfit: 0,
        expiredLoss: 0,
        supplierRefunds: 0,
      });
    }

    const ensureFallbackRow = (batchId: string, unitCost: number, unitPrice: number) => {
      let existing = batchPerfMap.get(batchId);
      if (!existing) {
        existing = {
          batchId,
          batchNumber: '—',
          expiryDate: '—',
          entryDate: '—',
          lifecycleStatus: 'legacy_sales',
          unitCost,
          salePrice: unitPrice,
          purchasedQty: 0,
          grossSoldQty: 0,
          customerReturnedQty: 0,
          netSoldQty: 0,
          supplierReturnedQty: 0,
          disposedQty: 0,
          currentQty: 0,
          revenue: 0,
          cogs: 0,
          grossProfit: 0,
          expiredLoss: 0,
          supplierRefunds: 0,
        };
        batchPerfMap.set(batchId, existing);
      }
      return existing;
    };

    // Accumulate historical sales from actual batch allocations (never initial - remaining!)
    for (const sale of filteredSales) {
      const discFactor = 1 - (sale.discountPercent || 0) / 100;
      for (const item of sale.items) {
        if (item.medicineId !== med.id) continue;
        const allocs = item.allocations ?? [];
        if (allocs.length > 0) {
          for (const alloc of allocs) {
            const row = ensureFallbackRow(alloc.batchId, alloc.unitCost, alloc.unitPrice);
            const netRev = alloc.subtotal * discFactor;
            const cost = alloc.quantity * alloc.unitCost;
            row.grossSoldQty += alloc.quantity;
            row.netSoldQty += alloc.quantity;
            row.revenue += netRev;
            row.cogs += cost;
          }
        } else {
          const fallbackId = `legacy-${med.id}`;
          const row = ensureFallbackRow(fallbackId, item.unitCost, item.unitPrice);
          const netRev = item.subtotal * discFactor;
          const cost = item.quantity * item.unitCost;
          row.grossSoldQty += item.quantity;
          row.netSoldQty += item.quantity;
          row.revenue += netRev;
          row.cogs += cost;
        }
      }
    }

    // Deduct customer returns separately (preserving original sales receipts)
    for (const ret of filteredReturns) {
      if (ret.medicineId !== med.id) continue;
      const row = ensureFallbackRow(ret.batchId, ret.unitCost, ret.unitPrice);
      row.customerReturnedQty += ret.quantity;
      row.netSoldQty = Math.max(0, row.netSoldQty - ret.quantity);
      row.revenue -= ret.refundAmount;
      row.cogs -= ret.cogsReversed;
    }

    // Accumulate supplier returns and disposals separately
    for (const op of filteredExpiryOps) {
      if (op.medicineId !== med.id) continue;
      const row = ensureFallbackRow(op.batchId, op.unitCost, med.salePrice);
      if (op.type === 'return') {
        row.supplierReturnedQty += op.quantity;
      } else {
        row.disposedQty += op.quantity;
      }
      row.expiredLoss += op.netLoss;
      row.supplierRefunds += op.refundAmount;
    }

    const batchRows = Array.from(batchPerfMap.values()).map((r) => {
      const revenue = Number(r.revenue.toFixed(2));
      const cogs = Number(r.cogs.toFixed(2));
      return {
        ...r,
        revenue,
        cogs,
        grossProfit: Number((revenue - cogs).toFixed(2)),
        expiredLoss: Number(r.expiredLoss.toFixed(2)),
        supplierRefunds: Number(r.supplierRefunds.toFixed(2)),
      };
    });

    const totalPurchasedQty = batchRows.reduce((s, r) => s + r.purchasedQty, 0);
    const grossSoldQty = batchRows.reduce((s, r) => s + r.grossSoldQty, 0);
    const customerReturnedQty = batchRows.reduce((s, r) => s + r.customerReturnedQty, 0);
    const totalSoldQty = batchRows.reduce((s, r) => s + r.netSoldQty, 0);
    const totalRevenue = Number(batchRows.reduce((s, r) => s + r.revenue, 0).toFixed(2));
    const cogs = Number(batchRows.reduce((s, r) => s + r.cogs, 0).toFixed(2));
    const grossProfit = Number((totalRevenue - cogs).toFixed(2));
    const expiredLosses = Number(
      batchRows.reduce((s, r) => s + r.expiredLoss, 0).toFixed(2)
    );
    const supplierRefunds = Number(
      batchRows.reduce((s, r) => s + r.supplierRefunds, 0).toFixed(2)
    );
    const netContribution = Number((grossProfit - expiredLosses).toFixed(2));

    return {
      medicine: med,
      availability,
      totalPurchasedQty,
      grossSoldQty,
      customerReturnedQty,
      totalSoldQty,
      currentSellableStock: availability.validStock,
      totalRevenue,
      cogs,
      grossProfit,
      expiredLosses,
      supplierRefunds,
      netContribution,
      batches: batchRows,
    };
  });

  const bestSelling = [...rows]
    .filter((r) => r.totalSoldQty > 0)
    .sort((a, b) => b.totalSoldQty - a.totalSoldQty || b.totalRevenue - a.totalRevenue);

  const mostProfitable = [...rows]
    .filter((r) => r.grossProfit !== 0 || r.totalRevenue > 0)
    .sort((a, b) => b.grossProfit - a.grossProfit || b.totalRevenue - a.totalRevenue);

  const totals = {
    purchasedQty: rows.reduce((s, r) => s + r.totalPurchasedQty, 0),
    soldQty: rows.reduce((s, r) => s + r.totalSoldQty, 0),
    returnedByCustomersQty: rows.reduce((s, r) => s + r.customerReturnedQty, 0),
    sellableStock: rows.reduce((s, r) => s + r.currentSellableStock, 0),
    revenue: Number(rows.reduce((s, r) => s + r.totalRevenue, 0).toFixed(2)),
    cogs: Number(rows.reduce((s, r) => s + r.cogs, 0).toFixed(2)),
    grossProfit: Number(rows.reduce((s, r) => s + r.grossProfit, 0).toFixed(2)),
    expiredLosses: Number(rows.reduce((s, r) => s + r.expiredLosses, 0).toFixed(2)),
    supplierRefunds: Number(rows.reduce((s, r) => s + r.supplierRefunds, 0).toFixed(2)),
    netProfit: Number(
      (
        rows.reduce((s, r) => s + r.grossProfit, 0) -
        rows.reduce((s, r) => s + r.expiredLosses, 0)
      ).toFixed(2)
    ),
  };

  return { rows, bestSelling, mostProfitable, totals };
}
