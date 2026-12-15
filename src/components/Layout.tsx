import React, { useState } from 'react';
import {
  AlertTriangle,
  ArchiveX,
  ArrowLeftRight,
  BarChart3,
  Boxes,
  CheckCircle2,
  Cross,
  Globe,
  LayoutDashboard,
  LogOut,
  Menu,
  Pill,
  RotateCcw,
  ShoppingCart,
  Truck,
  Users,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { usePharmacy } from '../context/PharmacyContext';
import { Language, PageId } from '../types';
import { MedicineHistoryModal } from './MedicineHistoryModal';

interface LayoutProps {
  children: React.ReactNode;
}

const NAV_ITEMS: { id: PageId; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', icon: LayoutDashboard },
  { id: 'pos', icon: ShoppingCart },
  { id: 'medicines', icon: Pill },
  { id: 'stock', icon: Boxes },
  { id: 'expired', icon: ArchiveX },
  { id: 'alerts', icon: AlertTriangle },
  { id: 'alternatives', icon: ArrowLeftRight },
  { id: 'suppliers', icon: Truck },
  { id: 'reports', icon: BarChart3 },
  { id: 'users', icon: Users },
];

const LANGUAGES: { code: Language; label: string }[] = [
  { code: 'tr', label: 'TR' },
  { code: 'ar', label: 'AR' },
  { code: 'en', label: 'EN' },
];

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const {
    language,
    setLanguage,
    t,
    currentUser,
    logout,
    activePage,
    setActivePage,
    alertsCount,
    expirySummary,
    cart,
    resetDemoData,
    toasts,
    dismissToast,
  } = usePharmacy();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (page: PageId) => {
    setActivePage(page);
    setMobileMenuOpen(false);
  };

  const handleResetDemo = () => {
    if (window.confirm(t.common.resetDemoConfirm)) {
      resetDemoData();
    }
  };

  const cartItemCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-white border-e border-slate-200">
      {/* Brand header */}
      <div className="flex items-center justify-between px-5 py-5 border-b border-slate-100">
        <button
          type="button"
          onClick={() => handleNavClick('dashboard')}
          className="flex items-center gap-3 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded-lg"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-700 text-white">
            <Cross className="h-5 w-5 stroke-[2.5]" />
          </div>
          <div className="min-w-0">
            <span className="block text-base font-bold tracking-tight text-slate-900 whitespace-nowrap">
              {t.appName}
            </span>
            <span className="block text-[11px] text-slate-500 truncate max-w-[165px]">
              {t.appTagline}
            </span>
          </div>
        </button>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100"
          aria-label={t.common.close}
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation links */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {NAV_ITEMS.map(({ id, icon: Icon }) => {
          const isActive = activePage === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => handleNavClick(id)}
              className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                isActive
                  ? 'bg-emerald-50 text-emerald-800 font-semibold'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 ${
                    isActive ? 'text-emerald-700' : 'text-slate-400'
                  }`}
                />
                <span className="whitespace-nowrap truncate">{t.nav[id]}</span>
              </span>

              {id === 'expired' && expirySummary.activeExpiredBatchCount > 0 && (
                <span className="text-xs font-mono tabular-nums font-semibold text-red-700 shrink-0">
                  {expirySummary.activeExpiredBatchCount}
                </span>
              )}
              {id === 'alerts' && alertsCount > 0 && (
                <span className="text-xs font-mono tabular-nums font-semibold text-amber-700 shrink-0">
                  {alertsCount}
                </span>
              )}
              {id === 'pos' && cartItemCount > 0 && (
                <span className="text-xs font-mono tabular-nums font-semibold text-emerald-700 shrink-0">
                  {cartItemCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom account & demo reset */}
      <div className="p-3 border-t border-slate-100 space-y-2">
        <div className="px-3 py-2 rounded-xl bg-slate-50">
          <p className="text-sm font-semibold text-slate-900 truncate">
            {currentUser?.fullName}
          </p>
          <p className="text-xs text-slate-500 truncate">
            {currentUser ? t.roles[currentUser.role] : ''}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={handleResetDemo}
            className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors whitespace-nowrap"
            title={t.common.resetDemoData}
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{t.common.resetDemoData.split(' ')[0]}</span>
          </button>

          <button
            type="button"
            onClick={logout}
            className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-medium text-red-700 hover:bg-red-50 transition-colors whitespace-nowrap"
          >
            <LogOut className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{t.common.logout}</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[260px] shrink-0 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="fixed inset-0 bg-slate-900/40"
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.div
              initial={{ x: language === 'ar' ? 280 : -280 }}
              animate={{ x: 0 }}
              exit={{ x: language === 'ar' ? 280 : -280 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-[270px] h-full"
            >
              <SidebarContent />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Header */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ms-2 rounded-lg text-slate-600 hover:bg-slate-100 min-h-[40px] min-w-[40px] flex items-center justify-center"
              aria-label="Menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span>{t.appName}</span>
                <span aria-hidden="true">/</span>
                <span className="text-emerald-700 font-medium truncate">
                  {t.nav[activePage]}
                </span>
              </div>
            </div>
          </div>

          {/* Language switcher + Quick POS button */}
          <div className="flex items-center gap-3 shrink-0">
            <div
              className="flex items-center gap-0.5 p-1 bg-slate-100 rounded-lg"
              role="group"
              aria-label="Language"
            >
              <Globe className="h-3.5 w-3.5 text-slate-400 mx-1.5 hidden sm:block" />
              {LANGUAGES.map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setLanguage(item.code)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    language === item.code
                      ? 'bg-white text-emerald-800 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {activePage !== 'pos' && (
              <button
                type="button"
                onClick={() => setActivePage('pos')}
                className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 transition-colors whitespace-nowrap shrink-0"
              >
                <ShoppingCart className="h-3.5 w-3.5" />
                <span>{t.nav.pos}</span>
              </button>
            )}
          </div>
        </header>

        {/* Page Viewport */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-[1400px] w-full mx-auto">
          <motion.div
            key={activePage}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
            {children}
          </motion.div>
        </main>
      </div>

      {/* Toast Notifications */}
      <div className="fixed bottom-4 end-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.16 }}
              className={`pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-xl border bg-white shadow-lg text-sm font-medium ${
                toast.type === 'success'
                  ? 'border-emerald-200 text-emerald-900'
                  : toast.type === 'warning'
                  ? 'border-amber-200 text-amber-900'
                  : toast.type === 'error'
                  ? 'border-red-200 text-red-900'
                  : 'border-slate-200 text-slate-800'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <CheckCircle2
                  className={`h-4 w-4 shrink-0 ${
                    toast.type === 'success'
                      ? 'text-emerald-600'
                      : toast.type === 'warning'
                      ? 'text-amber-600'
                      : toast.type === 'error'
                      ? 'text-red-600'
                      : 'text-slate-500'
                  }`}
                />
                <span className="truncate">{toast.text}</span>
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="p-1 rounded-md text-slate-400 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Global Medicine Lifecycle & Batch History Modal */}
      <MedicineHistoryModal />
    </div>
  );
};
