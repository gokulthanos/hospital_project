// Seed data & shared helpers for the ORDINENS TECH Super Admin app.
// Dates are generated relative to "today" so expiry states (active /
// expiring within 7 days / expired) always demo correctly whenever the
// app is first opened. State is then persisted to localStorage.

export const PLAN_TIERS = {
  Base: { key: 'Base', name: 'Base Plan', label: '₹1,500/mo Base', price: 1500, cap: 3000 },
  'Queue-Only': { key: 'Queue-Only', name: 'Queue-Only Plan', label: '₹999/mo Queue-Only', price: 999, cap: 2000 },
  Pilot: { key: 'Pilot', name: 'Pilot (Free Trial)', label: 'Pilot', price: 0, cap: 500 },
}

export const DEFAULT_SETTINGS = {
  basePrice: 1500,
  queuePrice: 999,
  whatsappUnitCost: 0.13,
  overageRate: 0.15,
  waCapBase: 3000,
  waCapQueue: 2000,
  waCapPilot: 500,
  maintenanceBanner: false,
  maintenanceMessage: 'Scheduled maintenance tonight 11:00 PM – 11:30 PM. Queue services may pause briefly.',
  adminName: 'Super Admin',
  adminEmail: 'superadmin@ordinens.tech',
  adminPassword: 'superadmin123',
  adminRole: 'Office Super Admin · Coimbatore HQ',
}

export function planPrice(tier, settings = DEFAULT_SETTINGS) {
  if (tier === 'Base') return Number(settings.basePrice) || 1500
  if (tier === 'Queue-Only') return Number(settings.queuePrice) || 999
  return 0
}
export function planCap(tier, clinic) {
  if (clinic?.whatsappCap) return clinic.whatsappCap
  return PLAN_TIERS[tier]?.cap ?? 3000
}
// Configurable fixed WhatsApp allocation per tier (Settings-driven).
export function planWaCap(tier, settings = DEFAULT_SETTINGS) {
  if (tier === 'Base') return Number(settings.waCapBase) || PLAN_TIERS.Base.cap
  if (tier === 'Queue-Only') return Number(settings.waCapQueue) || PLAN_TIERS['Queue-Only'].cap
  if (tier === 'Pilot') return Number(settings.waCapPilot) || PLAN_TIERS.Pilot.cap
  return PLAN_TIERS[tier]?.cap ?? 3000
}
export function planLabel(tier) {
  return PLAN_TIERS[tier]?.label || tier
}

// Renew eligibility is based on PLAN USAGE (not WhatsApp usage):
// enabled/shown only when Plan Usage strictly exceeds 85%.
export const RENEW_THRESHOLD = 85
export function whatsappUsagePct(clinic) {
  const cap = planCap(clinic?.planTier, clinic)
  if (!cap) return 0
  return Math.round(((Number(clinic.whatsappUsed) || 0) / cap) * 100)
}

