import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  ArchiveX,
  Barcode,
  CheckCircle2,
  Clock,
  Edit3,
  History,
  Lock,
  PackagePlus,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { daysUntilExpiry, getBatchStatus, usePharmacy } from '../context/PharmacyContext';
import { formatCurrency, formatDate } from '../i18n';
import { Medicine, MedicineCategory, StockBatch } from '../types';
import { compareBatchesFefoFifo } from '../utils/batchAllocation';
import { computeMedicinePerformanceReports } from '../utils/reportingAnalytics';

function formatEntryTimeHMS(iso: string): string | null {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
}

type StockTab = 'active' | 'archived';
type StockFilter = 'all' | 'expired' | 'expiring' | 'lowStock' | 'healthy';
type ArchiveFilter = 'all' | 'soldOut' | 'expiredSettled';

const CATEGORIES: MedicineCategory[] = [
  'analgesic',
  'antibiotic',
  'cardiovascular',
  'gastrointestinal',
  'respiratory',
  'vitamin',
];

interface NewMedicineDraft {
  barcode: string;
  name: string;
  activeIngredient: string;
  dosage: string;
  form: string;
  manufacturer: string;
  category: MedicineCategory;
  purchasePrice: string;
  salePrice: string;
  minStock: string;
  requiresPrescription: boolean;
  shelfLocation: string;
}

interface EditBatchDraft {
  batchNumber: string;
  expiryDate: string;
  quantity: string;
  unitCost: string;
  salePrice: string;
  supplierId: string;
}

