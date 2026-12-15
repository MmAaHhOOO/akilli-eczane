import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Banknote,
  CheckCircle2,
  CreditCard,
  Minus,
  Plus,
  Printer,
  Search,
  ShieldCheck,
  ShoppingCart,
  Trash2,
  X,
} from 'lucide-react';
import { usePharmacy } from '../context/PharmacyContext';
import { formatCurrency, formatDate, formatDateTime } from '../i18n';
import { MedicineCategory, PaymentMethod, Sale } from '../types';
import { getEligibleSortedBatches } from '../utils/batchAllocation';

const CATEGORIES: MedicineCategory[] = [
  'analgesic',
  'antibiotic',
  'cardiovascular',
  'gastrointestinal',
  'respiratory',
  'vitamin',
];

export const PosPage: React.FC = () => {
  const {
    language,
    t,
    medicines,
    batches,
    cart,
    getValidStock,
    batchPricingMode,
    setBatchPricingMode,
    getBatchSalePrice,
    previewFefoAllocations,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    completeSale,
    setActivePage,
    pushToast,
  } = usePharmacy();

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | MedicineCategory>('all');
  const [customerName, setCustomerName] = useState('');
  const [prescriptionNo, setPrescriptionNo] = useState('');
  const [discountPercent, setDiscountPercent] = useState('0');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [completedSale, setCompletedSale] = useState<Sale | null>(null);

  const filteredMedicines = useMemo(() => {
    const q = query.trim().toLowerCase();
    return medicines.filter((m) => {
      const catMatch = selectedCategory === 'all' || m.category === selectedCategory;
      const qMatch =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.barcode.toLowerCase().includes(q) ||
        m.activeIngredient.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  }, [medicines, query, selectedCategory]);

  const cartDetails = useMemo(() => {
    return cart
      .map((item) => {
        const med = medicines.find((m) => m.id === item.medicineId);
        if (!med) return null;
        const allocations = previewFefoAllocations(med.id, item.quantity);
        const lineTotal =
          allocations.length > 0
            ? Number(allocations.reduce((sum, a) => sum + a.subtotal, 0).toFixed(2))
            : Number((med.salePrice * item.quantity).toFixed(2));
        return {
          ...item,
          medicine: med,
          allocations,
          lineTotal,
          available: getValidStock(med.id),
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [cart, medicines, batches, batchPricingMode, getValidStock, previewFefoAllocations]);

  const subtotal = cartDetails.reduce((sum, item) => sum + item.lineTotal, 0);
  const discRate = Math.max(0, Math.min(50, Number(discountPercent) || 0));
  const discountAmount = subtotal * (discRate / 100);
  const grandTotal = subtotal - discountAmount;

  const handleCheckout = () => {
    const sale = completeSale({
      customerName,
      prescriptionNo,
      discountPercent: discRate,
      paymentMethod,
    });
    if (sale) {
      setCompletedSale(sale);
      setCustomerName('');
      setPrescriptionNo('');
      setDiscountPercent('0');
    }
  };

  const handleBarcodeEnter = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter') return;
    const q = query.trim().toLowerCase();
    if (!q) return;
    e.preventDefault();
    const exactBarcode = medicines.find((m) => m.barcode.toLowerCase() === q);
    const target = exactBarcode ?? (filteredMedicines.length === 1 ? filteredMedicines[0] : null);
    if (!target) {
      pushToast('warning', t.pos.barcodeNotFound);
      return;
    }
    const added = addToCart(target.id, 1);
    if (added) {
      setQuery('');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">{t.pos.title}</h1>
          <p className="mt-1 text-sm text-slate-500">{t.pos.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => setBatchPricingMode(!batchPricingMode)}
          title={t.stock.batchPricingModeDesc}
          className={`px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            batchPricingMode
              ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          {batchPricingMode ? t.stock.batchPricingModeOn : t.stock.batchPricingModeOff}
        </button>
      </div>

      {/* Configurable Demo Mode Disclaimer */}
      <div className="bg-white border border-slate-200 rounded-2xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-slate-800">{t.stock.batchPricingModeTitle}</span>
        <span className="text-slate-500">{t.stock.batchPricingModeDesc}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Medicine Catalog */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
            <div className="relative">
              <Search className="h-4 w-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleBarcodeEnter}
                placeholder={t.pos.searchPlaceholder}
                className="w-full ps-10 pe-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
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
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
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

          {filteredMedicines.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl py-12 px-6 text-center text-sm text-slate-500">
              {t.common.noResults}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {filteredMedicines.map((med) => {
                const stock = getValidStock(med.id);
                const inCart = cart.find((c) => c.medicineId === med.id)?.quantity ?? 0;
                const isOut = stock <= 0;

                const validBatches = getEligibleSortedBatches(batches, med.id);

                const nextPrice =
                  validBatches.length > 0
                    ? getBatchSalePrice(validBatches[0], med)
                    : med.salePrice;
                const batchPrices = validBatches.map((b) => getBatchSalePrice(b, med));
                const minPrice = batchPrices.length > 0 ? Math.min(...batchPrices) : med.salePrice;
                const maxPrice = batchPrices.length > 0 ? Math.max(...batchPrices) : med.salePrice;
                const hasMixedBatchPrices =
                  batchPricingMode && batchPrices.length > 1 && minPrice !== maxPrice;

                return (
                  <div
                    key={med.id}
                    className={`border rounded-2xl p-4 flex flex-col justify-between gap-3 transition-colors ${
                      inCart > 0
                        ? 'bg-white border-emerald-400'
                        : isOut
                        ? 'bg-slate-100/75 border-slate-200'
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3
                          className={`font-semibold text-sm leading-snug ${
                            isOut ? 'text-slate-700' : 'text-slate-900'
                          }`}
                        >
                          {med.name}
                        </h3>
                        <div className="text-end shrink-0">
                          <span
                            dir="ltr"
                            className={`font-mono tabular-nums font-bold text-sm block ${
                              isOut ? 'text-slate-500' : 'text-emerald-800'
                            }`}
                          >
                            {formatCurrency(nextPrice)}
                          </span>
                        </div>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        {med.activeIngredient} · {med.dosage} · {med.form}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500 font-mono tabular-nums">
                        <span dir="ltr">{med.barcode}</span>
                        <span aria-hidden="true">·</span>
                        <span dir="ltr">{med.shelfLocation}</span>
                        {med.requiresPrescription && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-sans font-medium text-amber-700">
                              {t.medicines.rxRequired}
                            </span>
                          </>
                        )}
                      </div>
                      {hasMixedBatchPrices && (
                        <p className="mt-1.5 text-[11px] text-slate-500">
                          {t.pos.batchPriceRange}:{' '}
                          <span dir="ltr" className="font-mono tabular-nums font-medium text-slate-700">
                            {formatCurrency(minPrice)} – {formatCurrency(maxPrice)}
                          </span>
                        </p>
                      )}
                    </div>

                    <div className="pt-2 border-t border-slate-200/70 flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-mono tabular-nums font-semibold ${
                          isOut
                            ? 'text-slate-600 font-sans'
                            : stock <= med.minStock
                            ? 'text-amber-700'
                            : 'text-emerald-700'
                        }`}
                      >
                        {isOut ? (
                          <>
                            <span className="h-2 w-2 rounded-full bg-slate-500 shrink-0" />
                            <span>{t.pos.outOfStock}</span>
                          </>
                        ) : (
                          <>
                            {t.pos.inStock}: <span dir="ltr">{stock}</span> {t.common.units}
                          </>
                        )}
                      </span>

                      {isOut ? (
                        <button
                          type="button"
                          onClick={() => setActivePage('alternatives')}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <ArrowLeftRight className="h-3.5 w-3.5" />
                          <span>{t.pos.viewAlternatives}</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => addToCart(med.id, 1)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>
                            {t.pos.addToCart}
                            {inCart > 0 ? ` (${inCart})` : ''}
                          </span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Interactive Cart & Checkout */}
        <aside className="lg:col-span-5 xl:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 sticky top-20 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <ShoppingCart className="h-4 w-4 text-emerald-700" />
              <h2 className="text-base font-bold text-slate-900">{t.pos.cartTitle}</h2>
            </div>
            {cart.length > 0 && (
              <button
                type="button"
                onClick={clearCart}
                className="text-xs font-medium text-red-600 hover:text-red-700 cursor-pointer"
              >
                {t.pos.clearCart}
              </button>
            )}
          </div>

          {cartDetails.length === 0 ? (
            <div className="py-10 text-center space-y-1.5">
              <p className="text-sm font-medium text-slate-600">{t.pos.emptyCart}</p>
              <p className="text-xs text-slate-400">{t.pos.emptyCartHint}</p>
            </div>
          ) : (
            <>
              <ul className="divide-y divide-slate-100 max-h-[340px] overflow-y-auto pe-1">
                {cartDetails.map((item) => {
                  const hasMultiBatch = item.allocations.length > 1;
                  const singleAlloc = item.allocations[0];
                  const hasDifferingBatchPrices =
                    new Set(item.allocations.map((a) => a.unitPrice)).size > 1;

                  return (
                    <li key={item.medicineId} className="py-3 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 truncate">
                            {item.medicine.name}
                          </p>
                          <p className="text-xs text-slate-500">
                            {hasMultiBatch ? (
                              <>
                                <span dir="ltr" className="font-mono tabular-nums">
                                  {item.quantity}
                                </span>{' '}
                                {t.common.units} ·{' '}
                                <span dir="ltr" className="font-mono tabular-nums">
                                  {item.allocations.length}
                                </span>{' '}
                                {t.pos.batchLabel}
                              </>
                            ) : (
                              <>
                                <span dir="ltr" className="font-mono tabular-nums">
                                  {formatCurrency(singleAlloc?.unitPrice ?? item.medicine.salePrice)}{' '}
                                  × {item.quantity}
                                </span>
                                {singleAlloc && (
                                  <>
                                    {' '}
                                    ·{' '}
                                    <span dir="ltr" className="font-mono">
                                      {singleAlloc.batchNumber}
                                    </span>
                                  </>
                                )}
                              </>
                            )}
                          </p>
                          {item.pharmacistConfirmed && item.substitutedFrom && (
                            <p className="text-[11px] font-medium text-emerald-700 mt-0.5">
                              {t.pos.substitutedTag}: {item.substitutedFrom}
                            </p>
                          )}
                          {item.quantity > item.available && (
                            <p className="text-[11px] font-semibold text-red-700 mt-0.5">
                              {item.available <= 0 ? t.pos.expiredOnlyWarning : t.pos.insufficientStock}
                            </p>
                          )}
                        </div>
                        <span
                          dir="ltr"
                          className="font-mono tabular-nums text-sm font-semibold text-slate-900 shrink-0"
                        >
                          {formatCurrency(item.lineTotal)}
                        </span>
                      </div>

                      {hasMultiBatch && (
                        <div className="rounded-lg bg-slate-50 border border-slate-200/80 px-2.5 py-2 space-y-1">
                          <p
                            className={`text-[11px] font-semibold ${
                              hasDifferingBatchPrices ? 'text-emerald-800' : 'text-slate-700'
                            }`}
                          >
                            {t.pos.multiBatchBreakdown}
                          </p>
                          {item.allocations.map((alloc) => (
                            <div
                              key={alloc.batchId}
                              className="flex items-center justify-between gap-2 text-[11px] text-slate-600"
                            >
                              <span className="truncate">
                                <span dir="ltr" className="font-mono font-medium text-slate-800">
                                  {alloc.batchNumber}
                                </span>{' '}
                                <span className="text-slate-400">
                                  ({formatDate(alloc.expiryDate, language)})
                                </span>
                              </span>
                              <span
                                dir="ltr"
                                className="font-mono tabular-nums shrink-0 text-slate-800"
                              >
                                {alloc.quantity} × {formatCurrency(alloc.unitPrice)} ={' '}
                                {formatCurrency(alloc.subtotal)}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="flex items-center justify-between">
                        <div className="inline-flex items-center border border-slate-200 rounded-lg">
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.medicineId, item.quantity - 1)}
                            className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-s-lg cursor-pointer"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span
                            dir="ltr"
                            className="px-3 text-xs font-mono tabular-nums font-semibold"
                          >
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.medicineId, item.quantity + 1)}
                            className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-e-lg cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFromCart(item.medicineId)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {/* Customer & Payment Inputs */}
              <div className="pt-3 border-t border-slate-100 space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.pos.customerName}
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder={t.pos.walkInCustomer}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t.pos.prescriptionNo}
                    </label>
                    <input
                      type="text"
                      value={prescriptionNo}
                      onChange={(e) => setPrescriptionNo(e.target.value)}
                      placeholder="RX-..."
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t.pos.discount}
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="50"
                      value={discountPercent}
                      onChange={(e) => setDiscountPercent(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {t.pos.paymentMethod}
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        ['cash', Banknote],
                        ['card', CreditCard],
                        ['sgk', ShieldCheck],
                      ] as [PaymentMethod, React.ComponentType<{ className?: string }>][]
                    ).map(([method, Icon]) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPaymentMethod(method)}
                        className={`flex flex-col items-center justify-center gap-1 py-2 px-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                          paymentMethod === method
                            ? 'border-emerald-600 bg-emerald-50 text-emerald-800 font-semibold'
                            : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                        <span className="truncate max-w-full">
                          {t.paymentMethods[method].split(' ')[0]}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Totals */}
              <div className="pt-3 border-t border-slate-100 space-y-1.5 text-sm">
                <div className="flex items-center justify-between text-slate-500">
                  <span>{t.pos.subtotal}</span>
                  <span dir="ltr" className="font-mono tabular-nums">
                    {formatCurrency(subtotal)}
                  </span>
                </div>
                {discRate > 0 && (
                  <div className="flex items-center justify-between text-amber-700">
                    <span>
                      {t.pos.discountAmount} (%{discRate})
                    </span>
                    <span dir="ltr" className="font-mono tabular-nums">
                      -{formatCurrency(discountAmount)}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between text-base font-bold text-slate-900 pt-1">
                  <span>{t.pos.grandTotal}</span>
                  <span dir="ltr" className="font-mono tabular-nums text-emerald-800">
                    {formatCurrency(grandTotal)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCheckout}
                className="w-full py-3 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {t.pos.completeSale}
              </button>

              <p className="text-[11px] text-slate-400 text-center leading-relaxed">
                {t.pos.fefoNotice}
              </p>
            </>
          )}
        </aside>
      </div>

      {/* Receipt Confirmation Modal */}
      {completedSale && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="h-6 w-6 text-emerald-700 shrink-0" />
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    {t.pos.saleSuccessTitle}
                  </h3>
                  <p className="text-xs font-mono text-slate-500">
                    {t.pos.receiptNumber}: <span dir="ltr">{completedSale.receiptNo}</span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCompletedSale(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-xs text-slate-600">{t.pos.saleSuccessDesc}</p>

            <div className="border-y border-slate-100 py-3 space-y-2 text-xs">
              <div className="flex justify-between text-slate-500">
                <span>{t.pos.customerName}</span>
                <span className="font-medium text-slate-900">{completedSale.customerName}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>{t.common.date}</span>
                <span className="font-mono tabular-nums text-slate-900">
                  {formatDateTime(completedSale.date, language)}
                </span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>{t.pos.paymentMethod}</span>
                <span className="font-medium text-slate-900">
                  {t.paymentMethods[completedSale.paymentMethod]}
                </span>
              </div>
            </div>

            <ul className="space-y-2.5 text-xs">
              {completedSale.items.map((item, idx) => {
                const allocs = item.allocations ?? [];
                return (
                  <li key={idx} className="space-y-1">
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-800 font-medium">
                        {item.medicineName}{' '}
                        <span dir="ltr" className="font-mono text-slate-500">
                          × {item.quantity}
                        </span>
                      </span>
                      <span
                        dir="ltr"
                        className="font-mono tabular-nums font-semibold text-slate-900 shrink-0"
                      >
                        {formatCurrency(item.subtotal)}
                      </span>
                    </div>

                    {allocs.length > 1 ? (
                      <div className="ps-3 border-s-2 border-emerald-200 space-y-0.5 text-[11px] text-slate-500">
                        {allocs.map((alloc) => (
                          <div key={alloc.batchId} className="flex justify-between gap-2">
                            <span>
                              {t.pos.batchLabel}{' '}
                              <span dir="ltr" className="font-mono text-slate-700">
                                {alloc.batchNumber}
                              </span>
                            </span>
                            <span dir="ltr" className="font-mono tabular-nums text-slate-700">
                              {alloc.quantity} × {formatCurrency(alloc.unitPrice)} ={' '}
                              {formatCurrency(alloc.subtotal)}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : allocs.length === 1 ? (
                      <div className="flex justify-between gap-2 text-[11px] text-slate-500 ps-3">
                        <span>
                          {t.pos.batchLabel}{' '}
                          <span dir="ltr" className="font-mono">
                            {allocs[0].batchNumber}
                          </span>
                        </span>
                        <span dir="ltr" className="font-mono tabular-nums">
                          {allocs[0].quantity} × {formatCurrency(allocs[0].unitPrice)}
                        </span>
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>

            <div className="pt-3 border-t border-slate-100 space-y-1.5">
              {completedSale.discountPercent > 0 && (
                <>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>{t.pos.subtotal}</span>
                    <span dir="ltr" className="font-mono tabular-nums">
                      {formatCurrency(completedSale.subtotal)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-amber-700">
                    <span>
                      {t.pos.discountAmount} (%{completedSale.discountPercent})
                    </span>
                    <span dir="ltr" className="font-mono tabular-nums">
                      -{formatCurrency(completedSale.subtotal - completedSale.totalAmount)}
                    </span>
                  </div>
                </>
              )}
              <div className="flex items-center justify-between text-base font-bold text-slate-900">
                <span>{t.pos.grandTotal}</span>
                <span dir="ltr" className="font-mono tabular-nums text-emerald-800">
                  {formatCurrency(completedSale.totalAmount)}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>{t.common.printReceipt}</span>
              </button>
              <button
                type="button"
                onClick={() => setCompletedSale(null)}
                className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
              >
                {t.common.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