// ---- Subscription duration / plan usage (from actual start & expiry dates) ----
export function planDurationDays(clinic) {
  if (!clinic?.startDate || !clinic?.expiryDate) return Math.max(1, daysRemaining(clinic?.expiryDate) || 30)
  const start = new Date(`${clinic.startDate}T00:00:00`)
  const expiry = new Date(`${clinic.expiryDate}T00:00:00`)
  const diff = Math.round((expiry - start) / 86400000)
  return Math.max(1, diff)
}
export function subscriptionDays(clinic) {
  const total = planDurationDays(clinic)
  const remaining = daysRemaining(clinic?.expiryDate)
  const completed = Math.min(total, Math.max(0, total - remaining))
  return { total, completed, remaining }
}
export function planUsagePct(clinic) {
  const { total, completed } = subscriptionDays(clinic)
  return total ? (completed / total) * 100 : 0
}
export function shouldShowRenew(clinic) {
  return planUsagePct(clinic) > RENEW_THRESHOLD
}
export function whatsappExactPct(clinic) {
  const cap = planCap(clinic?.planTier, clinic)
  if (!cap) return 0
  return ((Number(clinic.whatsappUsed) || 0) / cap) * 100
}
export function subscriptionStatus(clinic) {
  const remaining = daysRemaining(clinic?.expiryDate)
  if (remaining < 0) return { label: 'Expired', tone: 'red' }
  if (clinic?.planTier === 'Pilot') return { label: 'Trial', tone: 'royal' }
  if (remaining <= 7) return { label: 'Expiring Soon', tone: 'amber' }
  return { label: 'Active', tone: 'teal' }
}
export function usageWarning(pct) {
  if (pct >= 85) return { label: 'Critical', tone: 'red' }
  if (pct >= 75) return { label: 'High', tone: 'amber' }
  return { label: 'Normal', tone: 'teal' }
}
export function planTypeKey(clinic) {
  if (clinic?.planTier === 'Pilot') return 'Trial'
  const total = planDurationDays(clinic)
  if (total <= 31) return 'Monthly'
  if (total <= 100) return 'Quarterly'
  if (total <= 200) return 'Half-Yearly'
  return 'Annual'
}

export const HOSPITAL_LOGIN_URL = 'http://localhost:5174/'
export const DEPARTMENTS = ['Doctor Queue', 'Pharmacy', 'Lab & Diagnostics', 'Hall TV Display']

export function nextClinicCode(clinics = []) {
  let max = 0
  ;(clinics || []).forEach((c) => {
    const m = String(c.clinicCode || '').match(/(\d+)\s*$/)
    if (m) max = Math.max(max, Number(m[1]) || 0)
  })
  return `CLN-CBE-${String(max + 1).padStart(3, '0')}`
}

export function generateStrongPassword(length = 12) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789@#$%&'
  let out = ''
  const arr = new Uint32Array(length)
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) crypto.getRandomValues(arr)
  else for (let i = 0; i < length; i++) arr[i] = Math.floor(Math.random() * 1e9)
  for (let i = 0; i < length; i++) out += chars[arr[i] % chars.length]
  // Guarantee one of each class
  const pick = (s) => s[Math.floor(Math.random() * s.length)]
  return pick('ABCDEFGHJKLMNPQRSTUVWXYZ') + pick('abcdefghijkmnpqrstuvwxyz') + pick('23456789') + pick('@#$%&') + out.slice(4)
}

export function credentialsMessage(clinic) {
  return [
    `*ORDINENS TECH — Hospital Admin Login*`,
    `Hospital: ${clinic.name}${clinic.clinicCode ? ` (${clinic.clinicCode})` : ''}`,
    `Login URL: ${HOSPITAL_LOGIN_URL}`,
    `Username / Email: ${clinic.adminEmail || '—'}`,
    `Password: ${clinic.adminPassword || '—'}`,
    clinic.requirePasswordChange ? '_Please change your password on first login._' : '',
  ].filter(Boolean).join('\n')
}

export function isoDate(d) {
  const date = d instanceof Date ? d : new Date(d)
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}
export function daysFromNow(n) {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() + n)
  return isoDate(d)
}
export function addDays(dateStr, n) {
  const d = new Date(`${dateStr}T00:00:00`)
  d.setDate(d.getDate() + n)
  return isoDate(d)
}
export function daysRemaining(expiryDate) {
  const today = new Date(); today.setHours(0, 0, 0, 0)
  const exp = new Date(`${expiryDate}T00:00:00`)
  if (Number.isNaN(exp.getTime())) return 0
  return Math.round((exp - today) / 86400000)
}
export function formatDate(dateStr) {
  if (!dateStr) return '—'
  const d = new Date(`${dateStr}T00:00:00`)
  if (Number.isNaN(d.getTime())) return dateStr
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}
export function monthLabel(offset = 0) {
  const d = new Date()
  d.setDate(1)
  d.setMonth(d.getMonth() + offset)
  return d.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })
}
export function monthKey(offset = 0) {
  const d = new Date()
  d.setDate(1)
  d.setMonth(d.getMonth() + offset)
  return isoDate(d)
}
export function formatINR(n) {
  const v = Number(n) || 0
  return `₹${Math.round(v).toLocaleString('en-IN')}`
}
export function formatINRExact(n) {
  const v = Number(n) || 0
  return `₹${v.toLocaleString('en-IN', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 })}`
}

