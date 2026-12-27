import React, { useState } from 'react'
import {
  ShieldCheck, Mail, Lock, ArrowRight, Eye, EyeOff, Landmark,
  Building2, CalendarClock, MessageSquareText, Wallet,
} from 'lucide-react'
import { useSuperAdmin } from '../context/SuperAdminContext.jsx'

export default function LoginPage() {
  const { signIn, settings, showToast } = useSuperAdmin()
  const demoEmail = settings.adminEmail || 'superadmin@ordinens.tech'
  const demoPassword = settings.adminPassword || 'superadmin123'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState(false)

  const fillDemo = () => {
    setEmail(demoEmail)
    setPassword(demoPassword)
    setError('')
    setSelected(true)
  }

  const submit = (e) => {
    e.preventDefault()
    const res = signIn(email, password)
    if (res && !res.ok) setError(res.error)
    else setError('')
  }

  return (
    <div className="min-h-dvh bg-slate-100 flex items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className="animate-page w-full max-w-5xl bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Branding Banner */}
        <div className="lg:col-span-5 bg-gradient-to-br from-[#0F172A] via-[#1E40AF] to-[#0F766E] text-white p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-white/10 blur-2xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-teal-300/15 blur-2xl pointer-events-none" />

          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur px-3.5 py-1.5 rounded-full text-[11px] font-bold tracking-wider mb-8 border border-white/20">
              <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse" />
              OFFICE ONLY · COIMBATORE HQ
            </div>

            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-white text-[#1E40AF] flex items-center justify-center shadow-lg">
                <Landmark className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-xl font-extrabold tracking-tight leading-none">ORDINENS TECH</h1>
                <p className="text-xs text-blue-100 mt-1 font-medium">Office Super Admin</p>
              </div>
            </div>

            <h2 className="text-2xl sm:text-3xl font-bold leading-tight mt-7">
              Platform Command Center
            </h2>
            <p className="text-sm text-blue-100/90 mt-3 leading-relaxed">
              One secure login for the Office Super Admin team to onboard hospitals,
              generate Hospital Admin logins, track plans, billing and WhatsApp costs —
              across every clinic on the platform.
            </p>
          </div>

          <div className="relative z-10 mt-10 border-t border-white/20 pt-6 space-y-3 text-sm text-blue-50">
            <p className="flex items-center gap-3"><Building2 className="w-4 h-4 shrink-0 text-teal-200" /> Onboard hospitals &amp; generate Hospital Admin logins</p>
            <p className="flex items-center gap-3"><CalendarClock className="w-4 h-4 shrink-0 text-teal-200" /> Track plans, expiry and Plan Usage per clinic</p>
            <p className="flex items-center gap-3"><MessageSquareText className="w-4 h-4 shrink-0 text-teal-200" /> Monitor WhatsApp usage against plan caps</p>
            <p className="flex items-center gap-3"><Wallet className="w-4 h-4 shrink-0 text-teal-200" /> Finance, invoices and DPDP compliance in one place</p>
            <p className="pt-2 text-xs leading-relaxed text-blue-100/80">Secured for the ORDINENS TECH office team only · Coimbatore HQ</p>
          </div>
        </div>

        {/* Right Login Form */}
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
          <div className="max-w-md mx-auto w-full">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-2xl font-extrabold text-slate-900">Super Admin Sign In</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Restricted to the ORDINENS TECH office team, Coimbatore HQ.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-royal bg-blue-50 border border-blue-200 px-2.5 py-1.5 rounded-lg shrink-0">
                <ShieldCheck className="w-3.5 h-3.5" /> Office Only
              </span>
            </div>

            <div className="mt-6">
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-2.5">
                Demo Super Admin Account
              </label>
              <button
                type="button"
                onClick={fillDemo}
                className={`w-full flex items-center gap-3 p-3 rounded-2xl border-2 text-left transition-all ${selected ? 'border-[#1E40AF] bg-blue-50 text-[#1E40AF] ring-2 ring-blue-100' : 'border-slate-200 bg-white hover:border-slate-300 text-slate-700'}`}
              >
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${selected ? 'bg-white shadow-sm' : 'bg-slate-100 text-slate-500'}`}>
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-bold flex items-center gap-2">
                    <span>Office Super Admin</span>
                    <span className="text-[10px] font-mono opacity-60">/super-admin</span>
                    {selected && <span className="w-2 h-2 rounded-full bg-[#1E40AF] ml-auto" />}
                  </div>
                  <div className="text-xs opacity-75 truncate">Click to autofill · {demoEmail}</div>
                </div>
              </button>
            </div>

            <form onSubmit={submit} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="sa-email">
                  Super Admin Email / ID
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="sa-email"
                    type="text"
                    required
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); setError('') }}
                    placeholder="superadmin@ordinens.tech"
                    autoComplete="username"
                    className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#1E40AF] focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-slate-700" htmlFor="sa-password">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => showToast(`Demo Super Admin password: ${demoPassword} — or tap the demo account pill above`, 'warning')}
                    className="text-[11px] font-bold text-royal hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="sa-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => { setPassword(e.target.value); setError('') }}
                    placeholder="Enter Super Admin password"
                    autoComplete="current-password"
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

              {error && (
                <p role="alert" className="text-xs font-bold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="w-full bg-[#1E40AF] hover:bg-[#1E3A8A] text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 shadow-md shadow-blue-900/15 transition-colors"
              >
                <span>Sign In to Super Admin</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <p className="text-[11px] text-slate-400 text-center mt-5 leading-relaxed">
              Authorized ORDINENS TECH office staff only.<br />
              Demo login: <span className="font-mono font-bold text-slate-500">{demoEmail}</span> · <span className="font-mono font-bold text-slate-500">{demoPassword}</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