export const StockPage: React.FC = () => {
  const {
    language,
    t,
    medicines,
    batches,
    sales,
    customerReturns,
    expiryOperations,
    suppliers,
    getValidStock,
    getMedicineAvailabilityInfo,
    batchPricingMode,
    setBatchPricingMode,
    lowBatchThreshold,
    setLowBatchThreshold,
    getLatestBatchForMedicine,
    addStockBatch,
    updateStockBatch,
    deleteStockBatch,
    saveMedicine,
    preselectedStockMedicineId,
    setPreselectedStockMedicineId,
    setHistoryMedicineId,
    setActivePage,
  } = usePharmacy();

  const [activeTab, setActiveTab] = useState<StockTab>('active');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<StockFilter>('all');
  const [archiveFilter, setArchiveFilter] = useState<ArchiveFilter>('all');
  const [modalOpen, setModalOpen] = useState(false);

  // Smart Stock Entry state
  const [medSearch, setMedSearch] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [highlightedIdx, setHighlightedIdx] = useState(0);
  const [selectedMedicineId, setSelectedMedicineId] = useState<string>('');
  const [batchNumber, setBatchNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [quantity, setQuantity] = useState('25');
  const [unitCost, setUnitCost] = useState('');
  const [batchSalePrice, setBatchSalePrice] = useState('');
  const [supplierId, setSupplierId] = useState(suppliers[0]?.id ?? '');
  const [formError, setFormError] = useState('');

  // Independent Batch Edit modal state
  const [editingBatch, setEditingBatch] = useState<StockBatch | null>(null);
  const [editDraft, setEditDraft] = useState<EditBatchDraft>({
    batchNumber: '',
    expiryDate: '',
    quantity: '0',
    unitCost: '0',
    salePrice: '0',
    supplierId: suppliers[0]?.id ?? '',
  });
  const [editError, setEditError] = useState('');

  // Inline Add New Medicine sub-modal
  const [newMedModalOpen, setNewMedModalOpen] = useState(false);
  const [newMedError, setNewMedError] = useState('');
  const [newMedDraft, setNewMedDraft] = useState<NewMedicineDraft>({
    barcode: '',
    name: '',
    activeIngredient: '',
    dosage: '',
    form: '',
    manufacturer: '',
    category: 'analgesic',
    purchasePrice: '',
    salePrice: '',
    minStock: '15',
    requiresPrescription: false,
    shelfLocation: 'A-01',
  });

  const searchInputRef = useRef<HTMLInputElement>(null);
  const batchInputRef = useRef<HTMLInputElement>(null);
  const dropdownContainerRef = useRef<HTMLDivElement>(null);

  const defaultExpiry = () => {
    const d = new Date();
    d.setFullYear(d.getFullYear() + 1);
    return d.toISOString().slice(0, 10);
  };

  const selectedMedicine = useMemo(
    () => medicines.find((m) => m.id === selectedMedicineId) ?? null,
    [medicines, selectedMedicineId]
  );

  const latestSelectedBatch = useMemo(
    () => (selectedMedicine ? getLatestBatchForMedicine(selectedMedicine.id) : null),
    [selectedMedicine, batches, getLatestBatchForMedicine]
  );

  const selectMedicine = (med: Medicine) => {
    const prevBatch = getLatestBatchForMedicine(med.id);
    const suggestedCost = prevBatch ? prevBatch.unitCost : med.purchasePrice;
    const suggestedSale = prevBatch?.salePrice ?? med.salePrice;

    setSelectedMedicineId(med.id);
    setMedSearch('');
    setDropdownOpen(false);
    setUnitCost(String(suggestedCost));
    setBatchSalePrice(String(suggestedSale));
    setFormError('');
    setTimeout(() => {
      batchInputRef.current?.focus();
    }, 30);
  };

  useEffect(() => {
    if (preselectedStockMedicineId) {
      const med = medicines.find((m) => m.id === preselectedStockMedicineId);
      setBatchNumber(`PRT-${Math.floor(1000 + Math.random() * 8999)}`);
      setExpiryDate(defaultExpiry());
      setQuantity('25');
      setSupplierId(suppliers[0]?.id ?? '');
      setFormError('');
      setModalOpen(true);
      if (med) {
        selectMedicine(med);
      }
      setPreselectedStockMedicineId(null);
    }
  }, [preselectedStockMedicineId, medicines, suppliers, setPreselectedStockMedicineId]);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        dropdownContainerRef.current &&
        !dropdownContainerRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const openEntryModal = (preselectMed?: Medicine) => {
    setSelectedMedicineId('');
    setMedSearch('');
    setDropdownOpen(false);
    setHighlightedIdx(0);
    setBatchNumber(`PRT-${Math.floor(1000 + Math.random() * 8999)}`);
    setExpiryDate(defaultExpiry());
    setQuantity('25');
    setUnitCost('');
    setBatchSalePrice('');
    setSupplierId(suppliers[0]?.id ?? '');
    setFormError('');
    setModalOpen(true);
    if (preselectMed) {
      selectMedicine(preselectMed);
    } else {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
    }
  };

  const openEditBatchModal = (batch: StockBatch) => {
    const med = medicines.find((m) => m.id === batch.medicineId);
    setEditingBatch(batch);
    setEditError('');
    setEditDraft({
      batchNumber: batch.batchNumber,
      expiryDate: batch.expiryDate,
      quantity: String(batch.quantity),
      unitCost: String(batch.unitCost),
      salePrice: String(batch.salePrice ?? med?.salePrice ?? 0),
      supplierId: batch.supplierId || (suppliers[0]?.id ?? ''),
    });
  };

  const handleSaveBatchEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBatch) return;
    setEditError('');

    const parsedQty = Number(editDraft.quantity);
    if (!Number.isInteger(parsedQty) || parsedQty < 0) {
      setEditError(t.stock.validationInvalidRemainingQty);
      return;
    }
    const parsedCost = Number(editDraft.unitCost);
    if (editDraft.unitCost === '' || Number.isNaN(parsedCost) || parsedCost < 0) {
      setEditError(t.stock.validationNegativePrice);
      return;
    }
    const parsedSale = Number(editDraft.salePrice);
    if (editDraft.salePrice === '' || Number.isNaN(parsedSale) || parsedSale <= 0) {
      setEditError(t.stock.validationInvalidSalePrice);
      return;
    }

    const res = updateStockBatch(editingBatch.id, {
      batchNumber: editDraft.batchNumber,
      expiryDate: editDraft.expiryDate,
      quantity: parsedQty,
      unitCost: parsedCost,
      salePrice: parsedSale,
      supplierId: editDraft.supplierId,
    });

    if (!res.ok) {
      setEditError(res.error ?? t.common.requiredField);
      return;
    }
    setEditingBatch(null);
  };

  const autocompleteMatches = useMemo(() => {
    const q = medSearch.trim().toLowerCase();
    if (!q) return medicines.slice(0, 8);
    return medicines.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.barcode.toLowerCase().includes(q) ||
        m.activeIngredient.toLowerCase().includes(q)
    );
  }, [medicines, medSearch]);

  const handleAutocompleteKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setDropdownOpen(true);
      setHighlightedIdx((prev) =>
        autocompleteMatches.length > 0 ? (prev + 1) % autocompleteMatches.length : 0
      );
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setDropdownOpen(true);
      setHighlightedIdx((prev) =>
        autocompleteMatches.length > 0
          ? (prev - 1 + autocompleteMatches.length) % autocompleteMatches.length
          : 0
      );
      return;
    }
    if (e.key === 'Escape') {
      setDropdownOpen(false);
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      const q = medSearch.trim().toLowerCase();
      if (!q) return;
      const exactBarcode = medicines.find((m) => m.barcode.trim().toLowerCase() === q);
      if (exactBarcode) {
        selectMedicine(exactBarcode);
        return;
      }
      if (autocompleteMatches.length > 0) {
        const chosen = autocompleteMatches[highlightedIdx] ?? autocompleteMatches[0];
        selectMedicine(chosen);
      } else {
        openNewMedicineModal();
      }
    }
  };

  const openNewMedicineModal = () => {
    const q = medSearch.trim();
    const looksLikeBarcode = /^\d{6,}$/.test(q);
    setNewMedError('');
    setNewMedDraft({
      barcode: looksLikeBarcode
        ? q
        : `8699${Math.floor(100000000 + Math.random() * 899999999)}`,
      name: looksLikeBarcode ? '' : q,
      activeIngredient: '',
      dosage: '',
      form: '',
      manufacturer: '',
      category: 'analgesic',
      purchasePrice: unitCost || '',
      salePrice: '',
      minStock: '15',
      requiresPrescription: false,
      shelfLocation: 'A-01',
    });
    setDropdownOpen(false);
    setNewMedModalOpen(true);
  };

  const handleCreateNewMedicine = (e: React.FormEvent) => {
    e.preventDefault();
    setNewMedError('');
    const purchase = Number(newMedDraft.purchasePrice);
    const sale = Number(newMedDraft.salePrice);
    const minStock = Math.max(0, Math.floor(Number(newMedDraft.minStock) || 0));

    if (Number.isNaN(purchase) || Number.isNaN(sale) || purchase < 0 || sale <= 0) {
      setNewMedError(
        sale <= 0 && !Number.isNaN(sale)
          ? t.stock.validationInvalidSalePrice
          : t.medicines.invalidPrice
      );
      return;
    }

    const res = saveMedicine({
      barcode: newMedDraft.barcode.trim(),
      name: newMedDraft.name.trim(),
      activeIngredient: newMedDraft.activeIngredient.trim(),
      dosage: newMedDraft.dosage.trim(),
      form: newMedDraft.form.trim(),
      manufacturer: newMedDraft.manufacturer.trim(),
      category: newMedDraft.category,
      purchasePrice: purchase,
      salePrice: sale,
      minStock,
      requiresPrescription: newMedDraft.requiresPrescription,
      shelfLocation: newMedDraft.shelfLocation.trim() || 'A-01',
    });

    if (!res.ok || !res.medicine) {
      setNewMedError(res.error ?? t.common.requiredField);
      return;
    }

    setNewMedModalOpen(false);
    selectMedicine(res.medicine);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!selectedMedicineId || !selectedMedicine) {
      setFormError(t.stock.validationSelectMedicine);
      return;
    }
    if (!batchNumber.trim()) {
      setFormError(t.stock.validationBatchRequired);
      return;
    }
    const parsedQty = Number(quantity);
    if (!Number.isInteger(parsedQty) || parsedQty < 1) {
      setFormError(t.stock.validationInvalidQty);
      return;
    }
    const parsedCost = Number(unitCost);
    if (unitCost === '' || Number.isNaN(parsedCost) || parsedCost < 0) {
      setFormError(t.stock.validationNegativePrice);
      return;
    }
    const parsedBatchSale = Number(batchSalePrice);
    if (batchSalePrice === '' || Number.isNaN(parsedBatchSale) || parsedBatchSale <= 0) {
      setFormError(t.stock.validationInvalidSalePrice);
      return;
    }
    if (!expiryDate || daysUntilExpiry(expiryDate) <= 0) {
      setFormError(t.stock.validationExpiredDate);
      return;
    }
    if (!supplierId) {
      setFormError(t.stock.selectSupplier);
      return;
    }

    const res = addStockBatch({
      medicineId: selectedMedicineId,
      batchNumber: batchNumber.trim(),
      expiryDate,
      quantity: parsedQty,
      unitCost: parsedCost,
      salePrice: parsedBatchSale,
      supplierId,
    });

    if (!res.ok) {
      setFormError(res.error ?? t.common.requiredField);
      return;
    }

    // Ensure the newly added batch is immediately visible in the Active Inventory table
    setActiveTab('active');
    setFilter('all');
    const q = query.trim().toLowerCase();
    if (
      q &&
      !batchNumber.trim().toLowerCase().includes(q) &&
      !selectedMedicine.name.toLowerCase().includes(q) &&
      !selectedMedicine.barcode.toLowerCase().includes(q) &&
      !selectedMedicine.activeIngredient.toLowerCase().includes(q)
    ) {
      setQuery('');
    }
    setModalOpen(false);
  };

  // Active batches (quantity > 0) vs Archived depleted batches (quantity === 0)
  const activeBatches = useMemo(() => batches.filter((b) => b.quantity > 0), [batches]);
  const archivedBatches = useMemo(() => batches.filter((b) => b.quantity <= 0), [batches]);

  const outOfStockMedicines = useMemo(() => {
    return medicines
      .map((med) => ({
        med,
        availability: getMedicineAvailabilityInfo(med.id),
      }))
      .filter((item) => item.availability.status === 'out_of_stock');
  }, [medicines, batches, getMedicineAvailabilityInfo]);

  const batchPerformanceById = useMemo(() => {
    const perf = computeMedicinePerformanceReports({
      medicines,
      batches,
      sales,
      customerReturns,
      expiryOperations,
    });
    const map = new Map<
      string,
      {
        netSoldQty: number;
        grossSoldQty: number;
        customerReturnedQty: number;
        supplierReturnedQty: number;
        disposedQty: number;
        revenue: number;
        grossProfit: number;
      }
    >();
    for (const medRow of perf.rows) {
      for (const bRow of medRow.batches) {
        map.set(bRow.batchId, {
          netSoldQty: bRow.netSoldQty,
          grossSoldQty: bRow.grossSoldQty,
          customerReturnedQty: bRow.customerReturnedQty,
          supplierReturnedQty: bRow.supplierReturnedQty,
          disposedQty: bRow.disposedQty,
          revenue: bRow.revenue,
          grossProfit: bRow.grossProfit,
        });
      }
    }
    return map;
  }, [medicines, batches, sales, customerReturns, expiryOperations]);

  const statusCounts = useMemo(() => {
    const counts: Record<StockFilter, number> = {
      all: activeBatches.length,
      expired: 0,
      expiring: 0,
      lowStock: 0,
      healthy: 0,
    };
    for (const b of activeBatches) {
      const info = getBatchStatus(b, lowBatchThreshold);
      if (info.isExpired) counts.expired += 1;
      if (info.isExpiringSoon) counts.expiring += 1;
      if (info.isLowStock) counts.lowStock += 1;
      if (info.status === 'healthy') counts.healthy += 1;
    }
    return counts;
  }, [activeBatches, lowBatchThreshold]);

  const archiveCounts = useMemo(() => {
    const counts: Record<ArchiveFilter, number> = {
      all: archivedBatches.length,
      soldOut: 0,
      expiredSettled: 0,
    };
    for (const b of archivedBatches) {
      if (daysUntilExpiry(b.expiryDate) <= 0) {
        counts.expiredSettled += 1;
      } else {
        counts.soldOut += 1;
      }
    }
    return counts;
  }, [archivedBatches]);

  const filteredActiveBatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return activeBatches
      .filter((b) => {
        const med = medicines.find((m) => m.id === b.medicineId);
        const info = getBatchStatus(b, lowBatchThreshold);

        if (filter === 'expired' && !info.isExpired) return false;
        if (filter === 'expiring' && !info.isExpiringSoon) return false;
        if (filter === 'lowStock' && !info.isLowStock) return false;
        if (filter === 'healthy' && info.status !== 'healthy') return false;

        if (!q) return true;
        return (
          b.batchNumber.toLowerCase().includes(q) ||
          (med?.name.toLowerCase().includes(q) ?? false) ||
          (med?.barcode.toLowerCase().includes(q) ?? false) ||
          (med?.activeIngredient.toLowerCase().includes(q) ?? false)
        );
      })
      .sort(compareBatchesFefoFifo);
  }, [activeBatches, medicines, filter, query, lowBatchThreshold]);

  const filteredArchivedBatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return archivedBatches
      .filter((b) => {
        const med = medicines.find((m) => m.id === b.medicineId);
        const isExpired = daysUntilExpiry(b.expiryDate) <= 0;

        if (archiveFilter === 'soldOut' && isExpired) return false;
        if (archiveFilter === 'expiredSettled' && !isExpired) return false;

        if (!q) return true;
        return (
          b.batchNumber.toLowerCase().includes(q) ||
          (med?.name.toLowerCase().includes(q) ?? false) ||
          (med?.barcode.toLowerCase().includes(q) ?? false) ||
          (med?.activeIngredient.toLowerCase().includes(q) ?? false)
        );
      })
      .sort((a, b) => {
        const dateA = a.archivedAt ?? a.entryTimestamp ?? a.entryDate;
        const dateB = b.archivedAt ?? b.entryTimestamp ?? b.entryDate;
        return dateB.localeCompare(dateA);
      });
  }, [archivedBatches, medicines, archiveFilter, query]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {t.stock.title}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {activeTab === 'active' ? t.stock.subtitle : t.stock.archivedSubtitle}
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {/* Active vs Archived Tabs */}
          <div className="inline-flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl">
            <button
              type="button"
              onClick={() => setActiveTab('active')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 ${
                activeTab === 'active'
                  ? 'bg-emerald-700 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>{t.stock.activeInventoryTab}</span>
              <span dir="ltr" className="font-mono tabular-nums text-[11px] opacity-85">
                ({activeBatches.length})
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('archived')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 ${
                activeTab === 'archived'
                  ? 'bg-slate-800 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Archive className="h-3.5 w-3.5" />
              <span>{t.stock.archivedBatchesTab}</span>
              <span dir="ltr" className="font-mono tabular-nums text-[11px] opacity-85">
                ({archivedBatches.length})
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => openEntryModal()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>{t.stock.addEntry}</span>
          </button>
        </div>
      </div>

      {/* Currently Out-of-Stock Medicines Summary (Gray Out-of-Stock Status) */}
      {activeTab === 'active' && outOfStockMedicines.length > 0 && (
        <div className="bg-slate-100/90 border border-slate-200 rounded-2xl p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-slate-500 shrink-0" />
              <h2 className="text-xs font-bold text-slate-800">
                {t.stock.outOfStockMedicinesTitle}
              </h2>
            </div>
            <span dir="ltr" className="text-xs font-mono tabular-nums font-semibold text-slate-600">
              {outOfStockMedicines.length}
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2.5">
            {outOfStockMedicines.map(({ med, availability }) => (
              <div
                key={med.id}
                className="bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <button
                    type="button"
                    onClick={() => setHistoryMedicineId(med.id)}
                    className="text-xs font-bold text-slate-800 hover:text-emerald-700 truncate block text-start cursor-pointer"
                  >
                    {med.name}
                  </button>
                  <div className="text-[11px] text-slate-500 flex items-center gap-1.5 flex-wrap mt-0.5">
                    <span className="font-semibold text-slate-600">
                      {t.medicines.statusOutOfStock}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span dir="ltr" className="font-mono">
                      {med.barcode}
                    </span>
                    {availability.expiredStock > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-red-700 font-medium">
                          <span dir="ltr">{availability.expiredStock}</span>{' '}
                          {t.medicines.expiredUnitsNote}
                        </span>
                      </>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => openEntryModal(med)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <PackagePlus className="h-3.5 w-3.5" />
                  <span>{t.alerts.restockAction}</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Configurable Batch-Based Pricing Mode Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <h2 className="text-xs font-bold text-slate-900">
            {t.stock.batchPricingModeTitle}
          </h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            {t.stock.batchPricingModeDesc}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setBatchPricingMode(!batchPricingMode)}
          className={`px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            batchPricingMode
              ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
              : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
          }`}
        >
          {batchPricingMode ? t.stock.batchPricingModeOn : t.stock.batchPricingModeOff}
        </button>
      </div>

      {/* Search, Threshold & Status Filters */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-lg">
            <Search className="h-4 w-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.stock.searchPlaceholder}
              className="w-full ps-10 pe-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          {activeTab === 'active' && (
            <div className="flex items-center gap-2 shrink-0">
              <label
                htmlFor="low-batch-threshold"
                className="text-xs font-semibold text-slate-600 whitespace-nowrap"
              >
                {t.stock.lowBatchThresholdLabel}:
              </label>
              <input
                id="low-batch-threshold"
                type="number"
                min="1"
                max="500"
                step="1"
                value={lowBatchThreshold}
                onChange={(e) => {
                  const parsed = Number(e.target.value);
                  if (!Number.isNaN(parsed) && parsed >= 1) {
                    setLowBatchThreshold(parsed);
                  }
                }}
                dir="ltr"
                className="w-20 px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs font-mono tabular-nums font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
              <span className="text-xs text-slate-500 whitespace-nowrap">{t.common.units}</span>
            </div>
          )}
        </div>

        {activeTab === 'active' ? (
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl overflow-x-auto">
            {(
              [
                ['all', t.stock.filterAll],
                ['expired', t.stock.filterExpired],
                ['expiring', t.stock.filterExpiring],
                ['lowStock', t.stock.filterLowStock],
                ['healthy', t.stock.filterHealthy],
              ] as [StockFilter, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 ${
                  filter === key
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>{label}</span>
                <span
                  dir="ltr"
                  className={`font-mono tabular-nums text-[11px] ${
                    filter === key ? 'text-emerald-700' : 'text-slate-400'
                  }`}
                >
                  ({statusCounts[key]})
                </span>
              </button>
            ))}
          </div>
        ) : (
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl overflow-x-auto">
            {(
              [
                ['all', t.stock.archiveFilterAll],
                ['soldOut', t.stock.archiveFilterSoldOut],
                ['expiredSettled', t.stock.archiveFilterExpiredSettled],
              ] as [ArchiveFilter, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setArchiveFilter(key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 ${
                  archiveFilter === key
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>{label}</span>
                <span
                  dir="ltr"
                  className={`font-mono tabular-nums text-[11px] ${
                    archiveFilter === key ? 'text-emerald-700' : 'text-slate-400'
                  }`}
                >
                  ({archiveCounts[key]})
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {activeTab === 'active' ? (
        <>
          {/* Status Color Legend */}
          <div className="bg-white border border-slate-200 rounded-2xl px-4 py-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
            <span className="font-semibold text-slate-700 whitespace-nowrap">
              {t.stock.legendTitle}:
            </span>
            <span className="inline-flex items-center gap-2 text-red-900 whitespace-nowrap">
              <span className="w-3 h-3 rounded-sm bg-red-100 border border-red-500 shrink-0" />
              <span className="font-medium">{t.stock.statusExpiredBlocked}</span>
            </span>
            <span className="inline-flex items-center gap-2 text-orange-900 whitespace-nowrap">
              <span className="w-3 h-3 rounded-sm bg-orange-100 border border-orange-500 shrink-0" />
              <span className="font-medium">
                {t.stock.statusLowStock} (≤<span dir="ltr">{lowBatchThreshold}</span>) /{' '}
                {t.stock.statusExpiring} (≤90d)
              </span>
            </span>
            <span className="inline-flex items-center gap-2 text-emerald-900 whitespace-nowrap">
              <span className="w-3 h-3 rounded-sm bg-emerald-100 border border-emerald-500 shrink-0" />
              <span className="font-medium">{t.stock.statusHealthy}</span>
            </span>
          </div>

          {/* Active Inventory Batches Table */}
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            {filteredActiveBatches.length === 0 ? (
              <div className="py-12 px-6 text-center text-sm text-slate-500">
                {t.common.noResults}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/90 text-xs font-semibold text-slate-600 whitespace-nowrap">
                      <th className="py-3 px-5 text-start">{t.stock.batchNumber}</th>
                      <th className="py-3 px-4 text-start">{t.stock.medicine}</th>
                      <th className="py-3 px-4 text-start">{t.stock.supplier}</th>
                      <th className="py-3 px-4 text-start">{t.stock.expiryDate}</th>
                      <th className="py-3 px-4 text-start">{t.stock.remaining}</th>
                      <th className="py-3 px-4 text-end">{t.medicines.purchasePrice}</th>
                      <th className="py-3 px-4 text-end">{t.stock.batchSalePrice}</th>
                      <th className="py-3 px-4 text-start">{t.common.status}</th>
                      <th className="py-3 px-5 text-end">{t.common.actions}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredActiveBatches.map((batch) => {
                      const med = medicines.find((m) => m.id === batch.medicineId);
                      const sup = suppliers.find((s) => s.id === batch.supplierId);
                      const medAvail = med ? getMedicineAvailabilityInfo(med.id) : null;
                      const {
                        status,
                        days,
                        isExpired,
                        isLowStock,
                        isExpiringSoon,
                      } = getBatchStatus(batch, lowBatchThreshold);

                      const stockRatio =
                        batch.initialQuantity > 0
                          ? batch.quantity / batch.initialQuantity
                          : 0;
                      const stockPct = Math.min(100, Math.max(0, Math.round(stockRatio * 100)));

                      const displayedSalePrice = batch.salePrice ?? med?.salePrice ?? 0;
                      const isLegacyPrice = batch.salePrice === undefined;
                      const hasLinkedHistory =
                        isExpired ||
                        expiryOperations.some((op) => op.batchId === batch.id) ||
                        (batchPerformanceById.get(batch.id)?.grossSoldQty ?? 0) > 0 ||
                        (batchPerformanceById.get(batch.id)?.customerReturnedQty ?? 0) > 0;

                      let rowClass =
                        'bg-emerald-50/55 hover:bg-emerald-100/65 border-b border-emerald-200/60';
                      let firstCellAccent = 'border-s-4 border-s-emerald-500';
                      let primaryText = 'text-slate-900';
                      let secondaryText = 'text-slate-600';
                      let salePriceText = 'text-emerald-900';
                      let stockTextColor = 'text-emerald-800';
                      let stockBarColor = 'bg-emerald-600';

                      if (status === 'expired') {
                        rowClass = 'bg-red-50/90 hover:bg-red-100/80 border-b border-red-200/80';
                        firstCellAccent = 'border-s-4 border-s-red-600';
                        primaryText = 'text-red-950';
                        secondaryText = 'text-red-800';
                        salePriceText = 'text-red-900';
                        stockTextColor = 'text-red-800';
                        stockBarColor = 'bg-red-600';
                      } else if (status === 'lowOrExpiring') {
                        rowClass =
                          'bg-orange-50/90 hover:bg-orange-100/80 border-b border-orange-200/80';
                        firstCellAccent = 'border-s-4 border-s-orange-500';
                        primaryText = 'text-orange-950';
                        secondaryText = 'text-orange-800';
                        salePriceText = 'text-orange-900';
                        stockTextColor = 'text-orange-800';
                        stockBarColor = 'bg-orange-500';
                      }

                      return (
                        <tr key={batch.id} className={`${rowClass} transition-colors`}>
                          <td
                            className={`py-3.5 px-5 font-mono tabular-nums text-xs font-semibold whitespace-nowrap ${firstCellAccent} ${primaryText}`}
                          >
                            <span dir="ltr">{batch.batchNumber}</span>
                          </td>
                          <td className="py-3.5 px-4">
                            {med ? (
                              <button
                                type="button"
                                onClick={() => setHistoryMedicineId(med.id)}
                                className={`font-semibold text-start hover:underline cursor-pointer ${primaryText}`}
                              >
                                {med.name}
                              </button>
                            ) : (
                              <div className={`font-semibold ${primaryText}`}>—</div>
                            )}
                            <div
                              className={`text-xs font-mono tabular-nums whitespace-nowrap ${secondaryText}`}
                            >
                              {med?.barcode && (
                                <>
                                  <span dir="ltr">{med.barcode}</span> ·{' '}
                                </>
                              )}
                              {t.stock.entryDate}: {formatDate(batch.entryDate, language)}
                              {batch.entryTimestamp && formatEntryTimeHMS(batch.entryTimestamp) && (
                                <>
                                  {' '}
                                  <span dir="ltr" className="opacity-80">
                                    ({formatEntryTimeHMS(batch.entryTimestamp)})
                                  </span>
                                </>
                              )}
                            </div>
                            {medAvail && (
                              <div className="text-[11px] text-slate-500 mt-0.5 whitespace-nowrap">
                                {t.stock.totalSellableShort}:{' '}
                                <span
                                  dir="ltr"
                                  className={`font-mono tabular-nums font-semibold ${
                                    medAvail.status === 'out_of_stock'
                                      ? 'text-slate-600'
                                      : medAvail.status === 'low_stock'
                                      ? 'text-amber-800'
                                      : 'text-emerald-800'
                                  }`}
                                >
                                  {medAvail.validStock}
                                </span>{' '}
                                {t.common.units}
                              </div>
                            )}
                          </td>
                          <td className={`py-3.5 px-4 text-xs ${secondaryText}`}>
                            {sup?.name ?? '—'}
                          </td>
                          <td className="py-3.5 px-4 font-mono tabular-nums text-xs whitespace-nowrap">
                            <div className={`font-semibold ${primaryText}`}>
                              {formatDate(batch.expiryDate, language)}
                            </div>
                            <div className={secondaryText}>
                              {isExpired ? (
                                <>
                                  <span dir="ltr">{Math.abs(days)}</span> {t.common.expiredDaysAgo}
                                </>
                              ) : (
                                <>
                                  <span dir="ltr">{days}</span> {t.common.daysLeft}
                                </>
                              )}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 min-w-[180px]">
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between gap-3 text-xs whitespace-nowrap">
                                <span className={`inline-flex items-center gap-1 ${secondaryText}`}>
                                  <span>{t.stock.remainingLabel}:</span>
                                  <span
                                    dir="ltr"
                                    className={`font-mono tabular-nums font-bold ${stockTextColor}`}
                                  >
                                    {batch.quantity}
                                  </span>
                                </span>
                                <span className={`inline-flex items-center gap-1 ${secondaryText}`}>
                                  <span>{t.stock.originalLabel}:</span>
                                  <span
                                    dir="ltr"
                                    className={`font-mono tabular-nums font-medium ${primaryText}`}
                                  >
                                    {batch.initialQuantity}
                                  </span>
                                </span>
                              </div>
                              <div
                                className="w-full h-1.5 rounded-full bg-white/80 overflow-hidden"
                                role="progressbar"
                                aria-valuenow={stockPct}
                                aria-valuemin={0}
                                aria-valuemax={100}
                              >
                                <div
                                  className={`h-full rounded-full transition-all duration-200 ${stockBarColor}`}
                                  style={{ width: `${stockPct}%` }}
                                />
                              </div>
                            </div>
                          </td>
                          <td
                            className={`py-3.5 px-4 text-end font-mono tabular-nums whitespace-nowrap ${secondaryText}`}
                          >
                            <span dir="ltr">{formatCurrency(batch.unitCost)}</span>
                          </td>
                          <td className="py-3.5 px-4 text-end font-mono tabular-nums whitespace-nowrap">
                            <div className={`font-bold ${salePriceText}`}>
                              <span dir="ltr">{formatCurrency(displayedSalePrice)}</span>
                            </div>
                            {isLegacyPrice && (
                              <div className="text-[10px] font-sans text-amber-800">
                                {t.stock.legacyPriceNote}
                              </div>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-xs whitespace-nowrap">
                            {status === 'expired' ? (
                              <span className="inline-flex items-center gap-1.5 font-bold text-red-800">
                                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                                <span>{t.stock.statusExpiredBlocked}</span>
                              </span>
                            ) : status === 'lowOrExpiring' ? (
                              <div className="space-y-0.5 font-bold text-orange-800">
                                {isLowStock && (
                                  <div className="inline-flex items-center gap-1.5">
                                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                                    <span>{t.stock.statusLowStock}</span>
                                  </div>
                                )}
                                {isExpiringSoon && (
                                  <div className="flex items-center gap-1.5">
                                    <Clock className="h-3.5 w-3.5 shrink-0" />
                                    <span>{t.stock.statusExpiring}</span>
                                  </div>
                                )}
                              </div>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-800">
                                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                                <span>{t.stock.statusHealthy}</span>
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-5 text-end whitespace-nowrap">
                            <div className="inline-flex items-center gap-1">
                              {med && (
                                <button
                                  type="button"
                                  onClick={() => setHistoryMedicineId(med.id)}
                                  className="p-2 rounded-lg text-slate-600 hover:text-emerald-800 hover:bg-white/80 transition-colors cursor-pointer"
                                  title={t.stock.viewMedicineHistory}
                                >
                                  <History className="h-4 w-4" />
                                </button>
                              )}
                              {isExpired && batch.quantity > 0 && (
                                <button
                                  type="button"
                                  onClick={() => setActivePage('expired')}
                                  className="p-2 rounded-lg text-red-700 hover:bg-red-200/60 transition-colors cursor-pointer"
                                  title={t.expired.manageExpiredAction}
                                >
                                  <ArchiveX className="h-4 w-4" />
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => openEditBatchModal(batch)}
                                className={`p-2 rounded-lg transition-colors cursor-pointer ${
                                  status === 'expired'
                                    ? 'text-red-700 hover:bg-red-200/60'
                                    : status === 'lowOrExpiring'
                                    ? 'text-orange-700 hover:bg-orange-200/60'
                                    : 'text-slate-600 hover:text-emerald-800 hover:bg-white/80'
                                }`}
                                title={t.common.edit}
                              >
                                <Edit3 className="h-4 w-4" />
                              </button>
                              {hasLinkedHistory ? (
                                <button
                                  type="button"
                                  onClick={() => deleteStockBatch(batch.id)}
                                  className="p-2 rounded-lg text-slate-400 hover:bg-slate-200/40 transition-colors cursor-not-allowed"
                                  title={t.stock.historicalBatchLocked}
                                >
                                  <Lock className="h-4 w-4" />
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (window.confirm(t.stock.removeBatchConfirm)) {
                                      deleteStockBatch(batch.id);
                                    }
                                  }}
                                  className="p-2 rounded-lg text-slate-500 hover:text-red-700 hover:bg-red-100/70 transition-colors cursor-pointer"
                                  title={t.common.delete}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      ) : (
        /* Archived Batches Table (quantity === 0, preserved permanently) */
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          {filteredArchivedBatches.length === 0 ? (
            <div className="py-12 px-6 text-center text-sm text-slate-500">
              {archivedBatches.length === 0 ? t.stock.noArchivedBatches : t.common.noResults}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/90 text-xs font-semibold text-slate-600 whitespace-nowrap">
                    <th className="py-3 px-5 text-start">{t.stock.batchNumber}</th>
                    <th className="py-3 px-4 text-start">{t.stock.medicine}</th>
                    <th className="py-3 px-4 text-start">{t.stock.supplier}</th>
                    <th className="py-3 px-4 text-start">{t.stock.expiryDate}</th>
                    <th className="py-3 px-4 text-end">{t.stock.originalLabel}</th>
                    <th className="py-3 px-4 text-end">{t.stock.soldQtyLabel}</th>
                    <th className="py-3 px-4 text-end">{t.stock.returnedDisposedLabel}</th>
                    <th className="py-3 px-4 text-end">{t.medicines.purchasePrice}</th>
                    <th className="py-3 px-4 text-end">{t.stock.batchSalePrice}</th>
                    <th className="py-3 px-4 text-start">{t.common.status}</th>
                    <th className="py-3 px-5 text-end">{t.common.actions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredArchivedBatches.map((batch) => {
                    const med = medicines.find((m) => m.id === batch.medicineId);
                    const sup = suppliers.find((s) => s.id === batch.supplierId);
                    const perf = batchPerformanceById.get(batch.id);
                    const isExpired = daysUntilExpiry(batch.expiryDate) <= 0;
                    const soldQty = perf?.netSoldQty ?? 0;
                    const retDispQty =
                      (perf?.supplierReturnedQty ?? 0) + (perf?.disposedQty ?? 0);
                    const displayedSalePrice = batch.salePrice ?? med?.salePrice ?? 0;

                    return (
                      <tr
                        key={batch.id}
                        className="bg-slate-50/75 hover:bg-slate-100/80 transition-colors"
                      >
                        <td className="py-3.5 px-5 border-s-4 border-s-slate-400 font-mono tabular-nums text-xs font-semibold text-slate-800 whitespace-nowrap">
                          <span dir="ltr">{batch.batchNumber}</span>
                        </td>
                        <td className="py-3.5 px-4">
                          {med ? (
                            <button
                              type="button"
                              onClick={() => setHistoryMedicineId(med.id)}
                              className="font-semibold text-slate-800 hover:text-emerald-700 hover:underline text-start cursor-pointer"
                            >
                              {med.name}
                            </button>
                          ) : (
                            <div className="font-semibold text-slate-800">—</div>
                          )}
                          <div className="text-xs font-mono tabular-nums text-slate-500 whitespace-nowrap">
                            {med?.barcode && (
                              <>
                                <span dir="ltr">{med.barcode}</span> ·{' '}
                              </>
                            )}
                            {t.stock.entryDate}: {formatDate(batch.entryDate, language)}
                            {batch.archivedAt && (
                              <>
                                {' '}
                                · {t.stock.archivedAtLabel}:{' '}
                                {formatDate(batch.archivedAt.slice(0, 10), language)}
                              </>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-slate-600">
                          {sup?.name ?? '—'}
                        </td>
                        <td className="py-3.5 px-4 font-mono tabular-nums text-xs text-slate-700 whitespace-nowrap">
                          {formatDate(batch.expiryDate, language)}
                        </td>
                        <td className="py-3.5 px-4 text-end font-mono tabular-nums text-xs font-semibold text-slate-800">
                          <span dir="ltr">{batch.initialQuantity}</span>
                        </td>
                        <td className="py-3.5 px-4 text-end font-mono tabular-nums text-xs font-semibold text-emerald-800">
                          <span dir="ltr">{soldQty}</span>
                        </td>
                        <td className="py-3.5 px-4 text-end font-mono tabular-nums text-xs text-slate-600">
                          <span dir="ltr">{retDispQty}</span>
                        </td>
                        <td className="py-3.5 px-4 text-end font-mono tabular-nums text-xs text-slate-600 whitespace-nowrap">
                          <span dir="ltr">{formatCurrency(batch.unitCost)}</span>
                        </td>
                        <td className="py-3.5 px-4 text-end font-mono tabular-nums text-xs font-semibold text-slate-800 whitespace-nowrap">
                          <span dir="ltr">{formatCurrency(displayedSalePrice)}</span>
                        </td>
                        <td className="py-3.5 px-4 text-xs whitespace-nowrap">
                          <span
                            className={`font-semibold ${
                              isExpired ? 'text-red-800' : 'text-slate-600'
                            }`}
                          >
                            {isExpired
                              ? t.stock.archivedStatusSettled
                              : t.stock.archivedStatusDepleted}
                          </span>
                        </td>
                        <td className="py-3.5 px-5 text-end whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            {med && (
                              <button
                                type="button"
                                onClick={() => setHistoryMedicineId(med.id)}
                                className="p-2 rounded-lg text-slate-600 hover:text-emerald-800 hover:bg-white transition-colors cursor-pointer"
                                title={t.stock.viewMedicineHistory}
                              >
                                <History className="h-4 w-4" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => deleteStockBatch(batch.id)}
                              className="p-2 rounded-lg text-slate-400 cursor-not-allowed"
                              title={t.stock.historicalBatchLocked}
                            >
                              <Lock className="h-4 w-4" />
                            </button>
                          </div>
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

      {/* Smart Stock Entry Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full max-h-[92vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-900">{t.stock.addEntry}</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-5">
              {/* Step 1: Autocomplete / Barcode Scanner Medicine Search */}
              {!selectedMedicine ? (
                <div className="space-y-2" ref={dropdownContainerRef}>
                  <div className="flex items-center justify-between gap-2">
                    <label className="block text-xs font-semibold text-slate-700">
                      {t.stock.medicine}
                    </label>
                    <button
                      type="button"
                      onClick={openNewMedicineModal}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer whitespace-nowrap"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>{t.stock.addNewMedicineBtn}</span>
                    </button>
                  </div>

                  <div className="relative">
                    <Barcode className="h-4 w-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5" />
                    <input
                      ref={searchInputRef}
                      type="text"
                      value={medSearch}
                      onFocus={() => setDropdownOpen(true)}
                      onChange={(e) => {
                        setMedSearch(e.target.value);
                        setDropdownOpen(true);
                        setHighlightedIdx(0);
                      }}
                      onKeyDown={handleAutocompleteKeyDown}
                      placeholder={t.stock.searchMedicinePlaceholder}
                      className="w-full ps-10 pe-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />

                    {dropdownOpen && (
                      <div className="absolute z-20 mt-1.5 w-full bg-white border border-slate-200 rounded-xl shadow-lg max-h-64 overflow-y-auto">
                        {autocompleteMatches.length === 0 ? (
                          <div className="p-4 text-center space-y-2.5">
                            <p className="text-xs text-slate-500">
                              {t.stock.medicineNotFound}
                            </p>
                            <button
                              type="button"
                              onClick={openNewMedicineModal}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
                            >
                              <Plus className="h-3.5 w-3.5" />
                              <span>{t.stock.addNewMedicineBtn}</span>
                            </button>
                          </div>
                        ) : (
                          <ul className="divide-y divide-slate-100">
                            {autocompleteMatches.map((med, idx) => {
                              const validStock = getValidStock(med.id);
                              const prevBatch = getLatestBatchForMedicine(med.id);
                              const displayRefPrice = prevBatch?.salePrice ?? med.salePrice;
                              const isHighlighted = idx === highlightedIdx;
                              return (
                                <li key={med.id}>
                                  <button
                                    type="button"
                                    onMouseEnter={() => setHighlightedIdx(idx)}
                                    onClick={() => selectMedicine(med)}
                                    className={`w-full px-4 py-2.5 text-start flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                                      isHighlighted ? 'bg-emerald-50' : 'hover:bg-slate-50'
                                    }`}
                                  >
                                    <div className="min-w-0">
                                      <p className="text-sm font-semibold text-slate-900 truncate">
                                        {med.name}
                                      </p>
                                      <p className="text-xs text-slate-500 truncate">
                                        <span dir="ltr" className="font-mono">
                                          {med.barcode}
                                        </span>{' '}
                                        · {med.activeIngredient} · {med.dosage}
                                      </p>
                                    </div>
                                    <div className="text-end shrink-0 text-xs font-mono tabular-nums">
                                      <div className="font-semibold text-emerald-800" dir="ltr">
                                        {formatCurrency(displayRefPrice)}
                                      </div>
                                      <div className="text-slate-500">
                                        <span dir="ltr">{validStock}</span> {t.common.units}
                                      </div>
                                    </div>
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </div>
                    )}
                  </div>

                  <p className="text-[11px] text-slate-400">{t.stock.barcodeScannerHint}</p>
                </div>
              ) : (
                /* Step 2: Read-Only Selected Medicine Summary */
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                      <Lock className="h-3.5 w-3.5 text-emerald-700" />
                      <span>{t.stock.selectedMedicineDetails}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedMedicineId('');
                        setTimeout(() => searchInputRef.current?.focus(), 30);
                      }}
                      className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer whitespace-nowrap"
                    >
                      {t.stock.changeMedicine}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div>
                      <span className="block text-slate-500">{t.medicines.name}</span>
                      <span className="font-semibold text-slate-900">{selectedMedicine.name}</span>
                    </div>
                    <div>
                      <span className="block text-slate-500">{t.medicines.barcode}</span>
                      <span dir="ltr" className="font-mono tabular-nums font-medium text-slate-900">
                        {selectedMedicine.barcode}
                      </span>
                    </div>
                    <div>
                      <span className="block text-slate-500">{t.medicines.activeIngredient}</span>
                      <span className="font-medium text-slate-900">
                        {selectedMedicine.activeIngredient}
                      </span>
                    </div>
                    <div>
                      <span className="block text-slate-500">{t.medicines.dosageForm}</span>
                      <span className="font-medium text-slate-900">
                        {selectedMedicine.dosage} · {selectedMedicine.form}
                      </span>
                    </div>
                    <div>
                      <span className="block text-slate-500">{t.medicines.category}</span>
                      <span className="font-medium text-slate-900">
                        {t.categories[selectedMedicine.category]}
                      </span>
                    </div>
                    <div>
                      <span className="block text-slate-500">{t.medicines.prescription}</span>
                      <span className="font-medium text-slate-900">
                        {selectedMedicine.requiresPrescription
                          ? t.medicines.rxRequired
                          : t.medicines.otc}
                      </span>
                    </div>
                    <div>
                      <span className="block text-slate-500">{t.stock.latestBatchRef}</span>
                      <span dir="ltr" className="font-mono tabular-nums font-bold text-emerald-800">
                        {formatCurrency(
                          latestSelectedBatch?.salePrice ?? selectedMedicine.salePrice
                        )}
                      </span>
                    </div>
                    <div>
                      <span className="block text-slate-500">{t.medicines.stock}</span>
                      <span dir="ltr" className="font-mono tabular-nums font-medium text-slate-900">
                        {getValidStock(selectedMedicine.id)} {t.common.units}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 3: New Batch Inputs (only batch-specific fields) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.stock.batchNumber}
                  </label>
                  <input
                    ref={batchInputRef}
                    type="text"
                    required
                    value={batchNumber}
                    onChange={(e) => setBatchNumber(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.stock.expiryDate}
                  </label>
                  <input
                    type="date"
                    required
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.stock.quantity}
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    required
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.stock.supplier}
                  </label>
                  <select
                    required
                    value={supplierId}
                    onChange={(e) => setSupplierId(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  >
                    <option value="">{t.stock.selectSupplier}</option>
                    {suppliers.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.medicines.purchasePrice} ({t.common.currencySymbol})
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={unitCost}
                    onChange={(e) => setUnitCost(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.stock.batchSalePrice} ({t.common.currencySymbol})
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={batchSalePrice}
                    onChange={(e) => setBatchSalePrice(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
              </div>

              {selectedMedicine && (
                <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-3.5 py-2.5 text-[11px] text-slate-600 space-y-0.5">
                  <p>{t.stock.previousBatchSuggested}</p>
                  <p className="text-slate-500">{t.stock.olderBatchesUnchangedHint}</p>
                </div>
              )}

              {formError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                  {formError}
                </div>
              )}

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold cursor-pointer"
                >
                  {t.common.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Independent Edit Batch Modal */}
      {editingBatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full max-h-[92vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-lg font-bold text-slate-900">{t.stock.editBatchTitle}</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {medicines.find((m) => m.id === editingBatch.medicineId)?.name ?? '—'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingBatch(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveBatchEdit} className="mt-5 space-y-4">
              <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-3.5 py-2.5 text-xs text-slate-600">
                {t.stock.editBatchHint}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.stock.batchNumber}
                  </label>
                  <input
                    type="text"
                    required
                    value={editDraft.batchNumber}
                    onChange={(e) =>
                      setEditDraft({ ...editDraft, batchNumber: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.stock.expiryDate}
                  </label>
                  <input
                    type="date"
                    required
                    value={editDraft.expiryDate}
                    onChange={(e) =>
                      setEditDraft({ ...editDraft, expiryDate: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.stock.remaining}
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    required
                    value={editDraft.quantity}
                    onChange={(e) =>
                      setEditDraft({ ...editDraft, quantity: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.stock.supplier}
                  </label>
                  <select
                    required
                    value={editDraft.supplierId}
                    onChange={(e) =>
                      setEditDraft({ ...editDraft, supplierId: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  >
                    {suppliers.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.medicines.purchasePrice} ({t.common.currencySymbol})
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={editDraft.unitCost}
                    onChange={(e) =>
                      setEditDraft({ ...editDraft, unitCost: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.stock.batchSalePrice} ({t.common.currencySymbol})
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={editDraft.salePrice}
                    onChange={(e) =>
                      setEditDraft({ ...editDraft, salePrice: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
              </div>

              {editError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                  {editError}
                </div>
              )}

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingBatch(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold cursor-pointer"
                >
                  {t.common.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Inline Add New Medicine Sub-Modal */}
      {newMedModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/50">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-900">{t.medicines.addMedicine}</h3>
              <button
                type="button"
                onClick={() => setNewMedModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateNewMedicine} className="mt-5 space-y-4">
              {newMedError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                  {newMedError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.medicines.name}
                  </label>
                  <input
                    type="text"
                    required
                    value={newMedDraft.name}
                    onChange={(e) => setNewMedDraft({ ...newMedDraft, name: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.medicines.barcode}
                  </label>
                  <input
                    type="text"
                    required
                    value={newMedDraft.barcode}
                    onChange={(e) => setNewMedDraft({ ...newMedDraft, barcode: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.medicines.activeIngredient}
                  </label>
                  <input
                    type="text"
                    required
                    value={newMedDraft.activeIngredient}
                    onChange={(e) =>
                      setNewMedDraft({ ...newMedDraft, activeIngredient: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.medicines.category}
                  </label>
                  <select
                    value={newMedDraft.category}
                    onChange={(e) =>
                      setNewMedDraft({
                        ...newMedDraft,
                        category: e.target.value as MedicineCategory,
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {t.categories[cat]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.medicines.dosage}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="500 mg"
                    value={newMedDraft.dosage}
                    onChange={(e) => setNewMedDraft({ ...newMedDraft, dosage: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.medicines.form}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="20 Tablet"
                    value={newMedDraft.form}
                    onChange={(e) => setNewMedDraft({ ...newMedDraft, form: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.medicines.manufacturer}
                  </label>
                  <input
                    type="text"
                    required
                    value={newMedDraft.manufacturer}
                    onChange={(e) =>
                      setNewMedDraft({ ...newMedDraft, manufacturer: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.medicines.shelf}
                  </label>
                  <input
                    type="text"
                    value={newMedDraft.shelfLocation}
                    onChange={(e) =>
                      setNewMedDraft({ ...newMedDraft, shelfLocation: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.medicines.purchasePrice} ({t.common.currencySymbol})
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={newMedDraft.purchasePrice}
                    onChange={(e) =>
                      setNewMedDraft({ ...newMedDraft, purchasePrice: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.medicines.salePrice} ({t.common.currencySymbol})
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={newMedDraft.salePrice}
                    onChange={(e) =>
                      setNewMedDraft({ ...newMedDraft, salePrice: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.medicines.minStock}
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={newMedDraft.minStock}
                    onChange={(e) =>
                      setNewMedDraft({ ...newMedDraft, minStock: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center gap-2.5 text-sm font-medium text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newMedDraft.requiresPrescription}
                      onChange={(e) =>
                        setNewMedDraft({
                          ...newMedDraft,
                          requiresPrescription: e.target.checked,
                        })
                      }
                      className="h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
                    />
                    <span>{t.medicines.rxRequired}</span>
                  </label>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setNewMedModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold cursor-pointer"
                >
                  {t.common.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