// Derived display status — account toggle wins, then expiry maths.
export function getClinicStatus(clinic) {
  if (!clinic) return { label: '—', tone: 'slate' }
  if (clinic.accountStatus === 'Suspended') return { label: 'Suspended', tone: 'red' }
  if (clinic.accountStatus === 'Paused') return { label: 'Paused', tone: 'slate' }
  const days = daysRemaining(clinic.expiryDate)
  if (days < 0) return { label: 'Expired', tone: 'red' }
  if (days <= 7) return { label: 'Expiring Soon', tone: 'amber' }
  if (clinic.planTier === 'Pilot') return { label: 'Active (Pilot)', tone: 'teal' }
  return { label: 'Active', tone: 'teal' }
}

const clinic = (c) => ({
  lat: 11.0168, lng: 76.9558,
  pushBackCap: 2, avgConsultMins: 8,
  accountStatus: 'Active',
  whatsappUsed: 0,
  tokensToday: 0,
  dpdpSigned: true,
  dpdpDate: daysFromNow(-120),
  adminPassword: 'clinic123',
  adminName: '',
  requirePasswordChange: false,
  clinicCode: '',
  address: '', pincode: '', contactEmail: '', labPhone: '',
  departments: [...DEPARTMENTS],
  initialStatus: 'Active',
  sessionHours: '09:00 AM – 08:00 PM',
  ...c,
  whatsappCap: c.whatsappCap ?? PLAN_TIERS[c.planTier].cap,
})

