import React, { useState } from 'react'
import {
  Building2, MapPin, Settings2, CreditCard, KeyRound, Eye, Sparkles,
  CheckCircle2, Copy, ArrowRight, ArrowLeft, RefreshCw, ShieldCheck, Plus,
} from 'lucide-react'
import { useSuperAdmin } from '../context/SuperAdminContext.jsx'
import {
  DEPARTMENTS, HOSPITAL_LOGIN_URL, PLAN_TIERS, addDays, credentialsMessage,
  daysFromNow, formatDate, formatINR, generateStrongPassword, nextClinicCode, planPrice, planWaCap,
} from '../data/seedData'
import { Field, PasswordInput, copyText, inputCls } from '../components/ui.jsx'

const selectCls = inputCls
const STEPS = [
  { label: 'Hospital Profile & Location', icon: MapPin },
  { label: 'Operations & Queue Config', icon: Settings2 },
  { label: 'Plan & Billing Setup', icon: CreditCard },
  { label: 'Hospital Admin Account', icon: KeyRound },
]

const PLAN_CARDS = [
  {
    key: 'Base', title: '₹1,500/month Base Plan',
    desc: 'Full connected flow + 3,000 WhatsApp msgs cap',
  },
  {
    key: 'Queue-Only', title: '₹999/month Queue-Only Fallback',
    desc: 'Queue + basic alerts · 2,000 WhatsApp msgs cap',
  },
  {
    key: 'Pilot', title: 'Pilot / Free Trial',
    desc: 'Custom trial days (default 30) · 500 WhatsApp msgs cap',
  },
]

function slugify(name) {
  return String(name || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 24) || 'clinic'
}

