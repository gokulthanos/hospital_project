import React, { useState } from 'react'
import { Settings, Save, Megaphone, UserRound } from 'lucide-react'
import { useSuperAdmin } from '../context/SuperAdminContext.jsx'
import { DEFAULT_SETTINGS } from '../data/seedData'
import { Field, PasswordInput, inputCls } from '../components/ui.jsx'

export default function SettingsPage() {
  const { settings, clinics, updateSettings, updateClinic, showToast, resetDemoData } = useSuperAdmin()
  const [form, setForm] = useState({ ...settings })
  const [newPassword, setNewPassword] = useState('')

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))
  const setChecked = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.checked }))

  const savePricing = (e) => {
    e.preventDefault()
    const caps = {
      Base: Number(form.waCapBase) || 3000,
      'Queue-Only': Number(form.waCapQueue) || 2000,
      Pilot: Number(form.waCapPilot) || 500,
    }
    updateSettings({
      basePrice: Number(form.basePrice) || 1500,
      queuePrice: Number(form.queuePrice) || 999,
      whatsappUnitCost: Number(form.whatsappUnitCost) || 0.13,
      overageRate: Number(form.overageRate) || 0.15,
      waCapBase: caps.Base,
      waCapQueue: caps['Queue-Only'],
      waCapPilot: caps.Pilot,
    })
    // Apply the configured WhatsApp allocation to every existing clinic.
    clinics.forEach((c) => updateClinic(c.id, { whatsappCap: caps[c.planTier] ?? c.whatsappCap }))
    showToast('Pricing & WhatsApp allocations saved — applied to all clinics live')
  }

  const saveAccount = (e) => {
    e.preventDefault()
    if (newPassword && newPassword.length < 6) return showToast('New Super Admin password must be at least 6 characters', 'warning')
    const patch = { adminName: (form.adminName || '').trim() || 'Super Admin', adminEmail: (form.adminEmail || '').trim() }
    if (newPassword) patch.adminPassword = newPassword
    updateSettings(patch)
    setNewPassword('')
    showToast(newPassword ? 'Super Admin account & login password updated — use it on the login page' : 'Super Admin account settings saved')
  }

  const saveBanner = () => {
    updateSettings({ maintenanceBanner: Boolean(form.maintenanceBanner), maintenanceMessage: form.maintenanceMessage })
    showToast(form.maintenanceBanner ? 'Maintenance banner is now LIVE on all Hospital Admin dashboards' : 'Maintenance banner hidden', form.maintenanceBanner ? 'warning' : 'success')
  }

  return (
    <div className="animate-page grid lg:grid-cols-2 gap-4 items-start">
      <form onSubmit={savePricing} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5 space-y-4">
        <h2 className="font-extrabold text-slate-900 flex items-center gap-2"><Settings className="w-5 h-5 text-royal" /> Default Pricing Configuration</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Base Plan (₹ / month)"><input className={inputCls} type="number" min="0" value={form.basePrice ?? ''} onChange={set('basePrice')} /></Field>
          <Field label="Queue-Only Plan (₹ / month)"><input className={inputCls} type="number" min="0" value={form.queuePrice ?? ''} onChange={set('queuePrice')} /></Field>
          <Field label="WhatsApp Unit Cost (₹ / msg)"><input className={inputCls} type="number" step="0.01" min="0" value={form.whatsappUnitCost ?? ''} onChange={set('whatsappUnitCost')} /></Field>
          <Field label="Default Overage (₹ / extra msg)"><input className={inputCls} type="number" step="0.01" min="0" value={form.overageRate ?? ''} onChange={set('overageRate')} /></Field>
          <Field label="WhatsApp Cap — Base Plan (msgs)"><input className={inputCls} type="number" min="0" value={form.waCapBase ?? ''} onChange={set('waCapBase')} /></Field>
          <Field label="WhatsApp Cap — Queue-Only (msgs)"><input className={inputCls} type="number" min="0" value={form.waCapQueue ?? ''} onChange={set('waCapQueue')} /></Field>
          <Field label="WhatsApp Cap — Pilot (msgs)"><input className={inputCls} type="number" min="0" value={form.waCapPilot ?? ''} onChange={set('waCapPilot')} /></Field>
        </div>
        <p className="text-xs text-slate-500">Changes apply instantly to MRR KPIs, WhatsApp costs and new Renew / Onboard invoices.</p>
        <button type="submit" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-royal text-white text-sm font-bold hover:bg-royal-dark"><Save className="w-4 h-4" /> Save Pricing</button>
      </form>

      <div className="space-y-4">
        <form onSubmit={saveAccount} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5 space-y-4">
          <h2 className="font-extrabold text-slate-900 flex items-center gap-2"><UserRound className="w-5 h-5 text-tealbrand" /> Super Admin Account</h2>
          <Field label="Display Name"><input className={inputCls} value={form.adminName ?? ''} onChange={set('adminName')} /></Field>
          <Field label="Email"><input className={inputCls} type="email" value={form.adminEmail ?? ''} onChange={set('adminEmail')} /></Field>
          <Field label="New Login Password (leave blank to keep current)">
            <PasswordInput value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="New Super Admin password…" />
          </Field>
          <p className="text-xs text-slate-500">Role: Office Super Admin · Coimbatore HQ (sign-out is in the sidebar footer)</p>
          <button type="submit" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-tealbrand text-white text-sm font-bold hover:bg-tealbrand-dark"><Save className="w-4 h-4" /> Save Account</button>
        </form>

        <div className={`rounded-2xl border shadow-sm p-4 sm:p-5 space-y-3 ${form.maintenanceBanner ? 'bg-amber-50 border-amber-200' : 'bg-white border-slate-200'}`}>
          <h2 className="font-extrabold text-slate-900 flex items-center gap-2"><Megaphone className="w-5 h-5 text-amberbrand" /> Global Maintenance Banner</h2>
          <p className="text-xs text-slate-600">When ON, the message below appears at the top of every Hospital Admin dashboard (and here).</p>
          <Field label="Banner Message">
            <textarea className={inputCls} rows="2" value={form.maintenanceMessage ?? ''} onChange={set('maintenanceMessage')} />
          </Field>
          <label className="flex items-center gap-3 cursor-pointer select-none">
            <input type="checkbox" checked={Boolean(form.maintenanceBanner)} onChange={setChecked('maintenanceBanner')} className="w-5 h-5 rounded accent-[#D97706]" />
            <span className="text-sm font-bold text-slate-800">Show maintenance banner on all Hospital Admin dashboards</span>
          </label>
          <button onClick={saveBanner} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amberbrand text-white text-sm font-bold hover:opacity-90"><Save className="w-4 h-4" /> Apply Banner Setting</button>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5">
          <h3 className="font-extrabold text-slate-900">Demo Data</h3>
          <p className="text-xs text-slate-500 mt-1">Restore the original Coimbatore seed clinics, invoices and DPDP requests (clears localStorage changes).</p>
          <button onClick={() => { resetDemoData(); setForm({ ...DEFAULT_SETTINGS }) }} className="mt-3 px-4 py-2 rounded-xl border border-red-200 text-red-600 bg-white text-sm font-bold hover:bg-red-50">Reset Demo Data</button>
        </div>
      </div>
    </div>
  )
}
