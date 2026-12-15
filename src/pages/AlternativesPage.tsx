import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  CheckCircle2,
  Search,
  ShieldAlert,
  ShoppingCart,
} from 'lucide-react';
import { usePharmacy } from '../context/PharmacyContext';
import { formatCurrency } from '../i18n';
import { Medicine } from '../types';

export const AlternativesPage: React.FC = () => {
  const {
    t,
    medicines,
    getValidStock,
    addToCart,
    setActivePage,
    pushToast,
  } = usePharmacy();

  const [query, setQuery] = useState('');
  const [pharmacistConfirmed, setPharmacistConfirmed] = useState(false);

  // Group medicines sharing activeIngredient + dosage
  const equivalentGroups = useMemo(() => {
    const map = new Map<string, Medicine[]>();
    for (const med of medicines) {
      const key = `${med.activeIngredient.trim().toLowerCase()}__${med.dosage
        .trim()
        .toLowerCase()}`;
      const list = map.get(key) ?? [];
      list.push(med);
      map.set(key, list);
    }

    const q = query.trim().toLowerCase();
    return Array.from(map.entries())
      .filter(([, group]) => group.length > 1)
      .map(([key, group]) => ({
        key,
        activeIngredient: group[0].activeIngredient,
        dosage: group[0].dosage,
        category: group[0].category,
        items: group,
      }))
      .filter((group) => {
        if (!q) return true;
        return (
          group.activeIngredient.toLowerCase().includes(q) ||
          group.items.some(
            (m) =>
              m.name.toLowerCase().includes(q) || m.barcode.toLowerCase().includes(q)
          )
        );
      });
  }, [medicines, query]);

  const handleSubstituteAdd = (med: Medicine, groupItems: Medicine[]) => {
    if (!pharmacistConfirmed) {
      pushToast('warning', t.alternatives.confirmationRequiredToast);
      return;
    }
    const reference =
      groupItems.find((item) => item.id !== med.id && getValidStock(item.id) === 0) ??
      groupItems.find((item) => item.id !== med.id);

    const ok = addToCart(med.id, 1, {
      substitutedFrom: reference?.name ?? med.activeIngredient,
      pharmacistConfirmed: true,
    });
    if (ok) {
      pushToast('success', t.alternatives.addedToCartToast);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {t.alternatives.title}
          </h1>
          <p className="mt-1 text-sm text-slate-500">{t.alternatives.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => setActivePage('pos')}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ShoppingCart className="h-4 w-4 text-emerald-700" />
          <span>{t.nav.pos}</span>
        </button>
      </div>

      {/* Pharmacist Confirmation Warning Banner */}
      <section
        className={`rounded-2xl border p-5 transition-colors ${
          pharmacistConfirmed
            ? 'bg-emerald-50/70 border-emerald-200'
            : 'bg-amber-50/80 border-amber-200'
        }`}
      >
        <div className="flex items-start gap-3.5">
          {pharmacistConfirmed ? (
            <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
          ) : (
            <ShieldAlert className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
          )}
          <div className="space-y-2.5 flex-1">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <h2
                className={`text-sm font-bold ${
                  pharmacistConfirmed ? 'text-emerald-900' : 'text-amber-900'
                }`}
              >
                {t.alternatives.warningTitle}
              </h2>
              {pharmacistConfirmed && (
                <span className="text-xs font-semibold text-emerald-800">
                  {t.alternatives.pharmacistConfirmedBadge}
                </span>
              )}
            </div>
            <p
              className={`text-xs leading-relaxed ${
                pharmacistConfirmed ? 'text-emerald-800' : 'text-amber-900/90'
              }`}
            >
              {t.alternatives.warningBody}
            </p>
            <label className="inline-flex items-start gap-2.5 pt-1 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={pharmacistConfirmed}
                onChange={(e) => setPharmacistConfirmed(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-amber-400 text-emerald-700 focus:ring-emerald-600"
              />
              <span className="text-xs font-semibold text-slate-900">
                {t.alternatives.confirmCheckbox}
              </span>
            </label>
          </div>
        </div>
      </section>

      {/* Search */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4">
        <div className="relative max-w-md">
          <Search className="h-4 w-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.alternatives.searchPlaceholder}
            className="w-full ps-10 pe-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
        </div>
      </div>

      {/* Equivalent Groups */}
      {equivalentGroups.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl py-12 px-6 text-center text-sm text-slate-500">
          {t.alternatives.noEquivalents}
        </div>
      ) : (
        <div className="space-y-4">
          {equivalentGroups.map((group) => {
            const basePrice = group.items[0].salePrice;
            return (
              <section
                key={group.key}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden"
              >
                <div className="px-6 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-50/60">
                  <div className="flex items-center gap-2.5">
                    <ArrowLeftRight className="h-4 w-4 text-emerald-700 shrink-0" />
                    <h3 className="text-sm font-bold text-slate-900">
                      {group.activeIngredient} · {group.dosage}
                    </h3>
                  </div>
                  <span className="text-xs text-slate-500">
                    {t.categories[group.category]} · {group.items.length}{' '}
                    {t.alternatives.availableAlternatives.toLowerCase()}
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-100 text-xs font-semibold text-slate-500">
                        <th className="py-2.5 px-6 text-start">{t.medicines.name}</th>
                        <th className="py-2.5 px-4 text-start">{t.medicines.manufacturer}</th>
                        <th className="py-2.5 px-4 text-end">{t.medicines.salePrice}</th>
                        <th className="py-2.5 px-4 text-end">{t.alternatives.priceDiff}</th>
                        <th className="py-2.5 px-4 text-end">{t.medicines.stock}</th>
                        <th className="py-2.5 px-6 text-end">{t.common.actions}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {group.items.map((med) => {
                        const stock = getValidStock(med.id);
                        const diff = med.salePrice - basePrice;
                        const isOut = stock <= 0;

                        return (
                          <tr key={med.id} className="hover:bg-slate-50/70">
                            <td className="py-3.5 px-6">
                              <div className="font-semibold text-slate-900">{med.name}</div>
                              <div className="text-xs font-mono text-slate-500">
                                {med.barcode} · {med.form}
                              </div>
                            </td>
                            <td className="py-3.5 px-4 text-xs text-slate-600">
                              {med.manufacturer}
                            </td>
                            <td className="py-3.5 px-4 text-end font-mono tabular-nums font-semibold text-slate-900">
                              {formatCurrency(med.salePrice)}
                            </td>
                            <td className="py-3.5 px-4 text-end font-mono tabular-nums text-xs">
                              {diff === 0 ? (
                                <span className="text-slate-400">—</span>
                              ) : (
                                <span
                                  className={
                                    diff < 0 ? 'text-emerald-700 font-semibold' : 'text-slate-600'
                                  }
                                >
                                  {diff > 0 ? '+' : ''}
                                  {formatCurrency(diff)}
                                </span>
                              )}
                            </td>
                            <td className="py-3.5 px-4 text-end font-mono tabular-nums font-semibold">
                              {isOut ? (
                                <span className="inline-flex items-center gap-1 text-red-700 text-xs">
                                  <AlertTriangle className="h-3.5 w-3.5" />
                                  <span>0</span>
                                </span>
                              ) : (
                                <span className="text-emerald-700">
                                  {stock} {t.common.units}
                                </span>
                              )}
                            </td>
                            <td className="py-3.5 px-6 text-end">
                              <button
                                type="button"
                                disabled={isOut}
                                onClick={() => handleSubstituteAdd(med, group.items)}
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                                  isOut
                                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                    : pharmacistConfirmed
                                    ? 'bg-emerald-700 hover:bg-emerald-800 text-white cursor-pointer'
                                    : 'border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100 cursor-pointer'
                                }`}
                              >
                                <ShoppingCart className="h-3.5 w-3.5" />
                                <span>{t.alternatives.addSubstituteToCart}</span>
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};
