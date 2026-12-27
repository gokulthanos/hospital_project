import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { superAdminApi } from '../superAdminApi'
import {
  DEPARTMENTS, PLAN_TIERS, addDays, daysFromNow, formatDate, getClinicStatus, isoDate,
  monthLabel, nextClinicCode, planCap, planLabel, planPrice, planWaCap, seedState,
} from '../data/seedData'

const SuperAdminContext = createContext(null)

function getInitialData() {
  const saved = superAdminApi.loadState()
  if (saved && Array.isArray(saved.clinics) && Array.isArray(saved.invoices)) {
    const seed = seedState()
    const clinics = saved.clinics.map((c, i) => ({
      ...c,
      clinicCode: c.clinicCode || `CLN-CBE-${String(i + 1).padStart(3, '0')}`,
      adminName: c.adminName || c.contactPerson || 'Hospital Admin',
      departments: Array.isArray(c.departments) && c.departments.length ? c.departments : [...DEPARTMENTS],
      initialStatus: c.initialStatus || (c.planTier === 'Pilot' ? 'Pilot' : 'Active'),
    }))
    return {
      clinics,
      invoices: saved.invoices.length ? saved.invoices : seed.invoices,
      dpdpRequests: saved.dpdpRequests || seed.dpdpRequests,
      settings: { ...seed.settings, ...(saved.settings || {}) },
    }
  }
  return seedState()
}

export const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', breadcrumb: 'Platform Overview' },
  { id: 'add-hospital', label: 'Add New Hospital', breadcrumb: 'Add New Hospital', hidden: true },
  { id: 'hospitals', label: 'Hospitals & Clinics', breadcrumb: 'Hospitals & Clinics' },
  { id: 'plans', label: 'Plans & Expiry', breadcrumb: 'Plans & Expiry' },
  { id: 'finance', label: 'Finance & Billing', breadcrumb: 'Finance & Billing' },
  { id: 'whatsapp', label: 'WhatsApp Monitor', breadcrumb: 'WhatsApp Monitor' },
  { id: 'dpdp', label: 'DPDP Compliance', breadcrumb: 'DPDP Compliance' },
  { id: 'settings', label: 'Settings', breadcrumb: 'Settings' },
]

