import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  Stethoscope,
  Pill,
  Mail,
  Lock,
  ArrowRight,
  Eye,
  EyeOff,
  Building2,
  Clock,
  Activity,
  Tv2,
  FlaskConical,
} from 'lucide-react';
import { useClinic } from './ClinicContext';
import { CLINIC_INFO, DEMO_USERS } from './seedData';

const ROLE_META = {
  admin: {
    icon: ShieldCheck,
    pillActive: 'border-[#1E40AF] bg-blue-50 text-[#1E40AF] ring-2 ring-blue-100',
    dot: 'bg-[#1E40AF]',
  },
  doctor: {
    icon: Stethoscope,
    pillActive: 'border-[#0F766E] bg-teal-50 text-[#0F766E] ring-2 ring-teal-100',
    dot: 'bg-[#0F766E]',
  },
  pharmacy: {
    icon: Pill,
    pillActive: 'border-emerald-700 bg-emerald-50 text-emerald-800 ring-2 ring-emerald-100',
    dot: 'bg-emerald-600',
  },
  lab: {
    icon: FlaskConical,
    pillActive: 'border-teal-700 bg-teal-50 text-[#0F766E] ring-2 ring-teal-100',
    dot: 'bg-[#0F766E]',
  },
};

export default function StaffLoginPage() {
  const { login, staffAccounts, showToast } = useClinic();
  const navigate = useNavigate();

  const [selectedRole, setSelectedRole] = useState('admin');
  const [email, setEmail] = useState(DEMO_USERS[0].email);
  const [password, setPassword] = useState(DEMO_USERS[0].password);
  const [showPassword, setShowPassword] = useState(false);

  const handleSelectRole = (u) => {
    setSelectedRole(u.role);
    const liveMatch = (staffAccounts || []).find(
      (a) => a.email.toLowerCase() === u.email.toLowerCase()
    );
    setEmail(liveMatch?.email || u.email);
    setPassword(liveMatch?.password || u.password);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    const liveMatch = (staffAccounts || []).find(
      (a) => a.email.toLowerCase() === cleanEmail
    );

    if (liveMatch) {
      if (liveMatch.active === false) {
        showToast('This account has been disabled by Hospital Admin.', 'warning');
        return;
      }
      if (liveMatch.password !== password) {
        showToast('Incorrect password. Please check your credentials.', 'warning');
        return;
      }
      const routeMap = { admin: '/admin', doctor: '/doctor', pharmacy: '/pharmacy', lab: '/lab-desk' };
      login({
        id: liveMatch.id,
        role: liveMatch.role,
        name: liveMatch.name,
        title: liveMatch.title,
        email: liveMatch.email,
        doctorId: liveMatch.doctorId || 'doc-1',
        route: routeMap[liveMatch.role] || '/admin',
      });
      navigate(routeMap[liveMatch.role] || '/admin', { replace: true });
      return;
    }

    const fallback = DEMO_USERS.find((u) => u.email.toLowerCase() === cleanEmail);
    if (!fallback || fallback.password !== password) {
      showToast('Invalid credentials. Use a valid account or demo role pill.', 'warning');
      return;
    }
    login(fallback);
    navigate(fallback.route, { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className="animate-page w-full max-w-5xl bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Branding Panel */}
        <div className="lg:col-span-5 bg-gradient-to-br from-[#1E3A5F] via-[#1E40AF] to-[#0F766E] text-white p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-white/10 blur-2xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-teal-300/15 blur-2xl pointer-events-none" />

          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur px-3.5 py-1.5 rounded-full text-[11px] font-bold tracking-wider mb-8 border border-white/20">
              <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse" />
              V1 PILOT · COIMBATORE
            </div>

            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-white text-[#1E40AF] flex items-center justify-center shadow-lg font-extrabold text-2xl">
                O
              </div>
              <div>
                <h1 className="text-xl font-extrabold tracking-tight leading-none">
                  ORDINENS TECH
                </h1>
                <p className="text-xs text-blue-100 mt-1 font-medium">
                  Hospital Queue &amp; Care Platform
                </p>
              </div>
            </div>

            <h2 className="text-2xl sm:text-3xl font-bold leading-tight mt-7">
              Staff &amp; Admin Portal
            </h2>
            <p className="text-sm text-blue-100/90 mt-3 leading-relaxed">
              One common login for Hospital Admin, Doctors, and Pharmacy Counter at{' '}
              <span className="font-semibold text-white">
                {CLINIC_INFO.name}, {CLINIC_INFO.branch}
              </span>
              .
            </p>
          </div>

          <div className="relative z-10 mt-10 space-y-3 border-t border-white/20 pt-6 text-xs text-blue-50">
            <div className="flex items-center gap-3">
              <Building2 className="w-4 h-4 shrink-0 text-teal-200" />
              <span>{CLINIC_INFO.address}</span>
            </div>
            <div className="flex items-center gap-3">
              <Clock className="w-4 h-4 shrink-0 text-teal-200" />
              <span>{CLINIC_INFO.session}</span>
            </div>
            <div className="flex items-center gap-3">
              <Activity className="w-4 h-4 shrink-0 text-teal-200" />
              <span>Self-Correcting ETA · Push-Back Guard · Auto Stock Deduction</span>
            </div>
          </div>
        </div>

        {/* Right Sign-In Form */}
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
          <div className="max-w-md mx-auto w-full">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-2xl font-extrabold text-slate-900">Sign In</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Role-guarded access synced in real time via localStorage.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/hall-display')}
                className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-600 hover:text-[#1E40AF] bg-slate-100 hover:bg-blue-50 px-2.5 py-1.5 rounded-lg transition-colors"
                title="Open Waiting Hall TV Display"
              >
                <Tv2 className="w-3.5 h-3.5" />
                Hall TV
              </button>
            </div>

            {/* Quick Demo Role Selector Pills (hidden when VITE_SHOW_DEMO=false) */}
            {import.meta.env.VITE_SHOW_DEMO !== 'false' && (
            <div className="mt-6">
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-2.5">
                Quick Demo Role Selector
              </label>
              <div className="space-y-2">
                {DEMO_USERS.map((u) => {
                  const meta = ROLE_META[u.role];
                  const Icon = meta.icon;
                  const active = selectedRole === u.role;
                  return (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => handleSelectRole(u)}
                      className={`w-full flex items-center gap-3 p-3 rounded-2xl border-2 text-left transition-all ${
                        active
                          ? meta.pillActive
                          : 'border-slate-200 bg-white hover:border-slate-300 text-slate-700'
                      }`}
                    >
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                          active ? 'bg-white shadow-sm' : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-bold flex items-center gap-2">
                          <span>{u.label}</span>
                          <span className="text-[10px] font-mono opacity-60">{u.route}</span>
                          {active && <span className={`w-2 h-2 rounded-full ${meta.dot} ml-auto`} />}
                        </div>
                        <div className="text-xs opacity-75 truncate">{u.sublabel}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Staff Email / ID
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@cauveryclinic.in"
                    className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#1E40AF] focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full pl-10 pr-10 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#1E40AF] focus:border-transparent"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-[#1E40AF] hover:bg-[#1E3A8A] text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 shadow-md shadow-blue-900/15 transition-colors"
              >
                <span>
                  Sign In to {DEMO_USERS.find((u) => u.role === selectedRole)?.label}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
