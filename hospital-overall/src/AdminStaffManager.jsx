import React, { useState } from 'react';
import {
  UserCog,
  KeyRound,
  Plus,
  Pencil,
  Trash2,
  ShieldCheck,
  Lock,
  CheckCircle2,
  Ban,
  X,
  Eye,
  EyeOff,
  Search,
} from 'lucide-react';
import { useClinic } from './ClinicContext';
import { formatIndianPhone, isValidIndianMobile } from './phone';

const ROLE_BADGE = {
  admin: 'bg-blue-50 text-[#1E40AF] border-blue-200',
  doctor: 'bg-teal-50 text-[#0F766E] border-teal-200',
  pharmacy: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

export default function AdminStaffManager() {
  const {
    authUser,
    staff,
    staffAccounts,
    doctors,
    addStaffMember,
    updateStaffMember,
    deleteStaffMember,
    createStaffAccount,
    updateStaffAccount,
    resetStaffPassword,
    toggleStaffAccountActive,
    deleteStaffAccount,
    showToast,
  } = useClinic();

  const isAdmin = authUser?.role === 'admin';
  const [subTab, setSubTab] = useState('directory'); // 'directory' | 'credentials'
  const [search, setSearch] = useState('');

  // Staff Member Add/Edit modal
  const [staffModal, setStaffModal] = useState(null); // null | { mode: 'add'|'edit', data }
  const [staffForm, setStaffForm] = useState({
    name: '',
    role: '',
    dept: 'General Medicine',
    shift: '08:00 - 16:00',
    phone: '',
    status: 'Active',
  });

  // Account Add/Edit modal
  const [accModal, setAccModal] = useState(null); // null | { mode: 'add'|'edit', data }
  const [accForm, setAccForm] = useState({
    name: '',
    title: '',
    email: '',
    password: '',
    role: 'pharmacy',
    doctorId: 'doc-1',
    staffId: '',
  });
  const [accError, setAccError] = useState('');

  // Reset Password modal
  const [resetTarget, setResetTarget] = useState(null);
  const [newPassword, setNewPassword] = useState('');
  const [showPwdMap, setShowPwdMap] = useState({});

  const q = search.toLowerCase();
  const filteredStaff = staff.filter(
    (m) =>
      m.name.toLowerCase().includes(q) ||
      m.role.toLowerCase().includes(q) ||
      m.dept.toLowerCase().includes(q)
  );
  const filteredAccounts = (staffAccounts || []).filter(
    (a) =>
      a.name.toLowerCase().includes(q) ||
      a.email.toLowerCase().includes(q) ||
      a.role.toLowerCase().includes(q)
  );

  const openAddStaff = () => {
    setStaffForm({
      name: '',
      role: '',
      dept: 'General Medicine',
      shift: '08:00 - 16:00',
      phone: '',
      status: 'Active',
    });
    setStaffModal({ mode: 'add' });
  };

  const openEditStaff = (m) => {
    setStaffForm({ ...m });
    setStaffModal({ mode: 'edit', data: m });
  };

  const saveStaffForm = (e) => {
    e.preventDefault();
    if (!staffForm.name.trim() || !staffForm.role.trim()) return;
    if (staffForm.phone.trim() && !isValidIndianMobile(staffForm.phone)) {
      showToast('Please enter a valid 10-digit mobile number with +91 (starting 6–9).', 'warning');
      return;
    }
    if (staffModal.mode === 'add') {
      addStaffMember(staffForm);
    } else {
      updateStaffMember(staffModal.data.id, staffForm);
    }
    setStaffModal(null);
  };

  const openAddAccount = (linkedMember = null) => {
    setAccError('');
    setAccForm({
      name: linkedMember?.name || '',
      title: linkedMember?.role || '',
      email: linkedMember
        ? `${linkedMember.name.toLowerCase().replace(/[^a-z0-9]/g, '.').replace(/\.+/g, '.')}@cauveryclinic.in`
        : '',
      password: '',
      role: linkedMember?.role?.toLowerCase().includes('doctor')
        ? 'doctor'
        : linkedMember?.role?.toLowerCase().includes('admin')
        ? 'admin'
        : 'pharmacy',
      doctorId: doctors[0]?.id || 'doc-1',
      staffId: linkedMember?.id || '',
    });
    setAccModal({ mode: 'add' });
  };

  const openEditAccount = (acc) => {
    setAccError('');
    setAccForm({
      name: acc.name,
      title: acc.title || '',
      email: acc.email,
      password: '',
      role: acc.role,
      doctorId: acc.doctorId || doctors[0]?.id || 'doc-1',
      staffId: acc.staffId || '',
    });
    setAccModal({ mode: 'edit', data: acc });
  };

  const saveAccForm = (e) => {
    e.preventDefault();
    setAccError('');
    if (accModal.mode === 'add') {
      const res = createStaffAccount(accForm);
      if (!res.ok) {
        setAccError(res.error);
        return;
      }
    } else {
      const res = updateStaffAccount(accModal.data.id, {
        name: accForm.name.trim(),
        title: accForm.title.trim(),
        email: accForm.email.trim(),
        role: accForm.role,
        doctorId: accForm.role === 'doctor' ? accForm.doctorId : null,
      });
      if (!res.ok) {
        setAccError(res.error);
        return;
      }
    }
    setAccModal(null);
  };

  const handleResetPassword = (e) => {
    e.preventDefault();
    if (!resetTarget) return;
    const res = resetStaffPassword(resetTarget.id, newPassword);
    if (res.ok) {
      setResetTarget(null);
      setNewPassword('');
    }
  };

  return (
    <div className="space-y-4">
      {/* Header & Sub-tabs */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => setSubTab('directory')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
              subTab === 'directory'
                ? 'bg-white text-[#1E40AF] shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <UserCog className="w-4 h-4" />
            Staff Directory ({staff.length})
          </button>
          <button
            onClick={() => setSubTab('credentials')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
              subTab === 'credentials'
                ? 'bg-white text-[#1E40AF] shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <KeyRound className="w-4 h-4" />
            Staff User Accounts ({(staffAccounts || []).length})
          </button>
        </div>

        <div className="flex items-center gap-2 flex-1 justify-end max-w-md">
          <div className="relative flex-1 max-w-xs">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search staff or login ID..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1E40AF]"
            />
          </div>

          {subTab === 'directory' ? (
            <button
              onClick={openAddStaff}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1E40AF] hover:bg-[#1E3A8A] text-white text-xs font-bold shrink-0"
            >
              <Plus className="w-4 h-4" />
              Add Staff
            </button>
          ) : (
            isAdmin && (
              <button
                onClick={() => openAddAccount()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1E40AF] hover:bg-[#1E3A8A] text-white text-xs font-bold shrink-0"
              >
                <Plus className="w-4 h-4" />
                Create Login
              </button>
            )
          )}
        </div>
      </div>

      {/* Directory Tab */}
      {subTab === 'directory' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="text-left px-5 py-3">Staff Member</th>
                  <th className="text-left px-3 py-3">Role / Dept</th>
                  <th className="text-left px-3 py-3">Shift</th>
                  <th className="text-left px-3 py-3">Phone</th>
                  <th className="text-center px-3 py-3">Status</th>
                  <th className="text-right px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStaff.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3 font-semibold text-slate-900">{m.name}</td>
                    <td className="px-3 py-3">
                      <div className="text-xs font-semibold text-[#1E40AF]">{m.role}</div>
                      <div className="text-[11px] text-slate-500">{m.dept}</div>
                    </td>
                    <td className="px-3 py-3 text-xs text-slate-600">{m.shift}</td>
                    <td className="px-3 py-3 text-xs text-slate-600">{m.phone}</td>
                    <td className="px-3 py-3 text-center">
                      <span
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                          m.status === 'Active'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {m.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right whitespace-nowrap space-x-1.5">
                      {isAdmin && (
                        <button
                          onClick={() => openAddAccount(m)}
                          className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-lg border border-blue-200 bg-blue-50 text-[#1E40AF] hover:bg-blue-100"
                          title="Create login credentials"
                        >
                          <KeyRound className="w-3 h-3" />
                          Login
                        </button>
                      )}
                      <button
                        onClick={() => openEditStaff(m)}
                        className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100"
                      >
                        <Pencil className="w-3 h-3" />
                        Edit
                      </button>
                      <button
                        onClick={() => deleteStaffMember(m.id)}
                        className="inline-flex items-center text-[11px] font-bold px-2 py-1 rounded-lg border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100"
                        title="Remove staff"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Staff User Accounts & Credentials Tab (Admin RBAC Only) */}
      {subTab === 'credentials' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2 bg-blue-50/40">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-[#1E40AF]" />
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  Staff User Accounts &amp; Login Credentials
                </h3>
                <p className="text-xs text-slate-500">
                  RBAC: Admin-only access. Accounts created here can sign in immediately at <code>/</code>.
                </p>
              </div>
            </div>
            <span className="text-[11px] font-bold bg-white border border-blue-200 text-[#1E40AF] px-2.5 py-1 rounded-full">
              Admin Access Verified
            </span>
          </div>

          {!isAdmin ? (
            <div className="p-10 text-center text-sm text-slate-500">
              <Lock className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              Only Hospital Admin accounts can view or modify staff credentials.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="text-left px-5 py-3">User / Title</th>
                    <th className="text-left px-3 py-3">Login ID (Email)</th>
                    <th className="text-left px-3 py-3">Password</th>
                    <th className="text-center px-3 py-3">Role</th>
                    <th className="text-left px-3 py-3">Last Login</th>
                    <th className="text-center px-3 py-3">Status</th>
                    <th className="text-right px-5 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredAccounts.map((acc) => {
                    const showPwd = Boolean(showPwdMap[acc.id]);
                    return (
                      <tr key={acc.id} className={!acc.active ? 'opacity-60 bg-slate-50' : 'hover:bg-slate-50'}>
                        <td className="px-5 py-3">
                          <div className="font-semibold text-slate-900">{acc.name}</div>
                          <div className="text-[11px] text-slate-500">{acc.title}</div>
                        </td>
                        <td className="px-3 py-3 font-mono text-xs text-slate-700">{acc.email}</td>
                        <td className="px-3 py-3 font-mono text-xs text-slate-600">
                          <div className="inline-flex items-center gap-1.5">
                            <span>{showPwd ? acc.password : '••••••'}</span>
                            <button
                              onClick={() =>
                                setShowPwdMap((prev) => ({ ...prev, [acc.id]: !prev[acc.id] }))
                              }
                              className="text-slate-400 hover:text-slate-700"
                              title="Show/hide password"
                            >
                              {showPwd ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        </td>
                        <td className="px-3 py-3 text-center">
                          <span
                            className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border ${
                              ROLE_BADGE[acc.role] || ROLE_BADGE.pharmacy
                            }`}
                          >
                            {acc.role}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-xs text-slate-500">{acc.lastLogin}</td>
                        <td className="px-3 py-3 text-center">
                          <span
                            className={`inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                              acc.active
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-rose-50 text-rose-700'
                            }`}
                          >
                            {acc.active ? <CheckCircle2 className="w-3 h-3" /> : <Ban className="w-3 h-3" />}
                            {acc.active ? 'Active' : 'Disabled'}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-right whitespace-nowrap space-x-1">
                          <button
                            onClick={() => {
                              setResetTarget(acc);
                              setNewPassword('');
                            }}
                            className="text-[11px] font-bold px-2.5 py-1 rounded-lg border border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100"
                          >
                            Reset Pwd
                          </button>
                          <button
                            onClick={() => openEditAccount(acc)}
                            className="text-[11px] font-bold px-2 py-1 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100"
                            title="Edit account"
                          >
                            <Pencil className="w-3 h-3 inline" />
                          </button>
                          <button
                            onClick={() => toggleStaffAccountActive(acc.id)}
                            className="text-[11px] font-bold px-2 py-1 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100"
                          >
                            {acc.active ? 'Disable' : 'Enable'}
                          </button>
                          <button
                            onClick={() => deleteStaffAccount(acc.id)}
                            className="text-[11px] font-bold px-2 py-1 rounded-lg border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100"
                            title="Delete account"
                          >
                            <Trash2 className="w-3 h-3 inline" />
                          </button>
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

      {/* Staff Add/Edit Modal */}
      {staffModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-900">
                {staffModal.mode === 'add' ? 'Add Staff Member' : 'Edit Staff Member'}
              </h3>
              <button onClick={() => setStaffModal(null)} className="text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={saveStaffForm} className="p-5 space-y-3">
              <input
                required
                placeholder="Full Name *"
                value={staffForm.name}
                onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
              />
              <input
                required
                placeholder="Job Title / Role *"
                value={staffForm.role}
                onChange={(e) => setStaffForm({ ...staffForm, role: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  placeholder="Department"
                  value={staffForm.dept}
                  onChange={(e) => setStaffForm({ ...staffForm, dept: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                />
                <input
                  placeholder="Shift (08:00 - 16:00)"
                  value={staffForm.shift}
                  onChange={(e) => setStaffForm({ ...staffForm, shift: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="tel" inputMode="tel" autoComplete="tel"
                  placeholder="+91 98422 XXXXX"
                  value={staffForm.phone}
                  onChange={(e) => setStaffForm({ ...staffForm, phone: formatIndianPhone(e.target.value) })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                />
                <select
                  value={staffForm.status}
                  onChange={(e) => setStaffForm({ ...staffForm, status: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white"
                >
                  <option>Active</option>
                  <option>On Break</option>
                  <option>Off Duty</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setStaffModal(null)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl border border-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold rounded-xl bg-[#1E40AF] text-white"
                >
                  Save Staff
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Account Create/Edit Modal */}
      {accModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-blue-50/50">
              <h3 className="text-sm font-extrabold text-slate-900">
                {accModal.mode === 'add' ? 'Create Staff Login Credentials' : 'Edit Staff Login Account'}
              </h3>
              <button onClick={() => setAccModal(null)} className="text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={saveAccForm} className="p-5 space-y-3">
              {accError && (
                <div className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 px-3 py-2 rounded-xl">
                  {accError}
                </div>
              )}
              <input
                required
                placeholder="Display Name *"
                value={accForm.name}
                onChange={(e) => setAccForm({ ...accForm, name: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
              />
              <input
                placeholder="Title (e.g. Junior Pharmacist)"
                value={accForm.title}
                onChange={(e) => setAccForm({ ...accForm, title: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
              />
              <input
                required
                placeholder="Login Email / ID *"
                value={accForm.email}
                onChange={(e) => setAccForm({ ...accForm, email: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl font-mono"
              />
              {accModal.mode === 'add' && (
                <input
                  required
                  type="text"
                  placeholder="Initial Password *"
                  value={accForm.password}
                  onChange={(e) => setAccForm({ ...accForm, password: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl font-mono"
                />
              )}
              <select
                value={accForm.role}
                onChange={(e) => setAccForm({ ...accForm, role: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white"
              >
                <option value="admin">Hospital Admin (/admin)</option>
                <option value="doctor">Doctor (/doctor)</option>
                <option value="pharmacy">Pharmacy Counter Admin (/pharmacy)</option>
              </select>
              {accForm.role === 'doctor' && (
                <select
                  value={accForm.doctorId}
                  onChange={(e) => setAccForm({ ...accForm, doctorId: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white"
                >
                  {doctors.map((d) => (
                    <option key={d.id} value={d.id}>
                      Link to {d.name} ({d.cabin})
                    </option>
                  ))}
                </select>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAccModal(null)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl border border-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold rounded-xl bg-[#1E40AF] text-white"
                >
                  {accModal.mode === 'add' ? 'Create Account' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reset Password Modal */}
      {resetTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-900">
                Reset Password — {resetTarget.name}
              </h3>
              <button onClick={() => setResetTarget(null)} className="text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleResetPassword} className="p-5 space-y-3">
              <div className="text-xs text-slate-500">
                Login ID: <span className="font-mono font-bold text-slate-800">{resetTarget.email}</span>
              </div>
              <input
                required
                minLength={3}
                placeholder="Enter new password (min 3 chars)"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl font-mono"
              />
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setResetTarget(null)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl border border-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold rounded-xl bg-amber-600 hover:bg-amber-700 text-white"
                >
                  Confirm Reset
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