export function SuperAdminProvider({ children }) {
  const [data, setData] = useState(getInitialData)
  // Login-gated: only a credential-verified session (set by signIn with
  // the Super Admin email + password) restores the dashboard. Legacy
  // auto demo sessions without `verified` are treated as signed out.
  const [session, setSession] = useState(() => {
    const saved = superAdminApi.loadSession()
    return saved && saved.verified ? saved : null
  })
  const [toast, setToast] = useState(null)
  const [view, setView] = useState('overview')
  const [globalQuery, setGlobalQuery] = useState('')
  const [manageClinicId, setManageClinicId] = useState(null)
  const [renewClinicId, setRenewClinicId] = useState(null)
  const [recordInvoiceId, setRecordInvoiceId] = useState(null)

  useEffect(() => { superAdminApi.saveState(data) }, [data])
  useEffect(() => { superAdminApi.saveSession(session) }, [session])

  useEffect(() => superAdminApi.subscribeClinics((remote) => {
    if (remote && Array.isArray(remote.clinics)) setData(remote)
  }), [])

  const showToast = useCallback((message, tone = 'success') => {
    const id = Date.now() + Math.random()
    setToast({ message, tone, id })
    setTimeout(() => setToast((prev) => (prev && prev.id === id ? null : prev)), 3800)
  }, [])

  const navigate = useCallback((next) => { setView(next); window.scrollTo({ top: 0 }) }, [])

  // ---------- derived finance ----------
  const summary = useMemo(() => {
    const { clinics, invoices, settings } = data
    const unitCost = Number(settings.whatsappUnitCost) || 0.13
    const activeClinics = clinics.filter((c) => {
      const s = getClinicStatus(c)
      return ['Active', 'Active (Pilot)', 'Expiring Soon'].includes(s.label)
    })
    const paidClinics = activeClinics.filter((c) => c.planTier !== 'Pilot')
    const pilotClinics = activeClinics.filter((c) => c.planTier === 'Pilot')
    const mrr = activeClinics.reduce((sum, c) => sum + planPrice(c.planTier, settings), 0)
    const collected = invoices.filter((i) => i.status === 'Paid').reduce((s, i) => s + (Number(i.amount) || 0), 0)
    const pending = invoices.filter((i) => i.status === 'Pending').reduce((s, i) => s + (Number(i.amount) || 0), 0)
    const overdue = invoices.filter((i) => i.status === 'Overdue').reduce((s, i) => s + (Number(i.amount) || 0), 0)
    const whatsappMsgs = clinics.reduce((s, c) => s + (Number(c.whatsappUsed) || 0), 0)
    const whatsappCost = whatsappMsgs * unitCost
    const overageMsgs = clinics.reduce((s, c) => s + Math.max(0, (Number(c.whatsappUsed) || 0) - planCap(c.planTier, c)), 0)
    const overageFee = overageMsgs * (Number(settings.overageRate) || 0.15)
    const expiringSoon = clinics.filter((c) => getClinicStatus(c).label === 'Expiring Soon')
    const nearCap = clinics.filter((c) => {
      const cap = planCap(c.planTier, c)
      return cap > 0 && (Number(c.whatsappUsed) || 0) / cap >= 0.8
    })
    return {
      activeCount: activeClinics.length,
      totalClinics: clinics.length,
      paidCount: paidClinics.length,
      pilotCount: pilotClinics.length,
      mrr, collected, pending, overdue,
      pendingTotal: pending + overdue,
      whatsappMsgs, whatsappCost, overageMsgs, overageFee,
      tokensToday: clinics.reduce((s, c) => s + (Number(c.tokensToday) || 0), 0),
      expiringSoon, nearCap,
      alertCount: expiringSoon.length + nearCap.length,
    }
  }, [data])

  // ---------- clinic actions ----------
  const addClinic = useCallback((input) => {
    const tier = PLAN_TIERS[input.planTier] ? input.planTier : 'Base'
    const startDate = input.startDate || daysFromNow(0)
    const durationDays = tier === 'Pilot' ? (Number(input.trialDays) || 30) : (Number(input.planDays) || 30)
    const paymentStatus = tier === 'Pilot' ? 'Paid' : (input.paymentStatus === 'Paid' ? 'Paid' : 'Pending')
    const c = {
      id: `cl-${Date.now()}`,
      clinicCode: (input.clinicCode || '').trim().toUpperCase() || nextClinicCode(data.clinics),
      name: input.name.trim(),
      area: (input.area || '').trim() || 'Coimbatore',
      city: (input.city || 'Coimbatore').trim(),
      address: (input.address || '').trim(),
      pincode: (input.pincode || '').trim(),
      lat: Number(input.lat) || 11.0168,
      lng: Number(input.lng) || 76.9558,
      contactPerson: (input.contactPerson || '').trim(),
      contactEmail: (input.contactEmail || '').trim().toLowerCase(),
      phone: (input.phone || '').trim(),
      labPhone: (input.labPhone || '').trim(),
      adminName: (input.adminName || '').trim(),
      adminEmail: (input.adminEmail || '').trim().toLowerCase(),
      adminPassword: input.adminPassword || 'clinic123',
      requirePasswordChange: Boolean(input.requirePasswordChange),
      sessionHours: (input.sessionHours || 'Morning OP 08:00 - 13:00 · Evening OP 17:00 - 21:00').trim(),
      departments: Array.isArray(input.departments) && input.departments.length
        ? input.departments : [...DEPARTMENTS],
      pushBackCap: Number(input.pushBackCap ?? 2),
      avgConsultMins: Number(input.avgConsultMins ?? 8),
      planTier: tier,
      whatsappCap: planWaCap(tier, data.settings),
      whatsappUsed: 0,
      tokensToday: 0,
      startDate,
      expiryDate: addDays(startDate, durationDays),
      initialStatus: input.initialStatus === 'Pilot' || tier === 'Pilot' ? 'Pilot' : 'Active',
      accountStatus: 'Active',
      dpdpSigned: false,
      dpdpDate: '',
    }
    setData((prev) => {
      const amount = Math.round(planPrice(tier, prev.settings) * (durationDays / 30))
      const invoice = {
        id: `inv-${c.id}`, invoiceNo: `GST/2026-27/${2000 + prev.invoices.length}`,
        clinicId: c.id, clinicName: c.name, billingMonth: monthLabel(0), monthKey: isoDate(new Date()),
        plan: planLabel(tier), planTier: tier, amount,
        paymentMode: tier === 'Pilot' ? '—' : (input.paymentMode || 'UPI'),
        date: daysFromNow(0), status: paymentStatus,
      }
      return { ...prev, clinics: [c, ...prev.clinics], invoices: [invoice, ...prev.invoices] }
    })
    showToast(`Onboarded ${c.name} (${c.clinicCode}) — Hospital Admin login: ${c.adminEmail}`)
    return c
  }, [showToast, data.clinics, data.settings])

  const resetClinicPassword = useCallback((id, newPassword) => {
    const pwd = String(newPassword || '').trim()
    if (!pwd) { showToast('Enter or generate a new password first', 'warning'); return }
    let name = ''
    setData((prev) => ({
      ...prev,
      clinics: prev.clinics.map((cl) => {
        if (cl.id !== id) return cl
        name = cl.name
        return { ...cl, adminPassword: pwd, requirePasswordChange: true }
      }),
    }))
    showToast(`Password reset for ${name || 'clinic'} — Hospital Admin must change it on first login`)
  }, [showToast])

  const toggleClinicAccess = useCallback((id) => {
    let name = '', suspended = false
    setData((prev) => ({
      ...prev,
      clinics: prev.clinics.map((cl) => {
        if (cl.id !== id) return cl
        name = cl.name
        suspended = cl.accountStatus !== 'Suspended'
        return { ...cl, accountStatus: suspended ? 'Suspended' : 'Active' }
      }),
    }))
    showToast(`${name || 'Clinic'} access ${suspended ? 'SUSPENDED — login blocked' : 'REACTIVATED'}`, suspended ? 'warning' : 'success')
  }, [showToast])

  const updateClinic = useCallback((id, patch) => {
    setData((prev) => ({
      ...prev,
      clinics: prev.clinics.map((c) => {
        if (c.id !== id) return c
        const next = { ...c, ...patch }
        if (patch.planTier && patch.planTier !== c.planTier) {
          next.whatsappCap = PLAN_TIERS[patch.planTier]?.cap ?? c.whatsappCap
        }
        if (patch.phone !== undefined) next.phone = String(patch.phone).trim()
        if (patch.adminEmail !== undefined) next.adminEmail = String(patch.adminEmail).trim().toLowerCase()
        return next
      }),
    }))
  }, [])

  const renewClinic = useCallback((id, days, paymentMode = 'UPI') => {
    let clinicName = ''
    setData((prev) => {
      const target = prev.clinics.find((c) => c.id === id)
      if (!target) return prev
      clinicName = target.name
      const today = daysFromNow(0)
      const base = target.expiryDate >= today ? target.expiryDate : today
      const newExpiry = addDays(base, Number(days) || 30)
      const amount = planPrice(target.planTier, prev.settings)
      const wasExpired = target.expiryDate < today
      const nextClinics = prev.clinics.map((c) => (c.id === id
        ? { ...c, expiryDate: newExpiry, accountStatus: c.accountStatus === 'Suspended' ? c.accountStatus : 'Active' }
        : c))
      const invoice = {
        id: `inv-renew-${Date.now()}`, invoiceNo: `GST/2026-27/${2000 + prev.invoices.length + 1}`,
        clinicId: id, clinicName: target.name, billingMonth: monthLabel(0), monthKey: isoDate(new Date()),
        plan: planLabel(target.planTier), planTier: target.planTier, amount,
        paymentMode: target.planTier === 'Pilot' ? '—' : paymentMode,
        date: daysFromNow(0), status: 'Paid',
      }
      void wasExpired
      return { ...prev, clinics: nextClinics, invoices: [invoice, ...prev.invoices] }
    })
    showToast(`${clinicName || 'Clinic'} renewed for ${days} days — invoice logged (Paid)`)
  }, [showToast])

  // ---------- finance actions ----------
  const recordPayment = useCallback((invoiceId, paymentMode) => {
    let name = ''
    setData((prev) => ({
      ...prev,
      invoices: prev.invoices.map((i) => {
        if (i.id !== invoiceId) return i
        name = i.clinicName
        return { ...i, status: 'Paid', paymentMode: paymentMode || i.paymentMode, date: daysFromNow(0) }
      }),
    }))
    showToast(`Payment recorded for ${name} — marked Paid via ${paymentMode}`)
  }, [showToast])

  const resolveDpdpRequest = useCallback((id, status) => {
    setData((prev) => ({
      ...prev,
      dpdpRequests: prev.dpdpRequests.map((r) => (r.id === id ? { ...r, status } : r)),
    }))
    showToast(`Data request ${status.toLowerCase()}`)
  }, [showToast])

  const updateSettings = useCallback((patch) => {
    setData((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }))
  }, [])

  const signOut = useCallback(() => {
    setSession(null)
    showToast('Signed out of ORDINENS TECH Super Admin', 'warning')
  }, [showToast])

  const signIn = useCallback((email, password) => {
    const expectedEmail = (data.settings.adminEmail || 'superadmin@ordinens.tech').toLowerCase()
    const expectedPassword = data.settings.adminPassword || 'superadmin123'
    const cleanEmail = String(email || '').trim().toLowerCase()
    if (cleanEmail !== expectedEmail || String(password || '') !== expectedPassword) {
      showToast('Invalid Super Admin credentials. Check email / password.', 'warning')
      return { ok: false, error: 'Invalid email or password. Use the Office Super Admin demo account or check Settings.' }
    }
    setSession({
      name: data.settings.adminName, email: expectedEmail,
      verified: true, at: new Date().toISOString(),
    })
    showToast(`Signed in as ${data.settings.adminName}`)
    return { ok: true }
  }, [data.settings, showToast])

  const resetDemoData = useCallback(() => {
    superAdminApi.clearState()
    setData(seedState())
    showToast('Demo data reset to fresh Coimbatore seed')
  }, [showToast])

  const value = {
    ...data, summary, toast, showToast,
    view, navigate,
    globalQuery, setGlobalQuery,
    session, signIn, signOut,
    manageClinicId, setManageClinicId,
    renewClinicId, setRenewClinicId,
    recordInvoiceId, setRecordInvoiceId,
    addClinic, updateClinic, renewClinic, recordPayment,
    resetClinicPassword, toggleClinicAccess,
    resolveDpdpRequest, updateSettings, resetDemoData,
    exportCsv: () => superAdminApi.exportInvoicesCsv(data.invoices),
    formatDate,
  }
  return <SuperAdminContext.Provider value={value}>{children}</SuperAdminContext.Provider>
}

export const useSuperAdmin = () => {
  const ctx = useContext(SuperAdminContext)
  if (!ctx) throw new Error('useSuperAdmin must be used inside SuperAdminProvider')
  return ctx
}
