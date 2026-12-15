import React, { useState } from 'react';
import { ArrowRight, Check, Cross, Globe, KeyRound, Lock, User as UserIcon } from 'lucide-react';
import { motion } from 'motion/react';
import { usePharmacy } from '../context/PharmacyContext';
import { Language } from '../types';

const LANGUAGES: { code: Language; label: string }[] = [
  { code: 'tr', label: 'Türkçe' },
  { code: 'ar', label: 'العربية' },
  { code: 'en', label: 'English' },
];

export const LoginPage: React.FC = () => {
  const { language, setLanguage, t, login } = usePharmacy();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const result = login(username, password);
    if (!result.ok && result.error) {
      setError(result.error);
    }
  };

  const handleFillDemo = () => {
    setUsername('admin');
    setPassword('admin123');
    setError('');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between p-4 sm:p-8">
      {/* Top Language Bar */}
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-700 text-white">
            <Cross className="h-5 w-5 stroke-[2.5]" />
          </div>
          <span className="text-lg font-bold tracking-tight text-slate-900">{t.appName}</span>
        </div>

        <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl">
          <Globe className="h-4 w-4 text-slate-400 mx-1.5" />
          {LANGUAGES.map((item) => (
            <button
              key={item.code}
              type="button"
              onClick={() => setLanguage(item.code)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                language === item.code
                  ? 'bg-emerald-700 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split Card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-5xl w-full mx-auto my-8 grid grid-cols-1 lg:grid-cols-12 bg-white border border-slate-200 rounded-2xl overflow-hidden"
      >
        {/* Left: Emerald Clinical Feature Panel */}
        <div className="lg:col-span-5 bg-emerald-800 text-white p-8 sm:p-10 flex flex-col justify-between">
          <div>
            <p className="text-emerald-200 text-xs font-semibold tracking-wide mb-3">
              {t.appTagline}
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight leading-snug text-balance">
              {t.appName}
            </h1>
            <p className="mt-3 text-sm text-emerald-100/90 leading-relaxed">
              {t.login.subtitle}
            </p>
          </div>

          <ul className="mt-8 space-y-4">
            {[t.login.feature1, t.login.feature2, t.login.feature3].map((feat, idx) => (
              <li key={idx} className="flex items-start gap-3 text-sm text-emerald-50">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-emerald-700 text-emerald-100">
                  <Check className="h-3.5 w-3.5" />
                </span>
                <span className="leading-snug">{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Right: Sign In Form */}
        <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-center">
          <div className="max-w-md w-full mx-auto">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              {t.login.title}
            </h2>
            <p className="mt-1.5 text-sm text-slate-500">{t.login.subtitle}</p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {t.login.username}
                </label>
                <div className="relative">
                  <UserIcon className="h-4 w-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5" />
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="admin"
                    className="w-full ps-10 pe-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {t.login.password}
                </label>
                <div className="relative">
                  <Lock className="h-4 w-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full ps-10 pe-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600"
                  />
                </div>
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                <span>{t.login.signIn}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </button>
            </form>

            {/* Demo Credentials Helper */}
            <div className="mt-6 pt-6 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs text-slate-600 space-y-0.5">
                <p className="font-semibold text-slate-800 flex items-center gap-1.5">
                  <KeyRound className="h-3.5 w-3.5 text-emerald-700" />
                  <span>{t.login.demoCredentials}</span>
                </p>
                <p className="font-mono tabular-nums text-slate-500">
                  admin / admin123
                </p>
              </div>
              <button
                type="button"
                onClick={handleFillDemo}
                className="px-3.5 py-2 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.login.fillDemo}
              </button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Quiet footer */}
      <p className="text-center text-xs text-slate-400">
        {t.appName} · {t.appTagline}
      </p>
    </div>
  );
};
