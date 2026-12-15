import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  INITIAL_BATCHES,
  INITIAL_EXPIRY_OPERATIONS,
  INITIAL_MEDICINES,
  INITIAL_SALES,
  INITIAL_SUPPLIERS,
  INITIAL_USERS,
} from '../data/seedData';
import { Translations, translations } from '../i18n';
import {
  BatchAllocation,
  CartItem,
  CustomerReturn,
  ExpiryOperation,
  Language,
  Medicine,
  PageId,
  PaymentMethod,
  Sale,
  SaleItem,
  StockBatch,
  StockMovement,
  Supplier,
  ToastMessage,
  User,
} from '../types';
import {
  allocateBatchesFefoFifo,
  compareBatchesFifoDesc,
  daysUntilExpiry,
  recoverBatchCreationSequence,
  resolveBatchSalePrice,
  todayYMD,
} from '../utils/batchAllocation';
import {
  computeExpiryFinancialSummary,
  ExpiryFinancialSummary,
  ExpiryOperationInput,
  ExpiryValidationErrorCode,
  processExpiryOperation,
} from '../utils/expiryAccounting';
import {
  bootstrapStockMovements,
  CustomerReturnErrorCode,
  CustomerReturnInput,
  getMedicineAvailability,
  MedicineAvailabilityInfo,
  processCustomerReturn,
} from '../utils/reportingAnalytics';

export { daysUntilExpiry, todayYMD } from '../utils/batchAllocation';

const STORAGE_KEYS = {
  lang: 'akilli_eczane_v1_lang',
  userId: 'akilli_eczane_v1_userId',
  users: 'akilli_eczane_v1_users',
  medicines: 'akilli_eczane_v1_medicines',
  batches: 'akilli_eczane_v1_batches',
  batchSeqCounter: 'akilli_eczane_v1_batchSeqCounter',
  expiryOperations: 'akilli_eczane_v1_expiryOperations',
  customerReturns: 'akilli_eczane_v1_customerReturns',
  stockMovements: 'akilli_eczane_v1_stockMovements',
  suppliers: 'akilli_eczane_v1_suppliers',
  sales: 'akilli_eczane_v1_sales',
  cart: 'akilli_eczane_v1_cart',
  batchPricingMode: 'akilli_eczane_v1_batchPricingMode',
  lowBatchThreshold: 'akilli_eczane_v1_lowBatchThreshold',
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function hydrateSeedSalesAllocations(storedSales: Sale[]): Sale[] {
  const initialById = new Map(INITIAL_SALES.map((s) => [s.id, s]));
  return storedSales.map((sale) => {
    const seed = initialById.get(sale.id);
    if (!seed) return sale;
    const needsAlloc = sale.items.some((it) => !it.allocations || it.allocations.length === 0);
    if (!needsAlloc) return sale;
    return {
      ...sale,
      items: sale.items.map((item, idx) => {
        if (item.allocations && item.allocations.length > 0) return item;
        const seedItem = seed.items[idx];
        if (
          seedItem &&
          seedItem.medicineId === item.medicineId &&
          seedItem.quantity === item.quantity &&
          seedItem.subtotal === item.subtotal &&
          seedItem.allocations
        ) {
          return { ...item, allocations: seedItem.allocations };
        }
        return item;
      }),
    };
  });
}

export type BatchStatusKind = 'expired' | 'outOfStock' | 'lowOrExpiring' | 'healthy';

export function getBatchStatus(
  batch: StockBatch,
  lowBatchThreshold: number
): {
  status: BatchStatusKind;
  days: number;
  isExpired: boolean;
  isOutOfStock: boolean;
  isLowStock: boolean;
  isExpiringSoon: boolean;
} {
  const days = daysUntilExpiry(batch.expiryDate);
  const isExpired = days <= 0;
  const isOutOfStock = !isExpired && batch.quantity <= 0;
  const isLowStock = !isExpired && batch.quantity > 0 && batch.quantity <= lowBatchThreshold;
  const isExpiringSoon = !isExpired && batch.quantity > 0 && days <= 90;

  let status: BatchStatusKind = 'healthy';
  if (isExpired) {
    status = 'expired';
  } else if (isOutOfStock) {
    status = 'outOfStock';
  } else if (isLowStock || isExpiringSoon) {
    status = 'lowOrExpiring';
  }

  return { status, days, isExpired, isOutOfStock, isLowStock, isExpiringSoon };
}

interface PharmacyContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: Translations;
  isRtl: boolean;

  currentUser: User | null;
  login: (username: string, password: string) => { ok: boolean; error?: string };
  logout: () => void;

  activePage: PageId;
  setActivePage: (page: PageId) => void;
  preselectedStockMedicineId: string | null;
  setPreselectedStockMedicineId: (id: string | null) => void;
  historyMedicineId: string | null;
  setHistoryMedicineId: (id: string | null) => void;

  users: User[];
  medicines: Medicine[];
  batches: StockBatch[];
  expiryOperations: ExpiryOperation[];
  expirySummary: ExpiryFinancialSummary;
  customerReturns: CustomerReturn[];
  stockMovements: StockMovement[];
  suppliers: Supplier[];
  sales: Sale[];
  cart: CartItem[];

  getValidStock: (medicineId: string) => number;
  getExpiredStock: (medicineId: string) => number;
  getMedicineAvailabilityInfo: (medicineId: string) => MedicineAvailabilityInfo;
  alertsCount: number;

  batchPricingMode: boolean;
  setBatchPricingMode: (enabled: boolean) => void;
  lowBatchThreshold: number;
  setLowBatchThreshold: (threshold: number) => void;
  getBatchSalePrice: (batch: StockBatch, med?: Medicine) => number;
  getLatestBatchForMedicine: (medicineId: string) => StockBatch | null;
  previewFefoAllocations: (medicineId: string, quantity: number) => BatchAllocation[];

  // Expired Medicine Management (Pharmacist-only)
  recordExpiryOperation: (
    input: ExpiryOperationInput
  ) => { ok: boolean; operation?: ExpiryOperation; error?: string };

  // Customer Returns (reactivating depleted batches if valid)
  recordCustomerReturn: (
    input: CustomerReturnInput
  ) => {
    ok: boolean;
    customerReturn?: CustomerReturn;
    reactivatedBatch?: boolean;
    error?: string;
  };

  // Medicine CRUD
  saveMedicine: (
    med: Omit<Medicine, 'id'> & { id?: string },
    initialBatch?: { batchNumber: string; expiryDate: string; quantity: number; supplierId: string }
  ) => { ok: boolean; medicine?: Medicine; error?: string };
  deleteMedicine: (id: string) => void;

  // Stock CRUD
  addStockBatch: (
    batch: Omit<StockBatch, 'id' | 'initialQuantity' | 'entryDate'>
  ) => { ok: boolean; batch?: StockBatch; error?: string };
  updateStockBatch: (
    id: string,
    updates: {
      batchNumber: string;
      expiryDate: string;
      quantity: number;
      unitCost: number;
      salePrice: number;
      supplierId: string;
    }
  ) => { ok: boolean; error?: string };
  deleteStockBatch: (id: string) => void;

  // Cart & POS
  addToCart: (
    medicineId: string,
    qty?: number,
    meta?: { substitutedFrom?: string; pharmacistConfirmed?: boolean }
  ) => boolean;
  updateCartQty: (medicineId: string, qty: number) => void;
  removeFromCart: (medicineId: string) => void;
  clearCart: () => void;
  completeSale: (params: {
    customerName: string;
    prescriptionNo?: string;
    discountPercent: number;
    paymentMethod: PaymentMethod;
  }) => Sale | null;

  // Suppliers CRUD
  saveSupplier: (sup: Omit<Supplier, 'id'> & { id?: string }) => void;
  deleteSupplier: (id: string) => void;
  markSupplierOrderToday: (id: string) => void;

  // Users CRUD
  saveUser: (usr: Omit<User, 'id' | 'lastLogin'> & { id?: string }) => { ok: boolean; error?: string };
  deleteUser: (id: string) => boolean;

  // Reset & Toasts
  resetDemoData: () => void;
  toasts: ToastMessage[];
  pushToast: (type: ToastMessage['type'], text: string) => void;
  dismissToast: (id: string) => void;
}

