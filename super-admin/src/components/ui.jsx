import React, { useState } from 'react'
import { X, Eye, EyeOff, RefreshCw } from 'lucide-react'
import { getClinicStatus, planCap, shouldShowRenew } from '../data/seedData'

// Unified rule everywhere: visible for every clinic, enabled only when
// Plan Usage strictly exceeds 85% (disabled at or below 85%).
export function RenewButton({ clinic, onRenew, className = '' }) {
  const enabled = shouldShowRenew(clinic)
  return (
    <button
      type="button"
      disabled={!enabled}
      onClick={() => enabled && onRenew && onRenew(clinic)}
      title={enabled ? `Renew ${clinic.name} — Plan Usage exceeds 85%` : 'Renew unlocks when Plan Usage exceeds 85%'}
      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold ${enabled ? 'bg-royal text-white hover:bg-royal-dark' : 'bg-slate-200 text-slate-400 cursor-not-allowed opacity-80'} ${className}`}
    >
      <RefreshCw className="w-3.5 h-3.5" /> Renew
    </button>
  )
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    let ok = false
    try { ok = document.execCommand('copy') } catch { ok = false }
    ta.remove()
    return ok
  }
}

export function PasswordInput({ value, onChange, placeholder, autoComplete = 'new-password' }) {
  const [show, setShow] = useState(false)
  return (
    <div className="relative">
      <input
        type={show ? 'text' : 'password'} value={value} onChange={onChange} placeholder={placeholder}
        autoComplete={autoComplete}
        className="w-full rounded-xl border border-slate-300 bg-white pl-3 pr-11 py-2.5 text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:border-tealbrand focus:outline-none focus:ring-2 focus:ring-teal-100"
      />
      <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}
        className="absolute right-1.5 top-1/2 -translate-y-1/2 p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100">
        {show ? <EyeOff className="w-[18px] h-[18px]" /> : <Eye className="w-[18px] h-[18px]" />}
      </button>
    </div>
  )
}

export const TONE_CLASSES = {
  teal: 'bg-teal-50 text-tealbrand border-teal-200',
  amber: 'bg-amber-50 text-amberbrand border-amber-200',
  red: 'bg-red-50 text-red-600 border-red-200',
  slate: 'bg-slate-100 text-slate-600 border-slate-200',
  royal: 'bg-blue-50 text-royal border-blue-200',
}

export function StatusBadge({ clinic, label, tone }) {
  const s = clinic ? getClinicStatus(clinic) : { label, tone }
  return (
    <span className={`inline-flex items-center whitespace-nowrap px-2.5 py-1 rounded-full border text-[11px] font-bold ${TONE_CLASSES[tone || s.tone] || TONE_CLASSES.slate}`}>
      {label || s.label}
    </span>
  )
}

export function Badge({ tone = 'slate', children, className = '' }) {
  return <span className={`inline-flex items-center whitespace-nowrap px-2.5 py-1 rounded-full border text-[11px] font-bold ${TONE_CLASSES[tone] || TONE_CLASSES.slate} ${className}`}>{children}</span>
}

export function WhatsAppBar({ clinic }) {
  const cap = planCap(clinic.planTier, clinic)
  const used = Number(clinic.whatsappUsed) || 0
  const pct = cap > 0 ? Math.min(100, Math.round((used / cap) * 100)) : 0
  const barColor = pct >= 100 ? 'bg-red-600' : pct >= 80 ? 'bg-amberbrand' : 'bg-tealbrand'
  return (
    <div className="min-w-[130px]">
      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
        <div className={`h-full rounded-full transition-all ${barColor}`} style={{ width: `${pct}%` }} />
      </div>
      <div className="mt-1 text-[11px] font-medium text-slate-500">
        {used.toLocaleString('en-IN')} / {cap.toLocaleString('en-IN')} msgs · <span className={pct >= 80 ? 'font-bold text-amberbrand' : ''}>{pct}%</span>
      </div>
    </div>
  )
}

export function Modal({ open, title, subtitle, onClose, children, wide }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center p-0 sm:p-4" role="dialog" aria-modal="true">
      <button aria-label="Close dialog" className="absolute inset-0 bg-slate-950/55 backdrop-blur-[2px]" onClick={onClose} />
      <div className={`animate-modal relative w-full ${wide ? 'max-w-3xl' : 'max-w-lg'} max-h-[92dvh] overflow-y-auto bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-200`}>
        <div className="sticky top-0 bg-white/95 backdrop-blur border-b border-slate-100 px-5 sm:px-6 py-4 flex items-start gap-3 rounded-t-3xl z-10">
          <div className="min-w-0 flex-1">
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 leading-tight">{title}</h2>
            {subtitle && <p className="text-xs sm:text-sm text-slate-500 mt-0.5">{subtitle}</p>}
          </div>
          <button onClick={onClose} className="p-2 -m-1 rounded-full hover:bg-slate-100 text-slate-500" aria-label="Close">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="px-5 sm:px-6 py-5">{children}</div>
      </div>
    </div>
  )
}

export const inputCls = 'w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:border-tealbrand focus:outline-none focus:ring-2 focus:ring-teal-100'
export const labelCls = 'block text-xs font-bold uppercase tracking-wide text-slate-500 mb-1.5'

export function Field({ label, children }) {
  return <label className="block"><span className={labelCls}>{label}</span>{children}</label>
}

export function StatCard({ icon: Icon, label, value, sub, badge, iconCls = 'bg-blue-50 text-royal' }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <span className={`p-2.5 rounded-xl ${iconCls}`}><Icon className="w-5 h-5" /></span>
        {badge}
      </div>
      <p className="mt-3 text-[11px] font-bold uppercase tracking-wider text-slate-500">{label}</p>
      <p className="text-2xl font-extrabold text-slate-900 leading-tight mt-0.5">{value}</p>
      {sub && <p className="text-xs text-slate-500 mt-1">{sub}</p>}
    </div>
  )
}

export function EmptyState({ children }) {
  return <div className="px-4 py-10 text-center text-sm text-slate-500">{children}</div>
}