export const INITIAL_CLINICS = [
  clinic({
    id: 'cl-cauvery', name: 'Cauvery Clinic', area: 'Saravanampatti', city: 'Coimbatore',
    lat: 11.0772, lng: 77.0046, contactPerson: 'Dr. Meena Rajan', phone: '+91 98422 11101',
    adminEmail: 'admin@cauveryclinic.in', planTier: 'Base',
    startDate: daysFromNow(-318), expiryDate: daysFromNow(42),
    whatsappUsed: 2520, tokensToday: 86, dpdpSigned: true,
  }),
  clinic({
    id: 'cl-lakshmi', name: 'Lakshmi Family Clinic', area: 'RS Puram', city: 'Coimbatore',
    lat: 11.0105, lng: 76.9472, contactPerson: 'Dr. Arvind Kumar', phone: '+91 98422 11102',
    adminEmail: 'admin@lakshmifamily.in', planTier: 'Base',
    startDate: daysFromNow(-356), expiryDate: daysFromNow(4),
    whatsappUsed: 1980, tokensToday: 54, dpdpSigned: true,
  }),
  clinic({
    id: 'cl-kovai-care', name: 'Kovai Care Hospital', area: 'Gandhipuram', city: 'Coimbatore',
    lat: 11.0188, lng: 76.9709, contactPerson: 'Dr. Priya Nair', phone: '+91 98422 11103',
    adminEmail: 'admin@kovaicare.in', planTier: 'Base',
    startDate: daysFromNow(-292), expiryDate: daysFromNow(68),
    whatsappUsed: 1450, tokensToday: 112, dpdpSigned: true,
  }),
  clinic({
    id: 'cl-sriram', name: 'Sri Ram Medical Center', area: 'Peelamedu', city: 'Coimbatore',
    lat: 11.0116, lng: 77.0033, contactPerson: 'Dr. Ramesh Babu', phone: '+91 98422 11104',
    adminEmail: 'admin@srirammedical.in', planTier: 'Queue-Only',
    startDate: daysFromNow(-334), expiryDate: daysFromNow(6),
    whatsappUsed: 1760, tokensToday: 47, dpdpSigned: true,
  }),
  clinic({
    id: 'cl-psg-pilot', name: 'PSG Pilot Clinic', area: 'Avinashi Road', city: 'Coimbatore',
    lat: 11.0235, lng: 76.9863, contactPerson: 'Dr. Divya Shankar', phone: '+91 98422 11105',
    adminEmail: 'pilot@psgclinics.edu', planTier: 'Pilot',
    startDate: daysFromNow(-12), expiryDate: daysFromNow(18),
    whatsappUsed: 310, tokensToday: 39, dpdpSigned: false, dpdpDate: '',
  }),
  clinic({
    id: 'cl-city-children', name: 'City Children Clinic', area: 'Singanallur', city: 'Coimbatore',
    lat: 10.9907, lng: 77.0231, contactPerson: 'Dr. Kavitha M', phone: '+91 98422 11106',
    adminEmail: 'admin@citychildren.in', planTier: 'Queue-Only',
    startDate: daysFromNow(-393), expiryDate: daysFromNow(-3),
    whatsappUsed: 1180, tokensToday: 0, dpdpSigned: true,
  }),
  clinic({
    id: 'cl-ananya', name: 'Ananya Healthcare', area: 'Saravanampatti', city: 'Coimbatore',
    lat: 11.0795, lng: 77.0012, contactPerson: 'Dr. Ananya Suresh', phone: '+91 98422 11107',
    adminEmail: 'admin@ananyahealthcare.in', planTier: 'Base',
    startDate: daysFromNow(-328), expiryDate: daysFromNow(2),
    whatsappUsed: 2760, tokensToday: 63, dpdpSigned: true,
  }),
  clinic({
    id: 'cl-shifa', name: 'Shifa Clinic', area: 'Ukkadam', city: 'Coimbatore',
    lat: 10.9932, lng: 76.9583, contactPerson: 'Dr. Farhan Ali', phone: '+91 98422 11108',
    adminEmail: 'admin@shifaclinic.in', planTier: 'Queue-Only',
    startDate: daysFromNow(-150), expiryDate: daysFromNow(210),
    whatsappUsed: 640, tokensToday: 28, dpdpSigned: true,
  }),
  clinic({
    id: 'cl-lotus', name: 'Lotus Dental Care', area: 'Vadavalli', city: 'Coimbatore',
    lat: 11.0241, lng: 76.9312, contactPerson: 'Dr. Sunitha R', phone: '+91 98422 11109',
    adminEmail: 'admin@lotusdental.in', planTier: 'Base',
    startDate: daysFromNow(-90), expiryDate: daysFromNow(270),
    whatsappUsed: 920, tokensToday: 21, dpdpSigned: false, dpdpDate: '',
  }),
  clinic({
    id: 'cl-aravind', name: 'Aravind Eye Clinic', area: 'Avinashi Road', city: 'Coimbatore',
    lat: 11.026, lng: 76.982, contactPerson: 'Dr. Karthik V', phone: '+91 98422 11110',
    adminEmail: 'admin@aravindeye.in', planTier: 'Base',
    startDate: daysFromNow(-400), expiryDate: daysFromNow(95),
    whatsappUsed: 2105, tokensToday: 0, dpdpSigned: true, accountStatus: 'Suspended',
  }),
]

INITIAL_CLINICS.forEach((c, i) => {
  if (!c.clinicCode) c.clinicCode = `CLN-CBE-${String(i + 1).padStart(3, '0')}`
  if (!c.adminName) c.adminName = c.contactPerson || 'Hospital Admin'
  if (!c.initialStatus) c.initialStatus = c.planTier === 'Pilot' ? 'Pilot' : 'Active'
})