export default function AddHospitalPage() {
  const { addClinic, clinics, settings, navigate, setGlobalQuery, showToast } = useSuperAdmin()
  const [step, setStep] = useState(0)
  const [created, setCreated] = useState(null)
  const [errors, setErrors] = useState({})

  const freshForm = () => ({
    // Step 1
    name: '', clinicCode: nextClinicCode(clinics), area: '', city: 'Coimbatore',
    address: '', pincode: '', lat: '11.0168', lng: '76.9558',
    contactPerson: '', phone: '+91 ', contactEmail: '', labPhone: '',
    // Step 2
    morningSession: 'Morning OP 08:00 - 13:00', eveningSession: 'Evening OP 17:00 - 21:00',
    pushBackCap: 2, avgConsultMins: 8, departments: [...DEPARTMENTS], initialStatus: 'Active',
    // Step 3
    planTier: 'Base', trialDays: 30, planDays: 30, startDate: daysFromNow(0),
    paymentStatus: 'Pending', paymentMode: 'UPI',
    // Step 4
    adminName: '', adminEmail: '', adminPassword: '', confirmPassword: '',
    requirePasswordChange: true,
  })
  const [form, setForm] = useState(freshForm)

  const set = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); setErrors((er) => ({ ...er, [k]: '' })) }

  const durationDays = form.planTier === 'Pilot' ? (Number(form.trialDays) || 30) : (Number(form.planDays) || 30)
  const expiryDate = form.startDate ? addDays(form.startDate, durationDays) : ''
  const amount = Math.round(planPrice(form.planTier, settings) * (durationDays / 30))

  const pickInitialStatus = (v) => {
    setForm((f) => ({
      ...f, initialStatus: v,
      planTier: v === 'Pilot' ? 'Pilot' : (f.planTier === 'Pilot' ? 'Base' : f.planTier),
    }))
  }
  const pickPlan = (tier) => {
    setForm((f) => ({ ...f, planTier: tier, initialStatus: tier === 'Pilot' ? 'Pilot' : 'Active' }))
  }
  const toggleDept = (d) => setForm((f) => ({
    ...f, departments: f.departments.includes(d) ? f.departments.filter((x) => x !== d) : [...f.departments, d],
  }))
  const generate = (target = 'both') => {
    const pwd = generateStrongPassword(12)
    setForm((f) => target === 'confirm'
      ? { ...f, confirmPassword: pwd }
      : { ...f, adminPassword: pwd, confirmPassword: pwd })
    showToast('Strong password generated')
  }

  const validateStep = (s) => {
    const er = {}
    if (s === 0) {
      if (!form.name.trim()) er.name = 'Hospital / clinic name is required'
      if (!form.clinicCode.trim()) er.clinicCode = 'Clinic Code is required'
      else if (clinics.some((c) => c.clinicCode && c.clinicCode.toUpperCase() === form.clinicCode.trim().toUpperCase())) {
        er.clinicCode = `Code ${form.clinicCode.trim().toUpperCase()} is already in use`
      }
    }
    if (s === 1 && form.departments.length === 0) er.departments = 'Enable at least one department'
    if (s === 2 && !form.startDate) er.startDate = 'Plan start date is required'
    if (s === 3) {
      if (!form.adminName.trim()) er.adminName = 'Admin full name is required'
      if (!form.adminEmail.trim()) er.adminEmail = 'Admin login email / username is required'
      else if (!form.adminEmail.includes('@')) er.adminEmail = 'Enter a valid email (must contain @)'
      else if (clinics.some((c) => c.adminEmail && c.adminEmail.toLowerCase() === form.adminEmail.trim().toLowerCase())) {
        er.adminEmail = 'This admin email is already used by another clinic'
      }
      if (!form.adminPassword) er.adminPassword = 'Password is required'
      else if (form.adminPassword.length < 6) er.adminPassword = 'Password must be at least 6 characters'
      if (form.adminPassword !== form.confirmPassword) er.confirmPassword = 'Passwords do not match'
    }
    setErrors(er)
    return Object.keys(er).length === 0
  }

  const next = () => { if (validateStep(step)) setStep((s) => Math.min(3, s + 1)) }
  const back = () => { setErrors({}); setStep((s) => Math.max(0, s - 1)) }

  const close = () => navigate('hospitals')
  const addAnother = () => { setForm(freshForm()); setStep(0); setCreated(null); setErrors({}); window.scrollTo({ top: 0 }) }

  const create = () => {
    if (!validateStep(3)) return
    const sessionHours = [form.morningSession.trim(), form.eveningSession.trim()].filter(Boolean).join(' · ')
    const clinic = addClinic({
      ...form, sessionHours,
      clinicCode: form.clinicCode.trim().toUpperCase(),
    })
    setCreated(clinic)
  }

  const copyCredentials = async (clinic) => {
    const ok = await copyText(credentialsMessage(clinic))
    showToast(ok ? 'Login credentials copied — ready to paste into WhatsApp' : 'Copy failed — select and copy manually', ok ? 'success' : 'warning')
  }

  // ---------- SUCCESS SCREEN ----------
  if (created) {
    return (
      <div className="animate-page max-w-3xl mx-auto">
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-8">
          <div className="text-center">
            <span className="inline-flex p-3 rounded-full bg-teal-50 border border-teal-200"><CheckCircle2 className="w-8 h-8 text-tealbrand" /></span>
            <h2 className="mt-3 text-xl sm:text-2xl font-extrabold text-slate-900">Hospital Onboarded Successfully!</h2>
            <p className="text-sm text-slate-500 mt-1">Share the credentials card below with the clinic owner.</p>
          </div>
        <div className="mt-4 rounded-2xl border border-teal-200 bg-teal-50/60 p-4 sm:p-5 text-left">
          <div className="flex flex-wrap items-center gap-2 justify-between">
            <div>
              <p className="font-extrabold text-slate-900 text-lg leading-tight">{created.name}</p>
              <p className="text-xs text-slate-500 font-mono">{created.clinicCode} · {created.area}, {created.city}</p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-white border border-teal-200 text-tealbrand text-[11px] font-bold">
              {created.planTier === 'Pilot' ? 'Pilot (Free Trial)' : `${PLAN_TIERS[created.planTier]?.label} · expires ${formatDate(created.expiryDate)}`}
            </span>
          </div>
          <dl className="grid sm:grid-cols-2 gap-x-4 gap-y-3 mt-4 text-sm">
            <CredRow label="Hospital Admin Login URL" value={HOSPITAL_LOGIN_URL} mono />
            <CredRow label="Hospital Admin Email / ID" value={created.adminEmail} mono />
            <CredRow label="Password" value={created.adminPassword} mono />
            <CredRow label="Admin Name" value={created.adminName || created.contactPerson || '—'} />
          </dl>
          {created.requirePasswordChange && (
            <p className="mt-3 text-xs font-bold text-amberbrand">This account is flagged: password change required on first login.</p>
          )}
        </div>
        <pre className="mt-3 whitespace-pre-wrap rounded-2xl bg-slate-50 border border-slate-200 p-3.5 text-xs text-slate-600 font-sans">{credentialsMessage(created)}</pre>
        <div className="mt-5 flex flex-col-reverse sm:flex-row flex-wrap gap-2 justify-end">
          <button onClick={addAnother} className="inline-flex justify-center items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 font-bold text-sm hover:bg-slate-50">
            <Plus className="w-4 h-4" /> Add Another Hospital
          </button>
          <button onClick={() => { setGlobalQuery(created.name); navigate('hospitals') }}
            className="inline-flex justify-center items-center gap-2 px-4 py-2.5 rounded-xl border border-royal text-royal bg-white font-bold text-sm hover:bg-blue-50">
            <Building2 className="w-4 h-4" /> View in Directory
          </button>
          <button onClick={() => copyCredentials(created)}
            className="inline-flex justify-center items-center gap-2 px-5 py-2.5 rounded-xl bg-royal text-white font-bold text-sm hover:bg-royal-dark">
            <Copy className="w-4 h-4" /> Copy Login Credentials
          </button>
        </div>
        </div>
      </div>
    )
  }

  const StepIcon = STEPS[step].icon
  return (
    <div className="animate-page max-w-4xl mx-auto">
      <div className="flex flex-wrap items-start gap-3 mb-4">
        <div className="flex-1 min-w-[220px]">
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <Plus className="w-6 h-6 text-royal" /> Add New Hospital
          </h2>
          <p className="text-sm text-slate-500 mt-1">Onboard a hospital and generate its Hospital Admin login in 4 steps.</p>
        </div>
        <button onClick={() => navigate('hospitals')} className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-bold hover:bg-slate-50">
          <ArrowLeft className="w-4 h-4" /> Back to Directory
        </button>
      </div>
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-4 sm:p-6">
      {/* Progress */}
      <div className="mb-5">
        <div className="flex justify-between gap-1 mb-2">
          {STEPS.map((s, i) => {
            const Icon = s.icon
            const done = i < step
            const active = i === step
            return (
              <button key={s.label} type="button" onClick={() => i < step && setStep(i)} disabled={i > step}
                className="flex-1 flex flex-col items-center gap-1 group disabled:cursor-default">
                <span className={`w-9 h-9 rounded-full flex items-center justify-center border-2 transition ${done ? 'bg-tealbrand border-tealbrand text-white' : active ? 'bg-royal border-royal text-white' : 'bg-white border-slate-300 text-slate-400'}`}>
                  {done ? <CheckCircle2 className="w-4.5 h-4.5" /> : <Icon className="w-4 h-4" />}
                </span>
                <span className={`text-[10px] sm:text-[11px] font-bold text-center leading-tight ${active ? 'text-royal' : done ? 'text-tealbrand' : 'text-slate-400'}`}>
                  <span className="hidden sm:inline">{i + 1}. </span>{s.label}
                </span>
              </button>
            )
          })}
        </div>
        <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
          <div className="h-full bg-royal rounded-full transition-all duration-300" style={{ width: `${((step + 1) / 4) * 100}%` }} />
        </div>
        <p className="mt-2 text-xs font-bold text-slate-500 flex items-center gap-1.5">
          <StepIcon className="w-3.5 h-3.5 text-royal" /> Step {step + 1} of 4 — {STEPS[step].label}
        </p>
      </div>

      {step === 0 && (
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Clinic / Hospital Name *">
            <input className={inputCls} value={form.name} onChange={set('name')} placeholder="e.g. Cauvery Clinic" />
            {errors.name && <Err>{errors.name}</Err>}
          </Field>
          <Field label="Clinic Code / ID">
            <div className="flex gap-2">
              <input className={inputCls} value={form.clinicCode} onChange={set('clinicCode')} placeholder="CLN-CBE-008" />
              <button type="button" onClick={() => setForm((f) => ({ ...f, clinicCode: nextClinicCode(clinics) }))} className="shrink-0 px-3 rounded-xl border border-slate-300 bg-white text-xs font-bold hover:bg-slate-50 inline-flex items-center gap-1">
                <RefreshCw className="w-3.5 h-3.5" /> Auto
              </button>
            </div>
            {errors.clinicCode && <Err>{errors.clinicCode}</Err>}
          </Field>
          <Field label="Area / Neighborhood"><input className={inputCls} value={form.area} onChange={set('area')} placeholder="Saravanampatti" /></Field>
          <Field label="City"><input className={inputCls} value={form.city} onChange={set('city')} placeholder="Coimbatore" /></Field>
          <div className="sm:col-span-2"><Field label="Full Street Address"><input className={inputCls} value={form.address} onChange={set('address')} placeholder="Street, landmark…" /></Field></div>
          <Field label="Pincode"><input className={inputCls} value={form.pincode} onChange={set('pincode')} placeholder="641035" inputMode="numeric" /></Field>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Latitude"><input className={inputCls} type="number" step="any" value={form.lat} onChange={set('lat')} /></Field>
            <Field label="Longitude"><input className={inputCls} type="number" step="any" value={form.lng} onChange={set('lng')} /></Field>
          </div>
          <p className="sm:col-span-2 text-[11px] text-slate-400 -mt-1">Lat/Lng place this hospital on the Patient App Discovery Map.</p>
          <Field label="Contact Person Name"><input className={inputCls} value={form.contactPerson} onChange={set('contactPerson')} placeholder="Dr. …" /></Field>
          <Field label="Contact Phone"><input className={inputCls} value={form.phone} onChange={set('phone')} placeholder="+91 …" /></Field>
          <Field label="Contact Email"><input className={inputCls} type="email" value={form.contactEmail} onChange={set('contactEmail')} placeholder="contact@clinic.in" /></Field>
          <Field label="Lab Helpdesk Phone"><input className={inputCls} value={form.labPhone} onChange={set('labPhone')} placeholder="+91 …" /></Field>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Morning Session"><input className={inputCls} value={form.morningSession} onChange={set('morningSession')} placeholder="Morning OP 08:00 - 13:00" /></Field>
            <Field label="Evening Session"><input className={inputCls} value={form.eveningSession} onChange={set('eveningSession')} placeholder="Evening OP 17:00 - 21:00" /></Field>
            <Field label="Max Push-Back Cap (3rd miss = No-Show)"><input className={inputCls} type="number" min="0" max="9" value={form.pushBackCap} onChange={set('pushBackCap')} /></Field>
            <Field label="Default Avg Consult Time (mins)"><input className={inputCls} type="number" min="1" max="60" value={form.avgConsultMins} onChange={set('avgConsultMins')} /></Field>
          </div>
          <div>
            <span className={label}>Departments Enabled</span>
            <div className="grid grid-cols-2 gap-2">
              {DEPARTMENTS.map((d) => (
                <label key={d} className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl border cursor-pointer text-sm font-semibold ${form.departments.includes(d) ? 'border-tealbrand bg-teal-50 text-teal-900' : 'border-slate-300 bg-white text-slate-600'}`}>
                  <input type="checkbox" checked={form.departments.includes(d)} onChange={() => toggleDept(d)} className="w-4 h-4 accent-[#0F766E]" />
                  {d}
                </label>
              ))}
            </div>
            {errors.departments && <Err>{errors.departments}</Err>}
          </div>
          <div>
            <span className={label}>Initial Clinic Status</span>
            <div className="grid grid-cols-2 gap-2">
              {[
                { v: 'Active', desc: 'Live paid clinic from day one' },
                { v: 'Pilot', desc: 'Free trial — selects Pilot plan' },
              ].map((o) => (
                <label key={o.v} className={`flex items-start gap-2.5 px-3.5 py-3 rounded-2xl border cursor-pointer ${form.initialStatus === o.v ? 'border-royal bg-blue-50' : 'border-slate-300 bg-white'}`}>
                  <input type="radio" name="initialStatus" checked={form.initialStatus === o.v} onChange={() => pickInitialStatus(o.v)} className="mt-0.5 accent-[#1E40AF]" />
                  <span><span className="block text-sm font-extrabold">{o.v}</span><span className="block text-xs text-slate-500">{o.desc}</span></span>
                </label>
              ))}
            </div>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <div>
            <span className={label}>Plan Tier</span>
            <div className="space-y-2">
              {PLAN_CARDS.map((p) => {
                const price = planPrice(p.key, settings)
                const selected = form.planTier === p.key
                return (
                  <label key={p.key} className={`flex items-start gap-3 px-4 py-3.5 rounded-2xl border cursor-pointer transition ${selected ? 'border-royal bg-blue-50 ring-1 ring-royal' : 'border-slate-300 bg-white hover:border-slate-400'}`}>
                    <input type="radio" name="planTier" checked={selected} onChange={() => pickPlan(p.key)} className="mt-1 accent-[#1E40AF]" />
                    <span className="flex-1 min-w-0">
                      <span className="block font-extrabold text-slate-900">{p.title}</span>
                      <span className="block text-xs text-slate-500">{p.desc}</span>
                      {p.key === 'Pilot' && selected && (
                        <span className="mt-2 flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                          <span className="text-xs font-bold text-slate-600">Trial days:</span>
                          <input type="number" min="1" max="365" value={form.trialDays} onChange={set('trialDays')} className="w-24 rounded-lg border border-slate-300 px-2 py-1.5 text-sm font-bold" />
                        </span>
                      )}
                      {p.key !== 'Pilot' && selected && (
                        <span className="mt-2 flex flex-wrap items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                          <span className="text-xs font-bold text-slate-600">Duration:</span>
                          {[30, 90, 180, 365].map((d) => (
                            <button key={d} type="button" onClick={() => setForm((f) => ({ ...f, planDays: d }))}
                              className={`px-2.5 py-1 rounded-lg border text-[11px] font-extrabold ${Number(form.planDays) === d ? 'bg-royal text-white border-royal' : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'}`}>
                              {d === 30 ? '30d · Monthly' : d === 90 ? '90d · Quarterly' : d === 180 ? '180d · Half-Yearly' : '365d · Annual'}
                            </button>
                          ))}
                        </span>
                      )}
                    </span>
                    <span className="text-right shrink-0">
                      <span className="block font-extrabold text-royal">{price ? formatINR(price) : '₹0'}</span>
                      <span className="block text-[11px] text-slate-500">{planWaCap(p.key, settings).toLocaleString('en-IN')} msgs cap</span>
                    </span>
                  </label>
                )
              })}
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Plan Start Date">
              <input className={inputCls} type="date" value={form.startDate} onChange={set('startDate')} />
              {errors.startDate && <Err>{errors.startDate}</Err>}
            </Field>
            <div>
              <span className={label}>Plan Ending / Expiry Date</span>
              <div className="rounded-xl border border-teal-200 bg-teal-50 px-3 py-2.5 text-sm font-extrabold text-tealbrand">
                {expiryDate ? formatDate(expiryDate) : '—'} <span className="text-slate-500 font-semibold text-xs">({durationDays} days · auto-calculated)</span>
              </div>
            </div>
          </div>
          {form.planTier !== 'Pilot' ? (
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Payment Status">
                <select className={selectCls} value={form.paymentStatus} onChange={set('paymentStatus')}>
                  <option value="Paid">Paid</option>
                  <option value="Pending">Pending</option>
                </select>
              </Field>
              <Field label="Payment Mode">
                <select className={selectCls} value={form.paymentMode} onChange={set('paymentMode')} disabled={form.paymentStatus === 'Pending'}>
                  <option>UPI</option><option>Bank Transfer</option><option>Cash</option>
                </select>
              </Field>
            </div>
          ) : (
            <p className="text-sm font-semibold text-slate-500 rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-3">Pilot is free — a ₹0 Paid trial invoice is logged and no payment is collected.</p>
          )}
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 text-sm flex justify-between">
            <span className="text-slate-500">First invoice amount</span>
            <span className="font-extrabold">{amount ? formatINR(amount) : '₹0 (Pilot)'} {form.planTier !== 'Pilot' && <span className="text-xs font-bold text-slate-500">· {form.paymentStatus}</span>}</span>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Admin Full Name *">
              <input className={inputCls} value={form.adminName} onChange={set('adminName')} placeholder="e.g. Dr. Meena Rajan" />
              {errors.adminName && <Err>{errors.adminName}</Err>}
            </Field>
            <Field label="Admin Login Email / Username *">
              <div className="flex gap-2">
                <input className={inputCls} type="email" value={form.adminEmail} onChange={set('adminEmail')} placeholder="admin@cauveryclinic.in" />
                <button type="button" onClick={() => setForm((f) => ({ ...f, adminEmail: `admin@${slugify(f.name)}.in` }))} className="shrink-0 px-3 rounded-xl border border-slate-300 bg-white text-xs font-bold hover:bg-slate-50">Suggest</button>
              </div>
              {errors.adminEmail && <Err>{errors.adminEmail}</Err>}
            </Field>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <span className={label}>Password *</span>
              <PasswordInput value={form.adminPassword} onChange={set('adminPassword')} placeholder="Enter or generate password" />
              {errors.adminPassword && <Err>{errors.adminPassword}</Err>}
            </div>
            <div>
              <span className={label}>Confirm Password *</span>
              <PasswordInput value={form.confirmPassword} onChange={set('confirmPassword')} placeholder="Re-enter password" />
              {errors.confirmPassword && <Err>{errors.confirmPassword}</Err>}
            </div>
          </div>
          <button type="button" onClick={() => generate('both')} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-tealbrand text-white text-sm font-bold hover:bg-tealbrand-dark">
            <Sparkles className="w-4 h-4" /> Auto-Generate Strong Password
          </button>
          <label className="flex items-start gap-2.5 cursor-pointer select-none">
            <input type="checkbox" checked={form.requirePasswordChange} onChange={(e) => setForm((f) => ({ ...f, requirePasswordChange: e.target.checked }))} className="mt-0.5 w-4.5 h-4.5 accent-[#0F766E]" />
            <span className="text-sm font-semibold">Require password change on first login</span>
          </label>
          <div className="rounded-2xl border border-blue-200 bg-blue-50 px-4 py-3 flex items-center gap-2.5 text-sm">
            <ShieldCheck className="w-5 h-5 text-royal shrink-0" />
            <span><span className="font-extrabold text-royal">Role: Hospital Admin</span> <span className="text-slate-600">(Access to /admin inside hospital-overall/ · {HOSPITAL_LOGIN_URL})</span></span>
          </div>
          <p className="text-xs text-slate-400 flex items-center gap-1"><Eye className="w-3.5 h-3.5" /> Use the eye icon to preview the password before creating the hospital.</p>
        </div>
      )}

      <div className="mt-6 flex flex-col-reverse sm:flex-row gap-2 justify-between border-t border-slate-100 pt-4">
        <button type="button" onClick={close} className="px-4 py-2.5 rounded-xl border border-slate-300 font-bold text-sm">Cancel</button>
        <div className="flex gap-2 justify-end">
          {step > 0 && (
            <button type="button" onClick={back} className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 bg-white font-bold text-sm hover:bg-slate-50">
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
          )}
          {step < 3 ? (
            <button type="button" onClick={next} className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-royal text-white font-bold text-sm hover:bg-royal-dark">
              Continue <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button type="button" onClick={create} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-royal text-white font-bold text-sm hover:bg-royal-dark shadow-lg shadow-blue-200">
              <Building2 className="w-4 h-4" /> Create Hospital &amp; Generate Login
            </button>
          )}
        </div>
      </div>
      </div>
    </div>
  )
}

const label = 'block text-xs font-bold uppercase tracking-wide text-slate-500 mb-1.5'
function Err({ children }) {
  return <p className="text-xs font-bold text-red-600 mt-1.5">{children}</p>
}
function CredRow({ label: l, value, mono }) {
  return (
    <div className="min-w-0">
      <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{l}</dt>
      <dd className={`font-bold text-slate-900 break-all ${mono ? 'font-mono text-[13px]' : ''}`}>{value || '—'}</dd>
    </div>
  )
}
