export type Language = 'tr' | 'ar' | 'en';

export type PageId =
  | 'dashboard'
  | 'medicines'
  | 'stock'
  | 'expired'
  | 'pos'
  | 'suppliers'
  | 'alerts'
  | 'alternatives'
  | 'reports'
  | 'users';

export type ExpiryOperationType = 'return' | 'disposal';

export type UserRole = 'pharmacist' | 'staff';

export type MedicineCategory =
  | 'analgesic'
  | 'antibiotic'
  | 'cardiovascular'
  | 'gastrointestinal'
  | 'respiratory'
  | 'vitamin';

export type PaymentMethod = 'cash' | 'card' | 'sgk';

export interface User {
  id: string;
  username: string;
  password: string;
  fullName: string;
  role: UserRole;
  licenseNo: string;
  email: string;
  phone: string;
  shift: string;
  active: boolean;
  lastLogin: string;
}

export interface Medicine {
  id: string;
  barcode: string;
  name: string;
  activeIngredient: string;
  dosage: string;
  form: string;
  manufacturer: string;
  category: MedicineCategory;
  purchasePrice: number;
  salePrice: number;
  minStock: number;
  requiresPrescription: boolean;
  shelfLocation: string;
}

export interface StockBatch {
  id: string;
  medicineId: string;
  batchNumber: string;
  expiryDate: string; // YYYY-MM-DD
  quantity: number;
  initialQuantity: number;
  unitCost: number;
  salePrice?: number;
  supplierId: string;
  entryDate: string; // YYYY-MM-DD
  entryTimestamp?: string; // Exact ISO creation timestamp (YYYY-MM-DDTHH:mm:ss.sssZ)
  creationSeq?: number; // Monotonic persistent creation sequence for deterministic tie-breaking
  archivedAt?: string; // ISO timestamp when remaining quantity reached zero
}

export type MedicineAvailabilityStatus = 'in_stock' | 'low_stock' | 'out_of_stock';

export type StockMovementType =
  | 'intake'
  | 'sale'
  | 'customer_return'
  | 'supplier_return'
  | 'disposal'
  | 'adjustment';

export interface StockMovement {
  id: string;
  type: StockMovementType;
  medicineId: string;
  medicineName: string;
  barcode: string;
  batchId: string;
  batchNumber: string;
  quantityDelta: number;
  resultingQuantity?: number;
  unitCost?: number;
  unitPrice?: number;
  referenceNo: string;
  reason?: string;
  timestamp: string; // ISO string
  performedById?: string;
  performedByName?: string;
}

export interface CustomerReturn {
  id: string;
  referenceNo: string;
  saleId: string;
  receiptNo: string;
  medicineId: string;
  medicineName: string;
  barcode: string;
  batchId: string;
  batchNumber: string;
  quantity: number;
  unitCost: number;
  unitPrice: number;
  refundAmount: number;
  cogsReversed: number;
  profitReversed: number;
  reason: string;
  returnDate: string; // YYYY-MM-DD
  createdAt: string; // ISO string
  performedById: string;
  performedByName: string;
}

export interface Supplier {
  id: string;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  city: string;
  taxId: string;
  categories: MedicineCategory[];
  lastOrderDate: string;
  active: boolean;
}

export interface BatchAllocation {
  batchId: string;
  batchNumber: string;
  expiryDate: string;
  quantity: number;
  unitCost: number;
  unitPrice: number;
  subtotal: number;
}

export interface SaleItem {
  medicineId: string;
  medicineName: string;
  barcode: string;
  quantity: number;
  unitPrice: number;
  unitCost: number;
  subtotal: number;
  allocations?: BatchAllocation[];
  substitutedFrom?: string;
  pharmacistConfirmed?: boolean;
}

export interface Sale {
  id: string;
  receiptNo: string;
  date: string; // ISO string
  cashierId: string;
  cashierName: string;
  customerName: string;
  prescriptionNo?: string;
  paymentMethod: PaymentMethod;
  discountPercent: number;
  subtotal: number;
  totalAmount: number;
  totalCost: number;
  profit: number;
  items: SaleItem[];
}

export interface CartItem {
  medicineId: string;
  quantity: number;
  substitutedFrom?: string;
  pharmacistConfirmed?: boolean;
}

export interface ExpiryOperation {
  id: string;
  referenceNo: string;
  type: ExpiryOperationType;
  batchId: string;
  batchNumber: string;
  medicineId: string;
  medicineName: string;
  barcode: string;
  supplierId: string;
  supplierName: string;
  expiryDate: string;
  quantity: number;
  unitCost: number;
  grossCost: number;
  refundAmount: number;
  netLoss: number;
  reason: string;
  notes?: string;
  operationDate: string;
  createdAt: string;
  performedById: string;
  performedByName: string;
  performedByRole: UserRole;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  text: string;
}