let invoiceSeq = 1000
function inv(clinicRow, monthOffset, mode, status, dateOffset) {
  invoiceSeq += 1
  const price = planPrice(clinicRow.planTier)
  return {
    id: `inv-${clinicRow.id}-m${monthOffset}`,
    invoiceNo: `GST/2026-27/${String(invoiceSeq).padStart(4, '0')}`,
    clinicId: clinicRow.id,
    clinicName: clinicRow.name,
    billingMonth: monthLabel(monthOffset),
    monthKey: monthKey(monthOffset),
    plan: planLabel(clinicRow.planTier),
    planTier: clinicRow.planTier,
    amount: price,
    paymentMode: mode,
    date: daysFromNow(dateOffset),
    status,
  }
}

export function buildSeedInvoices(clinics = INITIAL_CLINICS) {
  const rows = []
  clinics.forEach((c) => {
    if (c.planTier === 'Pilot') {
      rows.push(inv(c, 0, '—', 'Paid', -2))
      rows[rows.length - 1].amount = 0
      return
    }
    // Prior 5 months of paid history (feeds the MRR growth chart)
    for (let m = -5; m <= -1; m++) {
      if (c.id === 'cl-lotus' && m < -2) continue
      if (c.id === 'cl-shifa' && m < -4) continue
      rows.push(inv(c, m, ['UPI', 'Bank Transfer', 'UPI', 'Cash'][Math.abs(m) % 4], 'Paid', m * 30 + 5))
    }
    // Current month
    if (c.id === 'cl-cauvery') rows.push(inv(c, 0, 'UPI', 'Paid', -6))
    else if (c.id === 'cl-kovai-care') rows.push(inv(c, 0, 'Bank Transfer', 'Paid', -4))
    else if (c.id === 'cl-lakshmi') rows.push(inv(c, 0, 'UPI', 'Pending', 0))
    else if (c.id === 'cl-lotus') rows.push(inv(c, 0, 'Cash', 'Paid', -9))
    else if (c.id === 'cl-shifa') rows.push(inv(c, 0, 'UPI', 'Pending', 0))
    else if (c.id === 'cl-aravind') rows.push(inv(c, 0, 'Bank Transfer', 'Overdue', -18))
    else if (c.id === 'cl-sriram') rows.push(inv(c, 0, 'UPI', 'Pending', 0))
    else if (c.id === 'cl-ananya') rows.push(inv(c, 0, 'UPI', 'Overdue', -12))
    else if (c.id === 'cl-city-children') rows.push(inv(c, 0, 'Cash', 'Overdue', -35))
  })
  return rows.sort((a, b) => String(b.date).localeCompare(String(a.date)))
}

export const INITIAL_DPDP_REQUESTS = [
  { id: 'dpdp-1', patientName: 'Ravi Chandran', phone: '+91 98422 22001', clinicName: 'Cauvery Clinic', type: 'Delete My Data', requestedOn: daysFromNow(-2), status: 'Pending', sla: '72 hrs' },
  { id: 'dpdp-2', patientName: 'Meera Joseph', phone: '+91 98422 22002', clinicName: 'Lakshmi Family Clinic', type: 'Delete My Data', requestedOn: daysFromNow(-5), status: 'Pending', sla: '72 hrs' },
  { id: 'dpdp-3', patientName: 'Suresh Pillai', phone: '+91 98422 22003', clinicName: 'Kovai Care Hospital', type: 'Export My Data', requestedOn: daysFromNow(-9), status: 'Completed', sla: '72 hrs' },
  { id: 'dpdp-4', patientName: 'Anitha Raj', phone: '+91 98422 22004', clinicName: 'Ananya Healthcare', type: 'Delete My Data', requestedOn: daysFromNow(-14), status: 'Completed', sla: '72 hrs' },
]

export function seedState() {
  return {
    clinics: INITIAL_CLINICS.map((c) => ({ ...c })),
    invoices: buildSeedInvoices(),
    dpdpRequests: INITIAL_DPDP_REQUESTS.map((r) => ({ ...r })),
    settings: { ...DEFAULT_SETTINGS },
  }
}