const PharmacyContext = createContext<PharmacyContextValue | null>(null);

export const PharmacyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() =>
    loadFromStorage<Language>(STORAGE_KEYS.lang, 'tr')
  );
  const [currentUserId, setCurrentUserId] = useState<string | null>(() =>
    loadFromStorage<string | null>(STORAGE_KEYS.userId, null)
  );
  const [activePage, setActivePage] = useState<PageId>('dashboard');
  const [preselectedStockMedicineId, setPreselectedStockMedicineId] = useState<string | null>(null);
  const [historyMedicineId, setHistoryMedicineId] = useState<string | null>(null);

  const [users, setUsers] = useState<User[]>(() =>
    loadFromStorage<User[]>(STORAGE_KEYS.users, INITIAL_USERS)
  );
  const [medicines, setMedicines] = useState<Medicine[]>(() =>
    loadFromStorage<Medicine[]>(STORAGE_KEYS.medicines, INITIAL_MEDICINES)
  );
  const [initialBatchRecovery] = useState(() => {
    const rawBatches = loadFromStorage<StockBatch[]>(STORAGE_KEYS.batches, INITIAL_BATCHES).map(
      (b) =>
        b.quantity <= 0 && !b.archivedAt
          ? { ...b, archivedAt: `${b.entryDate}T12:00:00.000Z` }
          : b
    );
    const storedSeq = loadFromStorage<number | undefined>(
      STORAGE_KEYS.batchSeqCounter,
      undefined
    );
    return recoverBatchCreationSequence(rawBatches, storedSeq);
  });
  const [batches, setBatches] = useState<StockBatch[]>(initialBatchRecovery.batches);
  const batchesRef = useRef<StockBatch[]>(batches);
  const [batchSeqCounter, setBatchSeqCounter] = useState<number>(initialBatchRecovery.nextSeq);
  const batchSeqRef = useRef<number>(initialBatchRecovery.nextSeq);

  const [expiryOperations, setExpiryOperations] = useState<ExpiryOperation[]>(() =>
    loadFromStorage<ExpiryOperation[]>(STORAGE_KEYS.expiryOperations, INITIAL_EXPIRY_OPERATIONS)
  );
  const expiryOpsRef = useRef<ExpiryOperation[]>(expiryOperations);
  const usedExpiryRequestKeysRef = useRef<Set<string>>(new Set());

  const [customerReturns, setCustomerReturns] = useState<CustomerReturn[]>(() =>
    loadFromStorage<CustomerReturn[]>(STORAGE_KEYS.customerReturns, [])
  );
  const customerReturnsRef = useRef<CustomerReturn[]>(customerReturns);
  const usedReturnRequestKeysRef = useRef<Set<string>>(new Set());

  const [suppliers, setSuppliers] = useState<Supplier[]>(() =>
    loadFromStorage<Supplier[]>(STORAGE_KEYS.suppliers, INITIAL_SUPPLIERS)
  );
  const [sales, setSales] = useState<Sale[]>(() =>
    hydrateSeedSalesAllocations(loadFromStorage<Sale[]>(STORAGE_KEYS.sales, INITIAL_SALES))
  );

  const [stockMovements, setStockMovements] = useState<StockMovement[]>(() => {
    const stored = loadFromStorage<StockMovement[] | null>(STORAGE_KEYS.stockMovements, null);
    if (stored && Array.isArray(stored) && stored.length > 0) return stored;
    return bootstrapStockMovements({
      batches: initialBatchRecovery.batches,
      medicines,
      sales,
      expiryOperations,
      customerReturns,
    });
  });
  const stockMovementsRef = useRef<StockMovement[]>(stockMovements);

  const allocateCreationSeq = (): number => {
    const seq = batchSeqRef.current;
    batchSeqRef.current = seq + 1;
    setBatchSeqCounter(seq + 1);
    return seq;
  };

  const [cart, setCart] = useState<CartItem[]>(() =>
    loadFromStorage<CartItem[]>(STORAGE_KEYS.cart, [])
  );
  const [batchPricingMode, setBatchPricingMode] = useState<boolean>(() =>
    loadFromStorage<boolean>(STORAGE_KEYS.batchPricingMode, true)
  );
  const [lowBatchThreshold, setLowBatchThresholdState] = useState<number>(() => {
    const stored = loadFromStorage<number>(STORAGE_KEYS.lowBatchThreshold, 5);
    return Number.isInteger(stored) && stored >= 1 ? stored : 5;
  });
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const setLowBatchThreshold = (val: number) => {
    const safe = Number.isFinite(val) ? Math.max(1, Math.floor(val)) : 5;
    setLowBatchThresholdState(safe);
  };

  const isRtl = language === 'ar';
  const t = translations[language];

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.lang, JSON.stringify(language));
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  }, [language]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.userId, JSON.stringify(currentUserId));
  }, [currentUserId]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.medicines, JSON.stringify(medicines));
  }, [medicines]);

  useEffect(() => {
    batchesRef.current = batches;
    localStorage.setItem(STORAGE_KEYS.batches, JSON.stringify(batches));
  }, [batches]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.batchSeqCounter, JSON.stringify(batchSeqCounter));
  }, [batchSeqCounter]);

  useEffect(() => {
    expiryOpsRef.current = expiryOperations;
    localStorage.setItem(STORAGE_KEYS.expiryOperations, JSON.stringify(expiryOperations));
  }, [expiryOperations]);

  useEffect(() => {
    customerReturnsRef.current = customerReturns;
    localStorage.setItem(STORAGE_KEYS.customerReturns, JSON.stringify(customerReturns));
  }, [customerReturns]);

  useEffect(() => {
    stockMovementsRef.current = stockMovements;
    localStorage.setItem(STORAGE_KEYS.stockMovements, JSON.stringify(stockMovements));
  }, [stockMovements]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.suppliers, JSON.stringify(suppliers));
  }, [suppliers]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.sales, JSON.stringify(sales));
  }, [sales]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.batchPricingMode, JSON.stringify(batchPricingMode));
  }, [batchPricingMode]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.lowBatchThreshold, JSON.stringify(lowBatchThreshold));
  }, [lowBatchThreshold]);

  const currentUser = useMemo(
    () => users.find((u) => u.id === currentUserId) ?? null,
    [users, currentUserId]
  );

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
  };

  const pushToast = (type: ToastMessage['type'], text: string) => {
    const id = `tst-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, type, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3600);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  };

  const appendMovements = (entries: StockMovement[]) => {
    if (entries.length === 0) return;
    stockMovementsRef.current = [...entries, ...stockMovementsRef.current];
    setStockMovements(stockMovementsRef.current);
  };

  const login = (username: string, password: string) => {
    const found = users.find(
      (u) => u.username.trim().toLowerCase() === username.trim().toLowerCase() && u.password === password
    );
    if (!found) {
      return { ok: false, error: t.login.invalidCredentials };
    }
    if (!found.active) {
      return { ok: false, error: t.login.inactiveAccount };
    }
    const nowIso = new Date().toISOString();
    setUsers((prev) => prev.map((u) => (u.id === found.id ? { ...u, lastLogin: nowIso } : u)));
    setCurrentUserId(found.id);
    setActivePage('dashboard');
    return { ok: true };
  };

  const logout = () => {
    setCurrentUserId(null);
  };

  const getValidStock = (medicineId: string): number => {
    return batches
      .filter((b) => b.medicineId === medicineId && b.quantity > 0 && daysUntilExpiry(b.expiryDate) > 0)
      .reduce((acc, b) => acc + b.quantity, 0);
  };

  const getExpiredStock = (medicineId: string): number => {
    return batches
      .filter((b) => b.medicineId === medicineId && b.quantity > 0 && daysUntilExpiry(b.expiryDate) <= 0)
      .reduce((acc, b) => acc + b.quantity, 0);
  };

  const getMedicineAvailabilityInfo = (medicineId: string): MedicineAvailabilityInfo => {
    const med = medicines.find((m) => m.id === medicineId);
    if (!med) {
      return {
        validStock: 0,
        expiredStock: 0,
        activeValidBatchCount: 0,
        archivedBatchCount: 0,
        status: 'out_of_stock',
      };
    }
    return getMedicineAvailability(med, batches);
  };

  const alertsCount = useMemo(() => {
    const lowStockCount = medicines.filter((m) => getValidStock(m.id) <= m.minStock).length;
    const expiryCount = batches.filter(
      (b) => b.quantity > 0 && daysUntilExpiry(b.expiryDate) <= 90
    ).length;
    return lowStockCount + expiryCount;
  }, [medicines, batches]);

  const expirySummary = useMemo(
    () => computeExpiryFinancialSummary(batches, expiryOperations),
    [batches, expiryOperations]
  );

  const mapExpiryError = (code: ExpiryValidationErrorCode): string => {
    switch (code) {
      case 'pharmacist_only':
        return t.expired.validationPharmacistOnly;
      case 'already_settled':
        return t.expired.validationAlreadySettled;
      case 'invalid_qty':
        return t.expired.validationInvalidQty;
      case 'exceeds_remaining':
        return t.expired.validationExceedsRemaining;
      case 'negative_refund':
        return t.expired.validationNegativeRefund;
      case 'refund_exceeds_cost':
        return t.expired.validationRefundExceedsCost;
      case 'reason_required':
        return t.expired.validationReasonRequired;
      case 'date_required':
        return t.expired.validationDateRequired;
      case 'duplicate_operation':
        return t.expired.validationDuplicateOp;
      default:
        return t.common.requiredField;
    }
  };

  const mapCustomerReturnError = (code: CustomerReturnErrorCode): string => {
    switch (code) {
      case 'batch_expired':
        return t.history.validationBatchExpired;
      case 'exceeds_returnable':
        return t.history.validationExceedsReturnable;
      case 'invalid_qty':
        return t.history.validationInvalidQty;
      case 'reason_required':
        return t.history.validationReasonRequired;
      case 'date_required':
        return t.history.validationDateRequired;
      case 'duplicate_operation':
        return t.history.validationDuplicate;
      default:
        return t.common.requiredField;
    }
  };

  const recordExpiryOperation: PharmacyContextValue['recordExpiryOperation'] = (input) => {
    const result = processExpiryOperation({
      input,
      batches: batchesRef.current,
      medicines,
      suppliers,
      operations: expiryOpsRef.current,
      performedBy: currentUser,
      usedRequestKeys: usedExpiryRequestKeysRef.current,
      existingOpsCount: expiryOpsRef.current.length,
    });

    if (!result.ok) {
      const msg = mapExpiryError(result.errorCode);
      pushToast('warning', msg);
      return { ok: false, error: msg };
    }

    const op = result.operation;
    const updatedTarget = result.updatedBatches.find((b) => b.id === op.batchId);

    batchesRef.current = result.updatedBatches;
    expiryOpsRef.current = [op, ...expiryOpsRef.current];
    setBatches(result.updatedBatches);
    setExpiryOperations(expiryOpsRef.current);

    appendMovements([
      {
        id: `mov-exp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type: op.type === 'return' ? 'supplier_return' : 'disposal',
        medicineId: op.medicineId,
        medicineName: op.medicineName,
        barcode: op.barcode,
        batchId: op.batchId,
        batchNumber: op.batchNumber,
        quantityDelta: -op.quantity,
        resultingQuantity: updatedTarget?.quantity,
        unitCost: op.unitCost,
        referenceNo: op.referenceNo,
        reason: op.reason,
        timestamp: op.createdAt,
        performedById: op.performedById,
        performedByName: op.performedByName,
      },
    ]);

    pushToast(
      'success',
      input.type === 'return' ? t.expired.returnSuccess : t.expired.disposalSuccess
    );
    return { ok: true, operation: op };
  };

  const recordCustomerReturn: PharmacyContextValue['recordCustomerReturn'] = (input) => {
    const result = processCustomerReturn({
      input,
      sales,
      batches: batchesRef.current,
      medicines,
      customerReturns: customerReturnsRef.current,
      performedBy: currentUser,
      usedRequestKeys: usedReturnRequestKeysRef.current,
    });

    if (!result.ok) {
      const msg = mapCustomerReturnError(result.errorCode);
      pushToast('warning', msg);
      return { ok: false, error: msg };
    }

    batchesRef.current = result.updatedBatches;
    customerReturnsRef.current = [result.customerReturn, ...customerReturnsRef.current];
    setBatches(result.updatedBatches);
    setCustomerReturns(customerReturnsRef.current);
    appendMovements([result.movement]);

    pushToast(
      'success',
      result.reactivatedBatch
        ? t.history.returnReactivatedSuccess
        : t.history.returnSuccess
    );
    return {
      ok: true,
      customerReturn: result.customerReturn,
      reactivatedBatch: result.reactivatedBatch,
    };
  };

  const getBatchSalePrice = (batch: StockBatch, med?: Medicine): number => {
    const resolvedMed = med ?? medicines.find((m) => m.id === batch.medicineId);
    return resolveBatchSalePrice(batch, resolvedMed, batchPricingMode);
  };

  const getLatestBatchForMedicine = (medicineId: string): StockBatch | null => {
    const medBatches = batches.filter((b) => b.medicineId === medicineId);
    if (medBatches.length === 0) return null;
    return [...medBatches].sort(compareBatchesFifoDesc)[0];
  };

  const previewFefoAllocations = (medicineId: string, quantity: number): BatchAllocation[] => {
    const med = medicines.find((m) => m.id === medicineId);
    return allocateBatchesFefoFifo(batches, medicineId, quantity, med, batchPricingMode)
      .allocations;
  };

  const saveMedicine: PharmacyContextValue['saveMedicine'] = (medInput, initialBatch) => {
    const cleanBarcode = medInput.barcode.trim().toLowerCase();
    const cleanName = medInput.name.trim().toLowerCase();
    const cleanDosage = medInput.dosage.trim().toLowerCase();

    if (medInput.purchasePrice < 0 || medInput.salePrice < 0) {
      return { ok: false, error: t.medicines.invalidPrice };
    }

    const dupBarcode = medicines.find(
      (m) => m.id !== medInput.id && m.barcode.trim().toLowerCase() === cleanBarcode
    );
    if (dupBarcode) {
      return { ok: false, error: t.medicines.duplicateBarcode };
    }

    const dupNameDosage = medicines.find(
      (m) =>
        m.id !== medInput.id &&
        m.name.trim().toLowerCase() === cleanName &&
        m.dosage.trim().toLowerCase() === cleanDosage
    );
    if (dupNameDosage) {
      return { ok: false, error: t.medicines.duplicateNameDosage };
    }

    let savedMed: Medicine;

    if (medInput.id) {
      savedMed = { ...medInput, id: medInput.id };
      setMedicines((prev) => prev.map((m) => (m.id === medInput.id ? savedMed : m)));
    } else {
      const newId = `med-${Date.now()}`;
      savedMed = { ...medInput, id: newId };
      setMedicines((prev) => [savedMed, ...prev]);
      if (initialBatch && initialBatch.quantity > 0) {
        const nowIso = new Date().toISOString();
        const newBatch: StockBatch = {
          id: `bat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          medicineId: newId,
          batchNumber: initialBatch.batchNumber,
          expiryDate: initialBatch.expiryDate,
          quantity: initialBatch.quantity,
          initialQuantity: initialBatch.quantity,
          unitCost: medInput.purchasePrice,
          salePrice: medInput.salePrice,
          supplierId: initialBatch.supplierId,
          entryDate: todayYMD(),
          entryTimestamp: nowIso,
          creationSeq: allocateCreationSeq(),
        };
        batchesRef.current = [newBatch, ...batchesRef.current];
        setBatches(batchesRef.current);
        appendMovements([
          {
            id: `mov-in-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            type: 'intake',
            medicineId: savedMed.id,
            medicineName: savedMed.name,
            barcode: savedMed.barcode,
            batchId: newBatch.id,
            batchNumber: newBatch.batchNumber,
            quantityDelta: newBatch.initialQuantity,
            resultingQuantity: newBatch.quantity,
            unitCost: newBatch.unitCost,
            unitPrice: newBatch.salePrice,
            referenceNo: newBatch.batchNumber,
            timestamp: nowIso,
            performedById: currentUser?.id,
            performedByName: currentUser?.fullName,
          },
        ]);
      }
    }
    pushToast('success', t.medicines.savedSuccess);
    return { ok: true, medicine: savedMed };
  };

  const deleteMedicine = (id: string) => {
    setMedicines((prev) => prev.filter((m) => m.id !== id));
    batchesRef.current = batchesRef.current.filter((b) => b.medicineId !== id);
    setBatches(batchesRef.current);
    setCart((prev) => prev.filter((c) => c.medicineId !== id));
    pushToast('info', t.medicines.deletedSuccess);
  };

  const addStockBatch: PharmacyContextValue['addStockBatch'] = (batchInput) => {
    if (!batchInput.medicineId) {
      return { ok: false, error: t.stock.validationSelectMedicine };
    }
    if (!batchInput.batchNumber.trim()) {
      return { ok: false, error: t.stock.validationBatchRequired };
    }
    if (!Number.isInteger(batchInput.quantity) || batchInput.quantity < 1) {
      return { ok: false, error: t.stock.validationInvalidQty };
    }
    if (Number.isNaN(batchInput.unitCost) || batchInput.unitCost < 0) {
      return { ok: false, error: t.stock.validationNegativePrice };
    }
    const targetMed = medicines.find((m) => m.id === batchInput.medicineId);
    const resolvedBatchSalePrice = batchInput.salePrice ?? targetMed?.salePrice ?? 0;
    if (Number.isNaN(resolvedBatchSalePrice) || resolvedBatchSalePrice <= 0) {
      return { ok: false, error: t.stock.validationInvalidSalePrice };
    }
    if (daysUntilExpiry(batchInput.expiryDate) <= 0) {
      return { ok: false, error: t.stock.validationExpiredDate };
    }

    const nowIso = new Date().toISOString();
    const newBatch: StockBatch = {
      id: `bat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      medicineId: batchInput.medicineId,
      batchNumber: batchInput.batchNumber.trim(),
      expiryDate: batchInput.expiryDate,
      quantity: batchInput.quantity,
      initialQuantity: batchInput.quantity,
      unitCost: Number(batchInput.unitCost.toFixed(2)),
      salePrice: Number(resolvedBatchSalePrice.toFixed(2)),
      supplierId: batchInput.supplierId,
      entryDate: todayYMD(),
      entryTimestamp: nowIso,
      creationSeq: allocateCreationSeq(),
    };
    batchesRef.current = [newBatch, ...batchesRef.current];
    setBatches(batchesRef.current);

    appendMovements([
      {
        id: `mov-in-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type: 'intake',
        medicineId: newBatch.medicineId,
        medicineName: targetMed?.name ?? newBatch.batchNumber,
        barcode: targetMed?.barcode ?? '—',
        batchId: newBatch.id,
        batchNumber: newBatch.batchNumber,
        quantityDelta: newBatch.initialQuantity,
        resultingQuantity: newBatch.quantity,
        unitCost: newBatch.unitCost,
        unitPrice: newBatch.salePrice,
        referenceNo: newBatch.batchNumber,
        timestamp: nowIso,
        performedById: currentUser?.id,
        performedByName: currentUser?.fullName,
      },
    ]);

    pushToast('success', t.stock.entrySuccess);
    return { ok: true, batch: newBatch };
  };

  const updateStockBatch: PharmacyContextValue['updateStockBatch'] = (id, updates) => {
    if (!updates.batchNumber.trim()) {
      return { ok: false, error: t.stock.validationBatchRequired };
    }
    if (!Number.isInteger(updates.quantity) || updates.quantity < 0) {
      return { ok: false, error: t.stock.validationInvalidRemainingQty };
    }
    if (Number.isNaN(updates.unitCost) || updates.unitCost < 0) {
      return { ok: false, error: t.stock.validationNegativePrice };
    }
    if (Number.isNaN(updates.salePrice) || updates.salePrice <= 0) {
      return { ok: false, error: t.stock.validationInvalidSalePrice };
    }
    if (!updates.expiryDate) {
      return { ok: false, error: t.common.requiredField };
    }

    const existing = batchesRef.current.find((b) => b.id === id);
    const nowIso = new Date().toISOString();
    const qtyDelta = existing ? updates.quantity - existing.quantity : 0;

    batchesRef.current = batchesRef.current.map((b) =>
      b.id === id
        ? {
            ...b,
            batchNumber: updates.batchNumber.trim(),
            expiryDate: updates.expiryDate,
            quantity: updates.quantity,
            initialQuantity: Math.max(b.initialQuantity, updates.quantity),
            unitCost: Number(updates.unitCost.toFixed(2)),
            salePrice: Number(updates.salePrice.toFixed(2)),
            supplierId: updates.supplierId,
            archivedAt: updates.quantity <= 0 ? (b.archivedAt ?? nowIso) : undefined,
          }
        : b
    );
    setBatches(batchesRef.current);

    if (existing && qtyDelta !== 0) {
      const med = medicines.find((m) => m.id === existing.medicineId);
      appendMovements([
        {
          id: `mov-adj-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          type: 'adjustment',
          medicineId: existing.medicineId,
          medicineName: med?.name ?? existing.batchNumber,
          barcode: med?.barcode ?? '—',
          batchId: existing.id,
          batchNumber: updates.batchNumber.trim(),
          quantityDelta: qtyDelta,
          resultingQuantity: updates.quantity,
          unitCost: Number(updates.unitCost.toFixed(2)),
          unitPrice: Number(updates.salePrice.toFixed(2)),
          referenceNo: updates.batchNumber.trim(),
          timestamp: nowIso,
          performedById: currentUser?.id,
          performedByName: currentUser?.fullName,
        },
      ]);
    }

    pushToast('success', t.stock.batchUpdated);
    return { ok: true };
  };

  const deleteStockBatch = (id: string) => {
    const target = batchesRef.current.find((b) => b.id === id);
    if (!target) return;
    const hasExpiryHistory = expiryOperations.some((op) => op.batchId === id);
    const hasCustomerReturns = customerReturns.some((cr) => cr.batchId === id);
    const hasSalesHistory = sales.some((s) =>
      s.items.some((it) => it.allocations?.some((a) => a.batchId === id))
    );
    const isExpired = daysUntilExpiry(target.expiryDate) <= 0;
    const isDepleted = target.quantity <= 0;

    if (
      isExpired ||
      isDepleted ||
      hasExpiryHistory ||
      hasCustomerReturns ||
      hasSalesHistory
    ) {
      pushToast('warning', t.stock.historicalBatchLocked);
      return;
    }
    batchesRef.current = batchesRef.current.filter((b) => b.id !== id);
    setBatches(batchesRef.current);
    pushToast('info', t.stock.batchRemoved);
  };

  const addToCart: PharmacyContextValue['addToCart'] = (medicineId, qty = 1, meta) => {
    const available = getValidStock(medicineId);
    const existing = cart.find((c) => c.medicineId === medicineId);
    const currentQty = existing ? existing.quantity : 0;
    if (available <= 0) {
      const expired = getExpiredStock(medicineId);
      pushToast('warning', expired > 0 ? t.pos.expiredOnlyWarning : t.pos.insufficientStock);
      return false;
    }
    if (currentQty + qty > available) {
      pushToast('warning', t.pos.insufficientStock);
      return false;
    }
    setCart((prev) => {
      if (existing) {
        return prev.map((c) =>
          c.medicineId === medicineId
            ? {
                ...c,
                quantity: c.quantity + qty,
                substitutedFrom: meta?.substitutedFrom ?? c.substitutedFrom,
                pharmacistConfirmed: meta?.pharmacistConfirmed ?? c.pharmacistConfirmed,
              }
            : c
        );
      }
      return [
        ...prev,
        {
          medicineId,
          quantity: qty,
          substitutedFrom: meta?.substitutedFrom,
          pharmacistConfirmed: meta?.pharmacistConfirmed,
        },
      ];
    });
    return true;
  };

  const updateCartQty = (medicineId: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(medicineId);
      return;
    }
    const available = getValidStock(medicineId);
    if (qty > available) {
      pushToast('warning', t.pos.insufficientStock);
      return;
    }
    setCart((prev) => prev.map((c) => (c.medicineId === medicineId ? { ...c, quantity: qty } : c)));
  };

  const removeFromCart = (medicineId: string) => {
    setCart((prev) => prev.filter((c) => c.medicineId !== medicineId));
  };

  const clearCart = () => {
    setCart([]);
  };

  const completeSale: PharmacyContextValue['completeSale'] = ({
    customerName,
    prescriptionNo,
    discountPercent,
    paymentMethod,
  }) => {
    if (cart.length === 0) return null;

    // Validate stock before mutating
    for (const item of cart) {
      if (getValidStock(item.medicineId) < item.quantity) {
        pushToast('error', t.pos.insufficientStock);
        return null;
      }
    }

    const nowIso = new Date().toISOString();
    const receiptNo = `ECZ-${new Date().getFullYear()}-${String(1044 + sales.length).padStart(4, '0')}`;
    const safeDiscount = Math.max(0, Math.min(50, discountPercent));
    const discFactor = 1 - safeDiscount / 100;

    // Clone batches and deduct FEFO -> FIFO -> creationSeq (excluding expired batches)
    const updatedBatches = batchesRef.current.map((b) => ({ ...b }));
    const saleItems: SaleItem[] = [];
    const saleMovements: StockMovement[] = [];
    let subtotal = 0;
    let totalCost = 0;
    let newlyArchivedCount = 0;

    for (const cartItem of cart) {
      const med = medicines.find((m) => m.id === cartItem.medicineId);
      if (!med) continue;

      const {
        allocations,
        totalCost: itemCostAccum,
        subtotal: lineSubtotal,
        remainingUnfulfilled,
      } = allocateBatchesFefoFifo(
        updatedBatches,
        med.id,
        cartItem.quantity,
        med,
        batchPricingMode
      );

      if (remainingUnfulfilled > 0) {
        pushToast('error', t.pos.insufficientStock);
        return null;
      }

      for (const alloc of allocations) {
        const target = updatedBatches.find((b) => b.id === alloc.batchId);
        if (target) {
          target.quantity -= alloc.quantity;
          if (target.quantity <= 0) {
            target.quantity = 0;
            target.archivedAt = nowIso;
            newlyArchivedCount += 1;
          }
        }
        saleMovements.push({
          id: `mov-sal-${Date.now()}-${alloc.batchId}-${Math.random().toString(36).slice(2, 6)}`,
          type: 'sale',
          medicineId: med.id,
          medicineName: med.name,
          barcode: med.barcode,
          batchId: alloc.batchId,
          batchNumber: alloc.batchNumber,
          quantityDelta: -alloc.quantity,
          resultingQuantity: target?.quantity,
          unitCost: alloc.unitCost,
          unitPrice: Number((alloc.unitPrice * discFactor).toFixed(2)),
          referenceNo: receiptNo,
          timestamp: nowIso,
          performedById: currentUser?.id ?? 'usr-1',
          performedByName: currentUser?.fullName ?? 'Ecz. Zeynep Kaya',
        });
      }

      subtotal += lineSubtotal;
      totalCost += itemCostAccum;

      saleItems.push({
        medicineId: med.id,
        medicineName: med.name,
        barcode: med.barcode,
        quantity: cartItem.quantity,
        unitPrice: Number((lineSubtotal / cartItem.quantity).toFixed(2)),
        unitCost: Number((itemCostAccum / cartItem.quantity).toFixed(2)),
        subtotal: lineSubtotal,
        allocations,
        substitutedFrom: cartItem.substitutedFrom,
        pharmacistConfirmed: cartItem.pharmacistConfirmed,
      });
    }

    const totalAmount = Number((subtotal * discFactor).toFixed(2));
    const roundedCost = Number(totalCost.toFixed(2));
    const profit = Number((totalAmount - roundedCost).toFixed(2));

    const newSale: Sale = {
      id: `sal-${Date.now()}`,
      receiptNo,
      date: nowIso,
      cashierId: currentUser?.id ?? 'usr-1',
      cashierName: currentUser?.fullName ?? 'Ecz. Zeynep Kaya',
      customerName: customerName.trim() || t.pos.walkInCustomer,
      prescriptionNo: prescriptionNo?.trim() || undefined,
      paymentMethod,
      discountPercent: safeDiscount,
      subtotal: Number(subtotal.toFixed(2)),
      totalAmount,
      totalCost: roundedCost,
      profit,
      items: saleItems,
    };

    batchesRef.current = updatedBatches;
    setBatches(updatedBatches);
    setSales((prev) => [newSale, ...prev]);
    appendMovements(saleMovements);
    setCart([]);
    pushToast('success', t.pos.saleSuccessTitle);
    if (newlyArchivedCount > 0) {
      pushToast('info', t.stock.batchArchivedToast);
    }
    return newSale;
  };

  const saveSupplier: PharmacyContextValue['saveSupplier'] = (supInput) => {
    if (supInput.id) {
      setSuppliers((prev) =>
        prev.map((s) => (s.id === supInput.id ? { ...supInput, id: supInput.id } : s))
      );
    } else {
      setSuppliers((prev) => [{ ...supInput, id: `sup-${Date.now()}` }, ...prev]);
    }
    pushToast('success', t.suppliers.savedSuccess);
  };

  const deleteSupplier = (id: string) => {
    setSuppliers((prev) => prev.filter((s) => s.id !== id));
    pushToast('info', t.suppliers.deletedSuccess);
  };

  const markSupplierOrderToday = (id: string) => {
    const today = todayYMD();
    setSuppliers((prev) => prev.map((s) => (s.id === id ? { ...s, lastOrderDate: today } : s)));
    pushToast('success', t.suppliers.orderRecorded);
  };

  const saveUser: PharmacyContextValue['saveUser'] = (usrInput) => {
    const duplicate = users.find(
      (u) =>
        u.username.trim().toLowerCase() === usrInput.username.trim().toLowerCase() &&
        u.id !== usrInput.id
    );
    if (duplicate) {
      return { ok: false, error: t.users.usernameExists };
    }
    if (usrInput.id) {
      setUsers((prev) =>
        prev.map((u) =>
          u.id === usrInput.id
            ? {
                ...u,
                ...usrInput,
                id: usrInput.id,
              }
            : u
        )
      );
    } else {
      const newUser: User = {
        ...usrInput,
        id: `usr-${Date.now()}`,
        lastLogin: new Date().toISOString(),
      };
      setUsers((prev) => [...prev, newUser]);
    }
    pushToast('success', t.users.savedSuccess);
    return { ok: true };
  };

  const deleteUser = (id: string) => {
    if (id === currentUserId) {
      pushToast('warning', t.users.cannotDeleteSelf);
      return false;
    }
    setUsers((prev) => prev.filter((u) => u.id !== id));
    pushToast('info', t.users.deletedSuccess);
    return true;
  };

  const resetDemoData = () => {
    const resetNextSeq = INITIAL_BATCHES.length + 1;
    batchSeqRef.current = resetNextSeq;
    setBatchSeqCounter(resetNextSeq);
    usedExpiryRequestKeysRef.current.clear();
    usedReturnRequestKeysRef.current.clear();
    batchesRef.current = INITIAL_BATCHES;
    expiryOpsRef.current = INITIAL_EXPIRY_OPERATIONS;
    customerReturnsRef.current = [];
    const initialMovements = bootstrapStockMovements({
      batches: INITIAL_BATCHES,
      medicines: INITIAL_MEDICINES,
      sales: INITIAL_SALES,
      expiryOperations: INITIAL_EXPIRY_OPERATIONS,
      customerReturns: [],
    });
    stockMovementsRef.current = initialMovements;
    setUsers(INITIAL_USERS);
    setMedicines(INITIAL_MEDICINES);
    setBatches(INITIAL_BATCHES);
    setExpiryOperations(INITIAL_EXPIRY_OPERATIONS);
    setCustomerReturns([]);
    setStockMovements(initialMovements);
    setSuppliers(INITIAL_SUPPLIERS);
    setSales(INITIAL_SALES);
    setCart([]);
    setBatchPricingMode(true);
    setLowBatchThreshold(5);
    setHistoryMedicineId(null);
    pushToast('info', t.appName);
  };

  return (
    <PharmacyContext.Provider
      value={{
        language,
        setLanguage,
        t,
        isRtl,
        currentUser,
        login,
        logout,
        activePage,
        setActivePage,
        preselectedStockMedicineId,
        setPreselectedStockMedicineId,
        historyMedicineId,
        setHistoryMedicineId,
        users,
        medicines,
        batches,
        expiryOperations,
        expirySummary,
        customerReturns,
        stockMovements,
        suppliers,
        sales,
        cart,
        getValidStock,
        getExpiredStock,
        getMedicineAvailabilityInfo,
        alertsCount,
        batchPricingMode,
        setBatchPricingMode,
        lowBatchThreshold,
        setLowBatchThreshold,
        getBatchSalePrice,
        getLatestBatchForMedicine,
        previewFefoAllocations,
        recordExpiryOperation,
        recordCustomerReturn,
        saveMedicine,
        deleteMedicine,
        addStockBatch,
        updateStockBatch,
        deleteStockBatch,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        completeSale,
        saveSupplier,
        deleteSupplier,
        markSupplierOrderToday,
        saveUser,
        deleteUser,
        resetDemoData,
        toasts,
        pushToast,
        dismissToast,
      }}
    >
      {children}
    </PharmacyContext.Provider>
  );
};

export function usePharmacy(): PharmacyContextValue {
  const ctx = useContext(PharmacyContext);
  if (!ctx) throw new Error('usePharmacy must be used within PharmacyProvider');
  return ctx;
}
