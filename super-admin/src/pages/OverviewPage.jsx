import React, { useMemo, useState } from 'react'
import {
  Building2, IndianRupee, CalendarClock, Ticket, AlertTriangle, ArrowRight,
  Plus, Download, MessageSquareText, Wallet, TrendingUp,
} from 'lucide-react'
import { useSuperAdmin } from '../context/SuperAdminContext.jsx'
import { daysRemaining, formatINR, getClinicStatus, monthLabel, planPrice, shouldShowRenew } from '../data/seedData'
import ClinicTable from '../components/ClinicTable.jsx'
import { Badge, StatCard } from '../components/ui.jsx'

function MrrChart({ invoices }) {
  const points = useMemo(() => {
    const buckets = []
    for (let m = -5; m <= 0; m++) {
      const label = monthLabel(m)
      const total = invoices
        .filter((i) => i.billingMonth === label && i.status === 'Paid')
        .reduce((s, i) => s + (Number(i.amount) || 0), 0)
      buckets.push({ label, total })
    }
    return buckets
  }, [invoices])
  const max = Math.max(...points.map((p) => p.total), 1)
  const W = 320, H = 110, PAD = 8
  const coords = points.map((p, i) => {
    const x = PAD + (i * (W - PAD * 2)) / Math.max(1, points.length - 1)
    const y = H - PAD - (p.total / max) * (H - PAD * 2 - 14) - 4
    return `${x},${y}`
  }).join(' ')
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H + 22}`} className="w-full" role="img" aria-label="MRR growth last 6 months">
        {[0.25, 0.5, 0.75].map((f) => (
          <line key={f} x1={PAD} x2={W - PAD} y1={H - PAD - f * (H - PAD * 2 - 14)} y2={H - PAD - f * (H - PAD * 2 - 14)} stroke="#e2e8f0" strokeDasharray="3 3" />
        ))}
        <polyline points={coords} fill="none" stroke="#0F766E" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        {points.map((p, i) => {
          const x = PAD + (i * (W - PAD * 2)) / Math.max(1, points.length - 1)
          const y = H - PAD - (p.total / max) * (H - PAD * 2 - 14) - 4
          return (
            <g key={p.label}>
              <circle cx={x} cy={y} r="4" fill="#fff" stroke="#0F766E" strokeWidth="2.5" />
              <text x={x} y={H + 14} textAnchor="middle" fontSize="9" fill="#64748b" fontWeight="600">{p.label.split(' ')[0]}</text>
            </g>
          )
        })}
      </svg>
      <div className="flex justify-between text-xs mt-1">
        <span className="text-slate-500">Collected per month (Paid invoices)</span>
        <span className="font-extrabold text-tealbrand">{formatINR(points[points.length - 1]?.total || 0)} this month</span>
      </div>
    </div>
  )
}

export default function OverviewPage() {
  const {
    clinics, invoices, summary, settings, globalQuery,
    navigate, setManageClinicId, setRenewClinicId, setRecordInvoiceId, exportCsv, showToast,
  } = useSuperAdmin()
  const [planFilter, setPlanFilter] = useState('All')
  const [quickExpiring, setQuickExpiring] = useState(false)
  const [statusFilter, setStatusFilter] = useState('All')

  // Overview directory lists only hospitals whose Plan Usage exceeds 85%.
  const over85 = clinics.filter((c) => shouldShowRenew(c))
  const filtered = over85.filter((c) => {
    const q = globalQuery.trim().toLowerCase()
    if (q && !`${c.name} ${c.area} ${c.city} ${planLabelSafe(c)}`.toLowerCase().includes(q)) {
      const invMatch = invoices.some((i) => i.clinicId === c.id && `${i.invoiceNo} ${i.clinicName}`.toLowerCase().includes(q))
      if (!invMatch) return false
    }
    if (planFilter !== 'All' && c.planTier !== planFilter) return false
    if (quickExpiring && getClinicStatus(c).label !== 'Expiring Soon') return false
    if (statusFilter !== 'All' && getClinicStatus(c).label !== statusFilter) return false
    return true
  })

  const alerts = [
    ...summary.expiringSoon.map((c) => ({ id: `exp-${c.id}`, text: `${c.name} (${c.area}) expires in ${daysRemaining(c.expiryDate)}d on ${c.expiryDate}` })),
    ...summary.nearCap.filter((c) => getClinicStatus(c).label !== 'Expiring Soon').map((c) => ({ id: `wa-${c.id}`, text: `${c.name} is near its WhatsApp cap (${Number(c.whatsappUsed).toLocaleString('en-IN')} msgs used)` })),
  ]

  return (
    <div className="animate-page space-y-4">
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        <StatCard icon={Building2} label="Active Clinics" value={summary.activeCount}
          sub={`${summary.paidCount} Paid • ${summary.pilotCount} Pilot`} iconCls="bg-blue-50 text-royal"
          badge={<Badge tone="teal"><TrendingUp className="w-3 h-3 mr-1" /> Live</Badge>} />
        <StatCard icon={IndianRupee} label="Monthly Revenue (MRR)" value={formatINR(summary.mrr)}
          sub={`Collected: ${formatINR(summary.collected)} • Pending: ${formatINR(summary.pendingTotal)}`} iconCls="bg-teal-50 text-tealbrand" />
        <StatCard icon={CalendarClock} label="Expiring Soon" value={summary.expiringSoon.length}
          sub="Plan ends within 7 days" iconCls="bg-amber-50 text-amberbrand"
          badge={summary.expiringSoon.length > 0 ? <Badge tone="amber">Action Required</Badge> : null} />
        <StatCard icon={Ticket} label="Daily Token Volume" value={summary.tokensToday.toLocaleString('en-IN')}
          sub="Tokens generated today, all clinics" iconCls="bg-violet-50 text-violet-600" />
      </div>

      {alerts.length > 0 && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="flex gap-2.5 min-w-0 flex-1">
            <AlertTriangle className="w-5 h-5 text-amberbrand shrink-0 mt-0.5" />
            <div className="min-w-0">
              <p className="text-sm font-extrabold text-amber-900">Quick Alerts — action required</p>
              <ul className="text-xs sm:text-sm text-amber-800 mt-0.5 space-y-0.5">
                {alerts.slice(0, 4).map((a) => <li key={a.id} className="truncate">• {a.text}</li>)}
                {alerts.length > 4 && <li>• …and {alerts.length - 4} more</li>}
              </ul>
            </div>
          </div>
          <button onClick={() => navigate('plans')} className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-amberbrand text-white text-sm font-bold hover:opacity-90 shrink-0">
            Review Plans <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-4 items-start">
        <section className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <div className="mr-auto">
              <h2 className="font-extrabold text-slate-900">Hospital Directory &amp; Plan Expiry</h2>
              <p className="text-xs text-slate-500">{filtered.length} of {summary.totalClinics} clinics · Plan Usage above 85% only</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Only clinics needing renewal attention are listed here — every other hospital is in <button onClick={() => navigate('hospitals')} className="font-bold text-royal hover:underline">Hospitals &amp; Clinics</button>.</p>
            </div>
            <button onClick={() => navigate('add-hospital')} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-royal text-white text-sm font-bold hover:bg-royal-dark">
              <Plus className="w-4 h-4" /> Add New Hospital
            </button>
          </div>
          <div className="flex flex-wrap gap-2 mb-2">
            <select value={planFilter} onChange={(e) => setPlanFilter(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold bg-white" aria-label="Plan filter">
              <option value="All">All Plans</option>
              <option value="Base">₹1,500/mo Base</option>
              <option value="Queue-Only">₹999/mo Queue-Only</option>
              <option value="Pilot">Pilot</option>
            </select>
            <button onClick={() => setQuickExpiring((v) => !v)} className={`px-3 py-2 rounded-xl border text-sm font-bold ${quickExpiring ? 'bg-amberbrand text-white border-amberbrand' : 'bg-white text-amber-700 border-amber-300 hover:bg-amber-50'}`}>
              Expiring Soon {quickExpiring ? '✓' : ''}
            </button>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold bg-white" aria-label="Status filter">
              <option value="All">All Statuses</option>
              <option>Active</option><option>Active (Pilot)</option><option>Expiring Soon</option><option>Expired</option><option>Suspended</option><option>Paused</option>
            </select>
            {(quickExpiring || planFilter !== 'All' || statusFilter !== 'All' || globalQuery) && (
              <button onClick={() => { setQuickExpiring(false); setPlanFilter('All'); setStatusFilter('All') }} className="px-3 py-2 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-100">Clear filters</button>
            )}
          </div>
          <ClinicTable clinics={filtered} showSetPlan onManage={(c) => setManageClinicId(c.id)} onRenew={(c) => setRenewClinicId(c.id)} />
        </section>

        <aside className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5 space-y-4">
          <div>
            <h3 className="font-extrabold text-slate-900 flex items-center gap-2"><Wallet className="w-4 h-4 text-tealbrand" /> Finance &amp; Cost Summary</h3>
            <div className="mt-3 space-y-2 text-sm">
              <Row label="Total Collected" value={formatINR(summary.collected)} />
              <Row label="Pending Dues" value={formatINR(summary.pendingTotal)} warn={summary.pendingTotal > 0} />
              <Row label={`WhatsApp Cost (est. ₹${Number(settings.whatsappUnitCost).toFixed(2)}/msg)`} value={formatINR(summary.whatsappCost)} />
            </div>
          </div>

          <div>
            <h4 className="text-sm font-extrabold text-slate-800 mb-1">MRR Growth (Last 6 Months)</h4>
            <MrrChart invoices={invoices} />
          </div>

          <div className="space-y-2 pt-1">
            <button onClick={() => setRecordInvoiceId('')} className="w-full inline-flex justify-center items-center gap-2 px-4 py-2.5 rounded-xl bg-tealbrand text-white text-sm font-bold hover:bg-tealbrand-dark">
              <Wallet className="w-4 h-4" /> Collect Subscription
            </button>
            <button onClick={() => { exportCsv(); showToast('GST accounts CSV downloaded') }} className="w-full inline-flex justify-center items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-bold hover:bg-slate-50">
              <Download className="w-4 h-4" /> Export GST Accounts
            </button>
            <button onClick={() => navigate('whatsapp')} className="w-full inline-flex justify-center items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-bold hover:bg-slate-50">
              <MessageSquareText className="w-4 h-4" /> WhatsApp Cost Audit
            </button>
          </div>
          <p className="text-[11px] text-slate-400">Indicative MRR from live plans: {clinics.filter((c) => ['Active', 'Expiring Soon'].includes(getClinicStatus(c).label)).reduce((s, c) => s + planPrice(c.planTier, settings), 0).toLocaleString('en-IN')} ₹/mo across paid tiers.</p>
        </aside>
      </div>
    </div>
  )
}

function planLabelSafe(c) {
  return c.planTier === 'Base' ? '₹1,500/mo Base' : c.planTier === 'Queue-Only' ? '₹999/mo Queue-Only' : 'Pilot'
}
function Row({ label, value, warn }) {
  return (
    <div className="flex justify-between gap-3">
      <span className="text-slate-500">{label}</span>
      <span className={`font-bold ${warn ? 'text-amberbrand' : 'text-slate-800'}`}>{value}</span>
    </div>
  )
}
