import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  FileCheck2,
  History,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { usePharmacy } from '../context/PharmacyContext';
import { formatCurrency } from '../i18n';
import { Medicine, MedicineCategory } from '../types';

const CATEGORIES: MedicineCategory[] = [
  'analgesic',
  'antibiotic',
  'cardiovascular',
  'gastrointestinal',
  'respiratory',
  'vitamin',
];

interface MedicineFormState {
  id?: string;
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
  initialQty: string;
  initialBatchNo: string;
  initialExpiry: string;
  supplierId: string;
}

export const MedicinesPage: React.FC = () => {
  const {
    t,
    medicines,
    suppliers,
    getMedicineAvailabilityInfo,
    setHistoryMedicineId,
    saveMedicine,
    deleteMedicine,
  } = usePharmacy();

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | MedicineCategory>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Medicine | null>(null);

  const defaultExpiry = () => {
    const d = new Date();
    d.setFullYear(d.getFullYear() + 1);
    return d.toISOString().slice(0, 10);
  };

  const emptyForm = (): MedicineFormState => ({
    barcode: `8699${Math.floor(100000000 + Math.random() * 899999999)}`,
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
    initialQty: '20',
    initialBatchNo: `PRT-${Math.floor(1000 + Math.random() * 8999)}`,
    initialExpiry: defaultExpiry(),
    supplierId: suppliers[0]?.id ?? 'sup-1',
  });

  const [form, setForm] = useState<MedicineFormState>(emptyForm);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return medicines.filter((m) => {
      const matchesCat = selectedCategory === 'all' || m.category === selectedCategory;
      const matchesQuery =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.barcode.toLowerCase().includes(q) ||
        m.activeIngredient.toLowerCase().includes(q) ||
        m.manufacturer.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [medicines, query, selectedCategory]);

  const openAdd = () => {
    setFormError('');
    setForm(emptyForm());
    setModalOpen(true);
  };

  const openEdit = (med: Medicine) => {
    setFormError('');
    setForm({
      id: med.id,
      barcode: med.barcode,
      name: med.name,
      activeIngredient: med.activeIngredient,
      dosage: med.dosage,
      form: med.form,
      manufacturer: med.manufacturer,
      category: med.category,
      purchasePrice: String(med.purchasePrice),
      salePrice: String(med.salePrice),
      minStock: String(med.minStock),
      requiresPrescription: med.requiresPrescription,
      shelfLocation: med.shelfLocation,
      initialQty: '0',
      initialBatchNo: '',
      initialExpiry: defaultExpiry(),
      supplierId: suppliers[0]?.id ?? 'sup-1',
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    const purchase = Number(form.purchasePrice);
    const sale = Number(form.salePrice);
    const minStock = Math.max(0, Math.floor(Number(form.minStock) || 0));

    if (Number.isNaN(purchase) || Number.isNaN(sale) || purchase < 0 || sale < 0) {
      setFormError(t.medicines.invalidPrice);
      return;
    }

    const payload = {
      id: form.id,
      barcode: form.barcode.trim(),
      name: form.name.trim(),
      activeIngredient: form.activeIngredient.trim(),
      dosage: form.dosage.trim(),
      form: form.form.trim(),
      manufacturer: form.manufacturer.trim(),
      category: form.category,
      purchasePrice: purchase,
      salePrice: sale,
      minStock,
      requiresPrescription: form.requiresPrescription,
      shelfLocation: form.shelfLocation.trim() || 'A-01',
    };

    const result =
      !form.id && Number(form.initialQty) > 0
        ? saveMedicine(payload, {
            batchNumber: form.initialBatchNo.trim() || `PRT-${Date.now().toString().slice(-4)}`,
            expiryDate: form.initialExpiry,
            quantity: Math.floor(Number(form.initialQty)),
            supplierId: form.supplierId,
          })
        : saveMedicine(payload);

    if (!result.ok) {
      setFormError(result.error ?? t.common.requiredField);
      return;
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {t.medicines.title}
          </h1>
          <p className="mt-1 text-sm text-slate-500">{t.medicines.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>{t.medicines.addMedicine}</span>
        </button>
      </div>

      {/* Search & Category Filter */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
        <div className="relative">
          <Search className="h-4 w-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.medicines.searchPlaceholder}
            className="w-full ps-10 pe-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-emerald-700 text-white'
                : 'bg-slate-100 text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.common.all}
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-emerald-700 text-white'
                  : 'bg-slate-100 text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.categories[cat]}
            </button>
          ))}
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-12 px-6 text-center space-y-3">
            <p className="text-sm text-slate-500">{t.common.noResults}</p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedCategory('all');
              }}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              {t.common.resetFilters}
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500 whitespace-nowrap">
                  <th className="py-3 px-5 text-start">{t.medicines.barcode}</th>
                  <th className="py-3 px-4 text-start">{t.medicines.name}</th>
                  <th className="py-3 px-4 text-start">{t.medicines.category}</th>
                  <th className="py-3 px-4 text-start">{t.medicines.prescription}</th>
                  <th className="py-3 px-4 text-end">{t.medicines.purchasePrice}</th>
                  <th className="py-3 px-4 text-end">{t.medicines.salePrice}</th>
                  <th className="py-3 px-4 text-end">{t.medicines.stock}</th>
                  <th className="py-3 px-4 text-start">{t.medicines.availabilityStatus}</th>
                  <th className="py-3 px-5 text-end">{t.common.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((med) => {
                  const avail = getMedicineAvailabilityInfo(med.id);
                  const isOut = avail.status === 'out_of_stock';
                  const isLow = avail.status === 'low_stock';
                  return (
                    <tr
                      key={med.id}
                      className={`transition-colors ${
                        isOut
                          ? 'bg-slate-100/75 hover:bg-slate-200/60'
                          : 'hover:bg-slate-50/70'
                      }`}
                    >
                      <td className="py-3.5 px-5 font-mono tabular-nums text-xs text-slate-600 whitespace-nowrap">
                        <span dir="ltr">{med.barcode}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <button
                          type="button"
                          onClick={() => setHistoryMedicineId(med.id)}
                          className="font-semibold text-slate-900 hover:text-emerald-700 hover:underline text-start cursor-pointer"
                        >
                          {med.name}
                        </button>
                        <div className="text-xs text-slate-500 mt-0.5">
                          {med.activeIngredient} · {med.dosage} · {med.form} ·{' '}
                          <span dir="ltr" className="font-mono">
                            {med.shelfLocation}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600">
                        {t.categories[med.category]}
                      </td>
                      <td className="py-3.5 px-4 text-xs whitespace-nowrap">
                        {med.requiresPrescription ? (
                          <span className="inline-flex items-center gap-1.5 font-medium text-amber-800">
                            <FileCheck2 className="h-3.5 w-3.5 text-amber-600" />
                            <span>{t.medicines.rxRequired}</span>
                          </span>
                        ) : (
                          <span className="text-slate-500">{t.medicines.otc}</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-end font-mono tabular-nums text-slate-600 whitespace-nowrap">
                        <span dir="ltr">{formatCurrency(med.purchasePrice)}</span>
                      </td>
                      <td className="py-3.5 px-4 text-end font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                        <span dir="ltr">{formatCurrency(med.salePrice)}</span>
                      </td>
                      <td className="py-3.5 px-4 text-end font-mono tabular-nums whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 font-semibold ${
                            isOut
                              ? 'text-slate-600'
                              : isLow
                              ? 'text-amber-700'
                              : 'text-emerald-700'
                          }`}
                        >
                          {isLow && <AlertCircle className="h-3.5 w-3.5" />}
                          <span dir="ltr">
                            {avail.validStock} / {med.minStock}
                          </span>
                        </span>
                        {avail.expiredStock > 0 && (
                          <div className="text-[11px] font-sans text-red-700">
                            <span dir="ltr" className="font-mono">
                              {avail.expiredStock}
                            </span>{' '}
                            {t.medicines.expiredUnitsNote}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-xs whitespace-nowrap">
                        {isOut ? (
                          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-600">
                            <span className="h-2 w-2 rounded-full bg-slate-500 shrink-0" />
                            <span>{t.medicines.statusOutOfStock}</span>
                          </span>
                        ) : isLow ? (
                          <span className="inline-flex items-center gap-1.5 font-semibold text-amber-700">
                            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                            <span>{t.medicines.statusLowStock}</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                            <span>{t.medicines.statusInStock}</span>
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-5 text-end whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setHistoryMedicineId(med.id)}
                            className="p-2 rounded-lg text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 transition-colors cursor-pointer"
                            title={t.medicines.viewHistory}
                          >
                            <History className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEdit(med)}
                            className="p-2 rounded-lg text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 transition-colors cursor-pointer"
                            title={t.common.edit}
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(med)}
                            className="p-2 rounded-lg text-slate-500 hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
                            title={t.common.delete}
                          >
                            <Trash2 className="h-4 w-4" />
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

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-900">
                {form.id ? t.medicines.editMedicine : t.medicines.addMedicine}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {formError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                  {formError}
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
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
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
                    value={form.barcode}
                    onChange={(e) => setForm({ ...form, barcode: e.target.value })}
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
                    value={form.activeIngredient}
                    onChange={(e) => setForm({ ...form, activeIngredient: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.medicines.category}
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value as MedicineCategory })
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
                    value={form.dosage}
                    onChange={(e) => setForm({ ...form, dosage: e.target.value })}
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
                    value={form.form}
                    onChange={(e) => setForm({ ...form, form: e.target.value })}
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
                    value={form.manufacturer}
                    onChange={(e) => setForm({ ...form, manufacturer: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.medicines.shelf}
                  </label>
                  <input
                    type="text"
                    value={form.shelfLocation}
                    onChange={(e) => setForm({ ...form, shelfLocation: e.target.value })}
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
                    value={form.purchasePrice}
                    onChange={(e) => setForm({ ...form, purchasePrice: e.target.value })}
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
                    min="0"
                    required
                    value={form.salePrice}
                    onChange={(e) => setForm({ ...form, salePrice: e.target.value })}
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
                    value={form.minStock}
                    onChange={(e) => setForm({ ...form, minStock: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center gap-2.5 text-sm font-medium text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.requiresPrescription}
                      onChange={(e) =>
                        setForm({ ...form, requiresPrescription: e.target.checked })
                      }
                      className="h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
                    />
                    <span>{t.medicines.rxRequired}</span>
                  </label>
                </div>
              </div>

              {!form.id && (
                <div className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t.medicines.initialBatchQty}
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={form.initialQty}
                      onChange={(e) => setForm({ ...form, initialQty: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t.medicines.initialBatchNo}
                    </label>
                    <input
                      type="text"
                      value={form.initialBatchNo}
                      onChange={(e) => setForm({ ...form, initialBatchNo: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t.medicines.initialExpiry}
                    </label>
                    <input
                      type="date"
                      value={form.initialExpiry}
                      onChange={(e) => setForm({ ...form, initialExpiry: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t.stock.supplier}
                    </label>
                    <select
                      value={form.supplierId}
                      onChange={(e) => setForm({ ...form, supplierId: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    >
                      {suppliers.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>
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

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-bold text-slate-900">
              {t.medicines.deleteConfirmTitle}
            </h3>
            <p className="text-sm text-slate-600">
              {t.medicines.deleteConfirmDesc}{' '}
              <span className="font-semibold text-slate-900">({deleteTarget.name})</span>
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                {t.common.cancel}
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteMedicine(deleteTarget.id);
                  setDeleteTarget(null);
                }}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold cursor-pointer"
              >
                {t.common.delete}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
