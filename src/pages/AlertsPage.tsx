import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  CheckCircle2,
  Clock,
  PackagePlus,
} from 'lucide-react';
import { daysUntilExpiry, usePharmacy } from '../context/PharmacyContext';
import { formatDate } from '../i18n';

type AlertFilter = 'all' | 'lowStock' | 'expiry';

export const AlertsPage: React.FC = () => {
  const {
    language,
    t,
    medicines,
    batches,
    getValidStock,
    setActivePage,
    setPreselectedStockMedicineId,
  } = usePharmacy();

  const [filter, setFilter] = useState<AlertFilter>('all');

  const lowStockAlerts = useMemo(() => {
    return medicines
      .map((m) => ({
        medicine: m,
        stock: getValidStock(m.id),
      }))
      .filter((item) => item.stock <= item.medicine.minStock)
      .sort((a, b) => a.stock - b.stock);
  }, [medicines, batches, getValidStock]);

  const expiryAlerts = useMemo(() => {
    return batches
      .filter((b) => b.quantity > 0 && daysUntilExpiry(b.expiryDate) <= 90)
      .map((b) => ({
        batch: b,
        medicine: medicines.find((m) => m.id === b.medicineId),
        days: daysUntilExpiry(b.expiryDate),
      }))
      .sort((a, b) => a.days - b.days);
  }, [batches, medicines]);

  const handleRestock = (medicineId: string) => {
    setPreselectedStockMedicineId(medicineId);
    setActivePage('stock');
  };

  const showLowStock = filter === 'all' || filter === 'lowStock';
  const showExpiry = filter === 'all' || filter === 'expiry';
  const visibleCount =
    (showLowStock ? lowStockAlerts.length : 0) + (showExpiry ? expiryAlerts.length : 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {t.alerts.title}
          </h1>
          <p className="mt-1 text-sm text-slate-500">{t.alerts.subtitle}</p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl self-start sm:self-auto">
          {(
            [
              ['all', t.alerts.filterAll],
              ['lowStock', t.alerts.filterLowStock],
              ['expiry', t.alerts.filterExpiry],
            ] as [AlertFilter, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                filter === key
                  ? 'bg-emerald-700 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {visibleCount === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl py-14 px-6 text-center space-y-2">
          <CheckCircle2 className="h-10 w-10 text-emerald-600 mx-auto" />
          <h2 className="text-base font-bold text-slate-900">{t.alerts.allClearTitle}</h2>
          <p className="text-sm text-slate-500">{t.alerts.allClearDesc}</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Low Stock Alerts */}
          {showLowStock && lowStockAlerts.length > 0 && (
            <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900">
                  {t.alerts.lowStockTitle}
                </h2>
                <span className="text-xs font-mono tabular-nums font-semibold text-amber-700">
                  {lowStockAlerts.length}
                </span>
              </div>

              <div className="divide-y divide-slate-100">
                {lowStockAlerts.map(({ medicine, stock }) => {
                  const isOut = stock === 0;
                  return (
                    <div
                      key={medicine.id}
                      className={`px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                        isOut ? 'bg-slate-50/80' : ''
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <span
                            className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                              isOut ? 'text-slate-600' : 'text-amber-700'
                            }`}
                          >
                            {isOut ? (
                              <span className="h-2 w-2 rounded-full bg-slate-500 shrink-0" />
                            ) : (
                              <AlertTriangle className="h-3.5 w-3.5" />
                            )}
                            <span>
                              {isOut ? t.alerts.criticalOutOfStock : t.alerts.belowMinimum}
                            </span>
                          </span>
                          <span className="text-slate-300" aria-hidden="true">
                            ·
                          </span>
                          <span dir="ltr" className="font-mono text-xs text-slate-500">
                            {medicine.barcode}
                          </span>
                        </div>
                        <h3 className="text-sm font-bold text-slate-900">{medicine.name}</h3>
                        <p className="text-xs text-slate-500 font-mono tabular-nums">
                          {t.alerts.currentStock}:{' '}
                          <strong
                            dir="ltr"
                            className={isOut ? 'text-slate-700' : 'text-amber-700'}
                          >
                            {stock}
                          </strong>{' '}
                          · {t.alerts.minThreshold}:{' '}
                          <span dir="ltr">{medicine.minStock}</span> {t.common.units}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setActivePage('alternatives')}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold whitespace-nowrap cursor-pointer"
                        >
                          <ArrowLeftRight className="h-3.5 w-3.5" />
                          <span>{t.alerts.checkAlternatives}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRestock(medicine.id)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
                        >
                          <PackagePlus className="h-3.5 w-3.5" />
                          <span>{t.alerts.restockAction}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Expiration Alerts */}
          {showExpiry && expiryAlerts.length > 0 && (
            <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900">
                  {t.alerts.expiryTitle}
                </h2>
                <span className="text-xs font-mono tabular-nums font-semibold text-red-700">
                  {expiryAlerts.length}
                </span>
              </div>

              <div className="divide-y divide-slate-100">
                {expiryAlerts.map(({ batch, medicine, days }) => {
                  const isExpired = days <= 0;
                  return (
                    <div
                      key={batch.id}
                      className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <span
                            className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                              isExpired ? 'text-red-700' : 'text-amber-700'
                            }`}
                          >
                            {isExpired ? (
                              <AlertTriangle className="h-3.5 w-3.5" />
                            ) : (
                              <Clock className="h-3.5 w-3.5" />
                            )}
                            <span>
                              {isExpired ? t.alerts.alreadyExpired : t.alerts.expiringSoon}
                            </span>
                          </span>
                          <span className="text-slate-300" aria-hidden="true">
                            ·
                          </span>
                          <span className="font-mono text-xs text-slate-500">
                            {t.alerts.batchInfo}: {batch.batchNumber}
                          </span>
                        </div>
                        <h3 className="text-sm font-bold text-slate-900">
                          {medicine?.name ?? '—'}
                        </h3>
                        <p className="text-xs text-slate-500 font-mono tabular-nums">
                          {t.stock.expiryDate}: {formatDate(batch.expiryDate, language)} ·{' '}
                          {isExpired
                            ? `${Math.abs(days)} ${t.common.expiredDaysAgo}`
                            : `${days} ${t.common.daysLeft}`}{' '}
                          · {batch.quantity} {t.common.units}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {isExpired && (
                          <button
                            type="button"
                            onClick={() => setActivePage('expired')}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-700 hover:bg-red-800 text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
                          >
                            <span>{t.expired.manageExpiredAction}</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setActivePage('stock')}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold whitespace-nowrap cursor-pointer"
                        >
                          <span>{t.nav.stock}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};
