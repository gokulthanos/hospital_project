import React, { useEffect, useState } from 'react'
import {
  Building2, KeyRound, Copy, Sparkles, Ban, ShieldCheck, Eye,
} from 'lucide-react'
import { useSuperAdmin } from '../context/SuperAdminContext.jsx'
import {
  DEPARTMENTS, HOSPITAL_LOGIN_URL, PLAN_TIERS, credentialsMessage, daysRemaining,
  formatDate, generateStrongPassword, getClinicStatus, planLabel, planPrice,
} from '../data/seedData'
import { Field, Modal, PasswordInput, StatusBadge, copyText, inputCls } from './ui.jsx'

const selectCls = inputCls

export function ManageClinicModal() {
  const {
    manageClinicId, setManageClinicId, clinics, updateClinic, showToast,
    resetClinicPassword, toggleClinicAccess,
  } = useSuperAdmin()
  const clinic = clinics.find((c) => c.id === manageClinicId)
  const [tab, setTab] = useState('details')
  const [form, setForm] = useState(null)
  const [newPassword, setNewPassword] = useState('')
  const [showCurrent, setShowCurrent] = useState(false)

  useEffect(() => {
    if (clinic) {
      setForm({
        ...clinic,
        departments: Array.isArray(clinic.departments) && clinic.departments.length ? clinic.departments : [...DEPARTMENTS],
      })
      setTab('details')
      setNewPassword('')
      setShowCurrent(false)
    } else setForm(null)
  }, [manageClinicId]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!clinic || !form) return null
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))
  const suspended = clinic.accountStatus === 'Suspended'

  const save = (e) => {
    e.preventDefault()
    const patch = { ...form }
    updateClinic(clinic.id, patch)
    showToast(`Updated ${clinic.name}`)
    setManageClinicId(null)
  }

  const copyCredentials = async () => {
    const ok = await copyText(credentialsMessage(clinic))
    showToast(ok ? 'Login credentials copied — ready to paste into WhatsApp' : 'Copy failed — copy manually', ok ? 'success' : 'warning')
  }

  const applyReset = () => {
    if (!newPassword.trim()) return showToast('Type a new password or auto-generate one', 'warning')
    if (newPassword.trim().length < 6) return showToast('Password must be at least 6 characters', 'warning')
    resetClinicPassword(clinic.id, newPassword.trim())
    setNewPassword('')
  }

  return (
    <Modal open title={`Manage — ${clinic.name}`} subtitle={`${clinic.area}, ${clinic.city} · ${planLabel(clinic.planTier)}${clinic.clinicCode ? ` · ${clinic.clinicCode}` : ''}`} onClose={() => setManageClinicId(null)} wide>
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <StatusBadge clinic={clinic} />
        <span className="text-xs text-slate-500">Expires {formatDate(clinic.expiryDate)} · {daysRemaining(clinic.expiryDate)} days remaining</span>
        {suspended && <span className="text-xs font-bold text-red-600">Hospital Admin access is suspended</span>}
      </div>

      <div className="flex gap-1.5 mb-5 rounded-2xl bg-slate-100 p-1 w-fit max-w-full">
        <button type="button" onClick={() => setTab('details')} className={`px-4 py-2 rounded-xl text-sm font-bold ${tab === 'details' ? 'bg-white shadow text-slate-900' : 'text-slate-500 hover:text-slate-800'}`}>
          <Building2 className="w-4 h-4 inline mr-1.5 -mt-0.5" /> Clinic Details
        </button>
        <button type="button" onClick={() => setTab('login')} className={`px-4 py-2 rounded-xl text-sm font-bold ${tab === 'login' ? 'bg-white shadow text-slate-900' : 'text-slate-500 hover:text-slate-800'}`}>
          <KeyRound className="w-4 h-4 inline mr-1.5 -mt-0.5" /> Login &amp; Access
        </button>
      </div>

      {tab === 'details' ? (
        <form onSubmit={save} className="grid sm:grid-cols-2 gap-4">
          <Field label="Clinic Name"><input className={inputCls} value={form.name || ''} onChange={set('name')} /></Field>
          <Field label="Clinic Code / ID"><input className={inputCls} value={form.clinicCode || ''} onChange={set('clinicCode')} /></Field>
          <Field label="Area"><input className={inputCls} value={form.area || ''} onChange={set('area')} /></Field>
          <Field label="City"><input className={inputCls} value={form.city || ''} onChange={set('city')} /></Field>
          <Field label="Street Address"><input className={inputCls} value={form.address || ''} onChange={set('address')} /></Field>
          <Field label="Pincode"><input className={inputCls} value={form.pincode || ''} onChange={set('pincode')} /></Field>
          <Field label="Contact Person"><input className={inputCls} value={form.contactPerson || ''} onChange={set('contactPerson')} /></Field>
          <Field label="Contact Phone"><input className={inputCls} value={form.phone || ''} onChange={set('phone')} /></Field>
          <Field label="Contact Email"><input className={inputCls} type="email" value={form.contactEmail || ''} onChange={set('contactEmail')} /></Field>
          <Field label="Lab Helpdesk Phone"><input className={inputCls} value={form.labPhone || ''} onChange={set('labPhone')} /></Field>
          <Field label="Session Hours"><input className={inputCls} value={form.sessionHours || ''} onChange={set('sessionHours')} /></Field>
          <Field label="Latitude"><input className={inputCls} type="number" step="any" value={form.lat ?? ''} onChange={set('lat')} /></Field>
          <Field label="Longitude"><input className={inputCls} type="number" step="any" value={form.lng ?? ''} onChange={set('lng')} /></Field>
          <Field label="Push-Back Cap"><input className={inputCls} type="number" min="0" max="9" value={form.pushBackCap ?? 2} onChange={set('pushBackCap')} /></Field>
          <Field label="Avg Consult (mins)"><input className={inputCls} type="number" min="1" value={form.avgConsultMins ?? 8} onChange={set('avgConsultMins')} /></Field>
          <Field label="Plan Tier">
            <select className={selectCls} value={form.planTier} onChange={set('planTier')}>
              {Object.values(PLAN_TIERS).map((t) => <option key={t.key} value={t.key}>{t.label}</option>)}
            </select>
          </Field>
          <div className="sm:col-span-2">
            <span className="block text-xs font-bold uppercase tracking-wide text-slate-500 mb-1.5">Departments Enabled</span>
            <div className="flex flex-wrap gap-2">
              {DEPARTMENTS.map((d) => {
                const on = (form.departments || []).includes(d)
                return (
                  <label key={d} className={`flex items-center gap-2 px-3 py-2 rounded-xl border cursor-pointer text-sm font-semibold ${on ? 'border-tealbrand bg-teal-50 text-teal-900' : 'border-slate-300 bg-white text-slate-500'}`}>
                    <input type="checkbox" checked={on} onChange={() => setForm((f) => ({ ...f, departments: on ? f.departments.filter((x) => x !== d) : [...(f.departments || []), d] }))} className="accent-[#0F766E]" />
                    {d}
                  </label>
                )
              })}
            </div>
          </div>
          <div className="sm:col-span-2 flex flex-col-reverse sm:flex-row gap-2 justify-end pt-1">
            <button type="button" onClick={() => setManageClinicId(null)} className="px-4 py-2.5 rounded-xl border border-slate-300 font-bold text-sm">Cancel</button>
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-tealbrand text-white font-bold text-sm hover:bg-tealbrand-dark">Save Changes</button>
          </div>
        </form>
      ) : (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
            <p className="flex items-center gap-2 text-sm font-extrabold text-slate-800">
              <KeyRound className="w-4 h-4 text-tealbrand" /> Hospital Admin Login
              <span className="ml-auto px-2.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-royal text-[11px] font-bold">Hospital Admin · /admin</span>
            </p>
            <dl className="grid sm:grid-cols-2 gap-x-4 gap-y-3 mt-3 text-sm">
              <div><dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Admin Name</dt><dd className="font-bold">{clinic.adminName || clinic.contactPerson || '—'}</dd></div>
              <div><dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Login URL</dt><dd className="font-mono font-bold break-all">{HOSPITAL_LOGIN_URL}</dd></div>
              <div><dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Email / ID</dt><dd className="font-mono font-bold break-all">{clinic.adminEmail || '—'}</dd></div>
              <div>
                <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Current Password</dt>
                <dd className="font-mono font-bold flex items-center gap-2">
                  <span className="break-all">{showCurrent ? (clinic.adminPassword || '—') : '••••••••••••'}</span>
                  <button type="button" onClick={() => setShowCurrent((s) => !s)} className="p-1 rounded-lg hover:bg-slate-200 text-slate-500" aria-label="Toggle password visibility"><Eye className="w-4 h-4" /></button>
                </dd>
              </div>
            </dl>
            <label className="mt-3 flex items-center gap-2.5 cursor-pointer select-none text-sm font-semibold">
              <input type="checkbox" checked={Boolean(clinic.requirePasswordChange)}
                onChange={(e) => { updateClinic(clinic.id, { requirePasswordChange: e.target.checked }); showToast(e.target.checked ? 'Password change required on next login' : 'Password-change flag cleared') }}
                className="accent-[#0F766E]" />
              Require password change on first login
            </label>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" onClick={copyCredentials} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-royal text-white text-sm font-bold hover:bg-royal-dark">
                <Copy className="w-4 h-4" /> Copy Credentials
              </button>
              <button type="button" onClick={() => toggleClinicAccess(clinic.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold border ${suspended ? 'bg-tealbrand text-white border-tealbrand hover:bg-tealbrand-dark' : 'bg-white text-red-600 border-red-300 hover:bg-red-50'}`}>
                {suspended ? <ShieldCheck className="w-4 h-4" /> : <Ban className="w-4 h-4" />}
                {suspended ? 'Reactivate Access' : 'Suspend Access'}
              </button>
            </div>
            <p className="text-[11px] text-slate-500 mt-2">
              Status: <span className={`font-bold ${suspended ? 'text-red-600' : 'text-tealbrand'}`}>{getClinicStatus(clinic).label}{suspended ? ' — login blocked' : ''}</span>
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 p-4 sm:p-5">
            <p className="text-sm font-extrabold text-slate-800">Reset Password</p>
            <p className="text-xs text-slate-500 mt-0.5">Generate a new strong password or type one. The Hospital Admin will be flagged to change it on first login.</p>
            <div className="grid sm:grid-cols-[1fr_auto] gap-2 mt-3">
              <PasswordInput value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="New password…" />
              <button type="button" onClick={() => { setNewPassword(generateStrongPassword(12)); showToast('Strong password generated — click Reset Password to apply') }}
                className="inline-flex justify-center items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-bold hover:bg-slate-800">
                <Sparkles className="w-4 h-4" /> Auto-Generate
              </button>
            </div>
            {newPassword && <p className="mt-2 text-xs font-mono font-bold text-slate-600 break-all">Generated: {newPassword}</p>}
            <button type="button" onClick={applyReset} className="mt-3 px-5 py-2.5 rounded-xl bg-tealbrand text-white text-sm font-bold hover:bg-tealbrand-dark">
              Reset Password
            </button>
          </div>
        </div>
      )}
    </Modal>
  )
}

export function RenewModal() {
  const { renewClinicId, setRenewClinicId, clinics, renewClinic, settings, showToast } = useSuperAdmin()
  const clinic = clinics.find((c) => c.id === renewClinicId)
  const [days, setDays] = useState(30)
  const [mode, setMode] = useState('UPI')
  useEffect(() => { if (renewClinicId) { setDays(30); setMode('UPI') } }, [renewClinicId])
  if (!clinic) return null
  const price = planPrice(clinic.planTier, settings)
  const amount = clinic.planTier === 'Pilot' ? 0 : Math.round((price / 30) * days)
  const submit = (e) => {
    e.preventDefault()
    renewClinic(clinic.id, Number(days), mode)
    setRenewClinicId(null)
  }
  return (
    <Modal open title={`Renew — ${clinic.name}`} subtitle={`${planLabel(clinic.planTier)} · currently expires ${formatDate(clinic.expiryDate)} (${getClinicStatus(clinic).label})`} onClose={() => setRenewClinicId(null)}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Renewal Period">
          <div className="grid grid-cols-3 gap-2">
            {[30, 90, 365].map((d) => (
              <button key={d} type="button" onClick={() => setDays(d)}
                className={`px-3 py-2.5 rounded-xl border text-sm font-bold ${days === d ? 'bg-royal text-white border-royal' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'}`}>
                {d === 365 ? '1 Year' : `${d} Days`}
              </button>
            ))}
          </div>
        </Field>
        <Field label="Payment Mode">
          <select className={selectCls} value={mode} onChange={(e) => setMode(e.target.value)} disabled={clinic.planTier === 'Pilot'}>
            <option>UPI</option><option>Bank Transfer</option><option>Cash</option>
          </select>
        </Field>
        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 text-sm">
          <div className="flex justify-between"><span className="text-slate-500">Renewal amount</span><span className="font-extrabold">{clinic.planTier === 'Pilot' ? '₹0 (Pilot)' : `₹${amount.toLocaleString('en-IN')}`}</span></div>
          <p className="text-xs text-slate-500 mt-1">A Paid invoice for this renewal is logged automatically in Finance &amp; Billing.</p>
          {daysRemaining(clinic.expiryDate) < 0 && <p className="text-xs font-bold text-red-600 mt-1">This clinic is expired — renewal starts from today.</p>}
        </div>
        <div className="flex flex-col-reverse sm:flex-row gap-2 justify-end">
          <button type="button" onClick={() => setRenewClinicId(null)} className="px-4 py-2.5 rounded-xl border border-slate-300 font-bold text-sm">Cancel</button>
          <button type="submit" className="px-5 py-2.5 rounded-xl bg-royal text-white font-bold text-sm hover:bg-royal-dark" onClick={() => { if (clinic.planTier === 'Pilot') showToast('Extending Pilot trial (free)') }}>
            Confirm Renewal
          </button>
        </div>
      </form>
    </Modal>
  )
}

export function RecordPaymentModal() {
  const { recordInvoiceId, setRecordInvoiceId, invoices, recordPayment, showToast } = useSuperAdmin()
  const pending = invoices.filter((i) => i.status !== 'Paid')
  const [invoiceId, setInvoiceId] = useState('')
  const [mode, setMode] = useState('UPI')
  useEffect(() => {
    if (recordInvoiceId !== null) setInvoiceId(recordInvoiceId || pending[0]?.id || '')
  }, [recordInvoiceId]) // eslint-disable-line react-hooks/exhaustive-deps
  const open = recordInvoiceId !== null
  if (!open) return null
  const invoice = invoices.find((i) => i.id === invoiceId)
  const submit = (e) => {
    e.preventDefault()
    if (!invoice) return showToast('No pending invoice selected', 'warning')
    recordPayment(invoice.id, mode)
    setRecordInvoiceId(null)
  }
  return (
    <Modal open title="Record Payment" subtitle="Marks a pending / overdue invoice as Paid and stamps today’s date." onClose={() => setRecordInvoiceId(null)}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Pending / Overdue Invoice">
          <select className={selectCls} value={invoiceId} onChange={(e) => setInvoiceId(e.target.value)}>
            {pending.length === 0 && <option value="">No pending invoices</option>}
            {pending.map((i) => (
              <option key={i.id} value={i.id}>{i.clinicName} · {i.billingMonth} · ₹{Number(i.amount).toLocaleString('en-IN')} · {i.status}</option>
            ))}
          </select>
        </Field>
        {invoice && (
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 text-sm space-y-1">
            <div className="flex justify-between"><span className="text-slate-500">Invoice</span><span className="font-bold">{invoice.invoiceNo}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Plan</span><span className="font-bold">{invoice.plan}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Amount</span><span className="font-extrabold">₹{Number(invoice.amount).toLocaleString('en-IN')}</span></div>
          </div>
        )}
        <Field label="Payment Mode">
          <select className={selectCls} value={mode} onChange={(e) => setMode(e.target.value)}>
            <option>UPI</option><option>Bank Transfer</option><option>Cash</option>
          </select>
        </Field>
        <div className="flex flex-col-reverse sm:flex-row gap-2 justify-end">
          <button type="button" onClick={() => setRecordInvoiceId(null)} className="px-4 py-2.5 rounded-xl border border-slate-300 font-bold text-sm">Cancel</button>
          <button type="submit" disabled={!invoice} className="px-5 py-2.5 rounded-xl bg-tealbrand text-white font-bold text-sm hover:bg-tealbrand-dark disabled:opacity-40">Mark as Paid</button>
        </div>
      </form>
    </Modal>
  )
}

export function AllModals() {
  return <><ManageClinicModal /><RenewModal /><RecordPaymentModal /></>
}
