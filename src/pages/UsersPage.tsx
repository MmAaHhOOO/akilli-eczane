import React, { useState } from 'react';
import {
  Edit3,
  Plus,
  ShieldCheck,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { usePharmacy } from '../context/PharmacyContext';
import { formatDateTime } from '../i18n';
import { User, UserRole } from '../types';

interface UserFormState {
  id?: string;
  fullName: string;
  username: string;
  password: string;
  role: UserRole;
  licenseNo: string;
  email: string;
  phone: string;
  shift: string;
  active: boolean;
}

export const UsersPage: React.FC = () => {
  const { language, t, users, currentUser, saveUser, deleteUser } = usePharmacy();
  const [modalOpen, setModalOpen] = useState(false);
  const [formError, setFormError] = useState('');

  const emptyForm = (): UserFormState => ({
    fullName: '',
    username: '',
    password: '',
    role: 'staff',
    licenseNo: '',
    email: '',
    phone: '',
    shift: '09:00 - 18:00',
    active: true,
  });

  const [form, setForm] = useState<UserFormState>(emptyForm);

  const openAdd = () => {
    setFormError('');
    setForm(emptyForm());
    setModalOpen(true);
  };

  const openEdit = (usr: User) => {
    setFormError('');
    setForm({ ...usr });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    const result = saveUser({
      ...form,
      fullName: form.fullName.trim(),
      username: form.username.trim(),
      licenseNo: form.licenseNo.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      shift: form.shift.trim(),
    });
    if (!result.ok && result.error) {
      setFormError(result.error);
      return;
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {t.users.title}
          </h1>
          <p className="mt-1 text-sm text-slate-500">{t.users.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>{t.users.addUser}</span>
        </button>
      </div>

      {/* Role Permissions Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-start gap-3.5">
          <ShieldCheck className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
          <div>
            <h2 className="text-sm font-bold text-slate-900">{t.roles.pharmacist}</h2>
            <p className="mt-1 text-xs text-slate-600 leading-relaxed">
              {t.users.pharmacistPerms}
            </p>
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-start gap-3.5">
          <UserCheck className="h-5 w-5 text-slate-600 shrink-0 mt-0.5" />
          <div>
            <h2 className="text-sm font-bold text-slate-900">{t.roles.staff}</h2>
            <p className="mt-1 text-xs text-slate-600 leading-relaxed">
              {t.users.staffPerms}
            </p>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500">
                <th className="py-3 px-6 text-start">{t.users.fullName}</th>
                <th className="py-3 px-4 text-start">{t.users.username}</th>
                <th className="py-3 px-4 text-start">{t.users.role}</th>
                <th className="py-3 px-4 text-start">{t.users.licenseNo}</th>
                <th className="py-3 px-4 text-start">{t.users.shift}</th>
                <th className="py-3 px-4 text-start">{t.users.lastLogin}</th>
                <th className="py-3 px-4 text-start">{t.common.status}</th>
                <th className="py-3 px-6 text-end">{t.common.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((usr) => {
                const isSelf = usr.id === currentUser?.id;
                return (
                  <tr key={usr.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-6">
                      <div className="font-semibold text-slate-900">
                        {usr.fullName}
                        {isSelf && (
                          <span className="ms-2 text-xs font-medium text-emerald-700">
                            ({t.users.currentUserLabel})
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500">
                        {usr.email} · {usr.phone}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-700">
                      {usr.username}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-medium text-slate-800">
                      {t.roles[usr.role]}
                    </td>
                    <td className="py-3.5 px-4 font-mono tabular-nums text-xs text-slate-600">
                      {usr.licenseNo}
                    </td>
                    <td className="py-3.5 px-4 font-mono tabular-nums text-xs text-slate-600">
                      {usr.shift}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-mono tabular-nums text-slate-500">
                      {formatDateTime(usr.lastLogin, language)}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-semibold">
                      <span className={usr.active ? 'text-emerald-700' : 'text-slate-400'}>
                        {usr.active ? t.common.active : t.common.inactive}
                      </span>
                    </td>
                    <td className="py-3.5 px-6 text-end">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(usr)}
                          className="p-2 rounded-lg text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 transition-colors cursor-pointer"
                          title={t.common.edit}
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          disabled={isSelf}
                          onClick={() => deleteUser(usr.id)}
                          className={`p-2 rounded-lg transition-colors ${
                            isSelf
                              ? 'text-slate-300 cursor-not-allowed'
                              : 'text-slate-500 hover:text-red-700 hover:bg-red-50 cursor-pointer'
                          }`}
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
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-900">
                {form.id ? t.users.editUser : t.users.addUser}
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
                    {t.users.fullName}
                  </label>
                  <input
                    type="text"
                    required
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.users.role}
                  </label>
                  <select
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value as UserRole })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  >
                    <option value="pharmacist">{t.roles.pharmacist}</option>
                    <option value="staff">{t.roles.staff}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.users.username}
                  </label>
                  <input
                    type="text"
                    required
                    value={form.username}
                    onChange={(e) => setForm({ ...form, username: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.users.password}
                  </label>
                  <input
                    type="text"
                    required
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.users.licenseNo}
                  </label>
                  <input
                    type="text"
                    required
                    value={form.licenseNo}
                    onChange={(e) => setForm({ ...form, licenseNo: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.users.shift}
                  </label>
                  <input
                    type="text"
                    required
                    value={form.shift}
                    onChange={(e) => setForm({ ...form, shift: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.users.email}
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.users.phone}
                  </label>
                  <input
                    type="text"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) => setForm({ ...form, active: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
                />
                <span>{t.common.active}</span>
              </label>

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
    </div>
  );
};
