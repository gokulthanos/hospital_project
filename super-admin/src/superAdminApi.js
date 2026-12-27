// Clean API abstraction for the Super Admin app.
//
// Today every method works against a localStorage-backed store so the
// demo is fully self-contained. The signatures already mirror what the
// Supabase PostgreSQL + Realtime backend will expose, so swapping the
// implementation later only touches this file:
//
//   const supabase = createClient(VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY)
//   supabase.from('clinics').select('*')                       -> fetchClinics()
//   supabase.from('invoices').insert(row)                      -> createInvoice()
//   supabase.channel('clinics').on('postgres_changes', ...)    -> subscribeClinics()
//
// Until VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are set (see
// .env.example), all calls resolve from localStorage.

const STORAGE_KEY = 'ordinens-super-admin-v1'
const SESSION_KEY = 'ordinens-super-admin-session-v1'

const SUPABASE_CONFIGURED = Boolean(
  typeof import.meta !== 'undefined' &&
  import.meta.env &&
  import.meta.env.VITE_SUPABASE_URL &&
  import.meta.env.VITE_SUPABASE_ANON_KEY
)

function readJSON(key) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}
function writeJSON(key, value) {
  try {
    if (value == null) localStorage.removeItem(key)
    else localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // storage full / private mode — app keeps working in-memory
  }
}

export const superAdminApi = {
  isSupabaseConfigured: SUPABASE_CONFIGURED,
  getStorageKey: () => STORAGE_KEY,

  loadState: () => readJSON(STORAGE_KEY),
  saveState: (state) => writeJSON(STORAGE_KEY, state),
  clearState: () => writeJSON(STORAGE_KEY, null),

  loadSession: () => readJSON(SESSION_KEY),
  saveSession: (session) => writeJSON(SESSION_KEY, session),

  // Placeholder remote reads — resolve locally today, from Supabase later.
  async fetchClinics() { return this.loadState()?.clinics || [] },
  async fetchInvoices() { return this.loadState()?.invoices || [] },
  async createInvoice() { return null },
  subscribeClinics(onChange) {
    const handler = (e) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try { onChange(JSON.parse(e.newValue)) } catch { /* ignore */ }
      }
    }
    window.addEventListener('storage', handler)
    return () => window.removeEventListener('storage', handler)
  },

  // Working GST accounts CSV download.
  exportInvoicesCsv(invoices = []) {
    const header = ['Invoice No', 'Clinic', 'Billing Month', 'Plan', 'Amount (INR)', 'Payment Mode', 'Date', 'Status']
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
    const lines = invoices.map((i) => [
      i.invoiceNo, i.clinicName, i.billingMonth, i.plan, i.amount, i.paymentMode, i.date, i.status,
    ].map(esc).join(','))
    const csv = [header.map(esc).join(','), ...lines].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `ordinens-gst-accounts-${new Date().toISOString().slice(0, 10)}.csv`
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
  },
}
