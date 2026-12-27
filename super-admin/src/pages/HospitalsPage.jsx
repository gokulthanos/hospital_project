import React, { useMemo, useState } from 'react'
import { Building2, Plus, Search, RefreshCw, Eye, X } from 'lucide-react'
import { useSuperAdmin } from '../context/SuperAdminContext.jsx'
import {
  formatDate, planCap, planLabel, planTypeKey, planUsagePct, shouldShowRenew,
  subscriptionDays, subscriptionStatus, usageWarning, whatsappExactPct,
} from '../data/seedData'
import { Badge, Modal } from '../components/ui.jsx'

const selectCls = 'rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 focus:outline-none focus:border-tealbrand'

function inBucket(pct, bucket) {
  if (bucket === 'all') return true
  if (bucket === 'below50') return pct < 50
  if (bucket === '50-74') return pct >= 50 && pct < 75
  if (bucket === '75-84') return pct >= 75 && pct < 85
  if (bucket === '85-100') return pct >= 85
  return true
}

function UsageBar({ pct, decimals = 0 }) {
  const warn = usageWarning(pct)
  const color = warn.tone === 'red' ? 'bg-red-600' : warn.tone === 'amber' ? 'bg-amberbrand' : 'bg-tealbrand'
  return (
    <div className="min-w-[118px]">
      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
        <div className={`h-full rounded-full transition-all ${color}`} style={{ width: `${Math.max(0, Math.min(100, pct))}%` }} />
      </div>
      <div className="mt-1 flex items-center gap-1.5 text-[11px]">
        <span className="font-extrabold text-slate-700">{pct.toFixed(decimals)}%</span>
        <span className={`font-bold ${warn.tone === 'red' ? 'text-red-600' : warn.tone === 'amber' ? 'text-amberbrand' : 'text-tealbrand'}`}>{warn.label}</span>
      </div>
    </div>
  )
}

function RenewAction({ clinic, onRenew }) {
  const enabled = shouldShowRenew(clinic)
  return (
    <button
      type="button"
      disabled={!enabled}
      onClick={() => enabled && onRenew(clinic)}
      title={enabled ? `Renew ${clinic.name} — Plan Usage exceeds 85%` : 'Renew unlocks when Plan Usage exceeds 85%'}
      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold ${enabled ? 'bg-royal text-white hover:bg-royal-dark' : 'bg-slate-200 text-slate-400 cursor-not-allowed opacity-80'}`}
    >
      <RefreshCw className="w-3.5 h-3.5" /> Renew
    </button>
  )
}

function DetailRow({ label, value, mono }) {
  return (
    <div className="min-w-0">
      <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{label}</dt>
      <dd className={`text-sm font-bold text-slate-800 break-words ${mono ? 'font-mono text-[13px]' : ''}`}>{value ?? '—'}</dd>
    </div>
  )
}

function ClinicDetailsModal({ clinic, onClose, onRenew, onManage }) {
  if (!clinic) return null
  const { total, completed, remaining } = subscriptionDays(clinic)
  const planPct = planUsagePct(clinic)
  const waCap = planCap(clinic.planTier, clinic)
  const waUsed = Number(clinic.whatsappUsed) || 0
  const waPct = whatsappExactPct(clinic)
  const waRemaining = Math.max(0, waCap - waUsed)
  const sub = subscriptionStatus(clinic)
  const eligible = shouldShowRenew(clinic)
  const warning = usageWarning(planPct)

  return (
    <Modal open title={clinic.name} subtitle={`${clinic.clinicCode ? `${clinic.clinicCode} · ` : ''}${clinic.area}, ${clinic.city}`} onClose={onClose} wide>
      <div className="space-y-5">
        <section>
          <h3 className="text-sm font-extrabold text-slate-900 border-b border-slate-100 pb-2 mb-3">Hospital Information</h3>
          <dl className="grid sm:grid-cols-2 gap-x-4 gap-y-3">
            <DetailRow label="Hospital / Clinic Name" value={clinic.name} />
            <DetailRow label="Area / Location" value={`${clinic.area}, ${clinic.city}${clinic.pincode ? ` — ${clinic.pincode}` : ''}`} />
            <DetailRow label="Address" value={clinic.address || `${clinic.area}, ${clinic.city}`} />
            <DetailRow label="Contact Person" value={clinic.contactPerson} />
            <DetailRow label="Phone" value={clinic.phone} mono />
            <DetailRow label="Contact Email" value={clinic.contactEmail || clinic.adminEmail} mono />
            <DetailRow label="Lab Helpdesk" value={clinic.labPhone} mono />
            <DetailRow label="Registration / Clinic Code" value={clinic.clinicCode || '—'} mono />
            <DetailRow label="Session Hours" value={clinic.sessionHours} />
            <DetailRow label="Departments" value={(clinic.departments || []).join(', ') || '—'} />
            <DetailRow label="Access Status" value={clinic.accountStatus === 'Suspended' ? 'Suspended' : clinic.accountStatus === 'Paused' ? 'Paused' : 'Active'} />
            <DetailRow label="Hospital Admin Login" value={clinic.adminEmail} mono />
          </dl>
        </section>

        <section>
          <h3 className="text-sm font-extrabold text-slate-900 border-b border-slate-100 pb-2 mb-3">Subscription Information</h3>
          <dl className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-3">
            <DetailRow label="Current Plan" value={`${planLabel(clinic.planTier)} (${planTypeKey(clinic)})`} />
            <DetailRow label="Plan Start Date" value={formatDate(clinic.startDate)} />
            <DetailRow label="Plan Expiry Date" value={formatDate(clinic.expiryDate)} />
            <DetailRow label="Total Plan Duration" value={`${total} days`} />
            <DetailRow label="Days Completed" value={`${completed} days`} />
            <DetailRow label="Days Remaining" value={remaining < 0 ? `${Math.abs(remaining)}d overdue` : `${remaining} days`} />
            <DetailRow label="Plan Usage" value={`${planPct.toFixed(1)}%`} />
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Subscription Status</dt>
              <dd className="mt-1"><Badge tone={sub.tone}>{sub.label}</Badge></dd>
            </div>
          </dl>
          <div className="mt-3 max-w-sm"><UsageBar pct={planPct} decimals={1} /></div>
        </section>

        <section>
          <h3 className="text-sm font-extrabold text-slate-900 border-b border-slate-100 pb-2 mb-3">WhatsApp Usage Information</h3>
          <dl className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-3">
            <DetailRow label="Allocated Messages" value={`${waCap.toLocaleString('en-IN')} msgs`} />
            <DetailRow label="Messages Used" value={`${waUsed.toLocaleString('en-IN')} msgs`} />
            <DetailRow label="Remaining Messages" value={`${waRemaining.toLocaleString('en-IN')} msgs`} />
            <DetailRow label="WhatsApp Usage" value={`${waPct.toFixed(1)}%`} />
            <DetailRow label="Proposed WhatsApp Allocation" value={`${waCap.toLocaleString('en-IN')} msgs (fixed plan allocation)`} />
          </dl>
          <div className="mt-3 max-w-sm"><UsageBar pct={waPct} decimals={1} /></div>
        </section>

        <section className={`rounded-2xl border p-4 ${eligible ? 'border-red-200 bg-red-50/70' : 'border-slate-200 bg-slate-50'}`}>
          <h3 className="text-sm font-extrabold text-slate-900 mb-2">Renewal Information</h3>
          <dl className="grid sm:grid-cols-2 gap-x-4 gap-y-2 text-sm">
            <div className="flex justify-between gap-3"><dt className="text-slate-500">Renewal Eligibility</dt><dd className={`font-extrabold ${eligible ? 'text-red-600' : 'text-tealbrand'}`}>{eligible ? 'Eligible — Plan Usage exceeds 85%' : 'Not eligible yet (Plan Usage ≤85%)'}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-slate-500">Current Usage Warning</dt><dd className={`font-extrabold ${warning.tone === 'red' ? 'text-red-600' : warning.tone === 'amber' ? 'text-amberbrand' : 'text-tealbrand'}`}>{warning.label} ({planPct.toFixed(1)}% Plan Usage)</dd></div>
          </dl>
          <div className="mt-3 flex flex-wrap gap-2 justify-end">
            <button onClick={() => onManage(clinic)} className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-bold hover:bg-slate-50">Edit / Manage Clinic</button>
            <RenewAction clinic={clinic} onRenew={onRenew} />
          </div>
        </section>
      </div>
    </Modal>
  )
}

export default function HospitalsPage() {
  const { clinics, globalQuery, setGlobalQuery, setManageClinicId, setRenewClinicId, navigate } = useSuperAdmin()
  const [nameQ, setNameQ] = useState('')
  const [areaQ, setAreaQ] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [planTypeFilter, setPlanTypeFilter] = useState('all')
  const [expiryFilter, setExpiryFilter] = useState('all')
  const [planUsageFilter, setPlanUsageFilter] = useState('all')
  const [waUsageFilter, setWaUsageFilter] = useState('all')
  const [detailId, setDetailId] = useState(null)

  const clearFilters = () => {
    setNameQ(''); setAreaQ(''); setGlobalQuery('')
    setStatusFilter('all'); setPlanTypeFilter('all'); setExpiryFilter('all')
    setPlanUsageFilter('all'); setWaUsageFilter('all')
  }
  const hasFilters = nameQ || areaQ || globalQuery || statusFilter !== 'all' || planTypeFilter !== 'all' || expiryFilter !== 'all' || planUsageFilter !== 'all' || waUsageFilter !== 'all'

  const filtered = useMemo(() => {
    const nameNeedle = (nameQ || globalQuery || '').trim().toLowerCase()
    const areaNeedle = areaQ.trim().toLowerCase()
    return clinics.filter((c) => {
      if (nameNeedle && !`${c.name} ${c.clinicCode || ''} ${c.contactPerson || ''} ${c.adminEmail || ''}`.toLowerCase().includes(nameNeedle)) return false
      if (areaNeedle && !`${c.area} ${c.city} ${c.address || ''}`.toLowerCase().includes(areaNeedle)) return false
      if (statusFilter !== 'all' && subscriptionStatus(c).label !== statusFilter) return false
      if (planTypeFilter !== 'all' && planTypeKey(c) !== planTypeFilter) return false
      const remaining = subscriptionDays(c).remaining
      if (expiryFilter === '7' && !(remaining >= 0 && remaining <= 7)) return false
      if (expiryFilter === '15' && !(remaining >= 0 && remaining <= 15)) return false
      if (expiryFilter === '30' && !(remaining >= 0 && remaining <= 30)) return false
      if (expiryFilter === 'expired' && !(remaining < 0)) return false
      if (!inBucket(planUsagePct(c), planUsageFilter)) return false
      if (!inBucket(whatsappExactPct(c), waUsageFilter)) return false
      return true
    })
  }, [clinics, nameQ, areaQ, globalQuery, statusFilter, planTypeFilter, expiryFilter, planUsageFilter, waUsageFilter])

  const detailClinic = clinics.find((c) => c.id === detailId) || null
  const openRenew = (c) => { setDetailId(null); setRenewClinicId(c.id) }

  return (
    <div className="animate-page space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <h2 className="font-extrabold text-slate-900 mr-auto flex items-center gap-2">
            <Building2 className="w-5 h-5 text-royal" /> All Hospitals &amp; Clinics
            <span className="text-xs font-bold text-slate-500">({filtered.length} of {clinics.length})</span>
          </h2>
          <button onClick={() => navigate('add-hospital')} className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-royal text-white text-sm font-extrabold hover:bg-royal-dark shadow-md shadow-blue-200">
            <Plus className="w-4 h-4" /> Add New Hospital
          </button>
        </div>

        {/* Filter toolbar */}
        <div className="flex flex-wrap gap-2 mb-3 items-center">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input value={nameQ} onChange={(e) => setNameQ(e.target.value)} placeholder="Search by hospital / clinic name…" className="rounded-xl border border-slate-300 bg-slate-50 pl-9 pr-3 py-2 text-sm w-56 focus:outline-none focus:border-tealbrand focus:bg-white" />
          </div>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input value={areaQ} onChange={(e) => setAreaQ(e.target.value)} placeholder="Search by area / location…" className="rounded-xl border border-slate-300 bg-slate-50 pl-9 pr-3 py-2 text-sm w-48 focus:outline-none focus:border-tealbrand focus:bg-white" />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={selectCls} aria-label="Subscription status filter">
            <option value="all">Subscription: All</option>
            <option>Active</option><option>Expiring Soon</option><option>Expired</option><option>Trial</option>
          </select>
          <select value={planTypeFilter} onChange={(e) => setPlanTypeFilter(e.target.value)} className={selectCls} aria-label="Plan type filter">
            <option value="all">Plan: All Plans</option>
            <option value="Trial">Trial Plan</option>
            <option value="Monthly">Monthly Plan</option>
            <option value="Quarterly">Quarterly Plan</option>
            <option value="Half-Yearly">Half-Yearly Plan</option>
            <option value="Annual">Annual Plan</option>
          </select>
          <select value={expiryFilter} onChange={(e) => setExpiryFilter(e.target.value)} className={selectCls} aria-label="Expiry filter">
            <option value="all">Expiry: All</option>
            <option value="7">Expiring in 7 Days</option>
            <option value="15">Expiring in 15 Days</option>
            <option value="30">Expiring in 30 Days</option>
            <option value="expired">Already Expired</option>
          </select>
          <select value={planUsageFilter} onChange={(e) => setPlanUsageFilter(e.target.value)} className={selectCls} aria-label="Plan usage filter">
            <option value="all">Plan Usage: All</option>
            <option value="below50">Below 50%</option>
            <option value="50-74">50%–74%</option>
            <option value="75-84">75%–84%</option>
            <option value="85-100">85%–100%</option>
          </select>
          <select value={waUsageFilter} onChange={(e) => setWaUsageFilter(e.target.value)} className={selectCls} aria-label="WhatsApp usage filter">
            <option value="all">WhatsApp Usage: All</option>
            <option value="below50">Below 50%</option>
            <option value="50-74">50%–74%</option>
            <option value="75-84">75%–84%</option>
            <option value="85-100">85%–100%</option>
          </select>
          {hasFilters && (
            <button onClick={clearFilters} className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-100">
              <X className="w-4 h-4" /> Clear Filters
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1180px] text-sm">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-100">
                <th className="py-3 pr-3 font-bold">Clinic / Hospital Name</th>
                <th className="py-3 pr-3 font-bold">Area / Location</th>
                <th className="py-3 pr-3 font-bold">Plan</th>
                <th className="py-3 pr-3 font-bold">Plan Duration</th>
                <th className="py-3 pr-3 font-bold">Days Completed</th>
                <th className="py-3 pr-3 font-bold">Days Remaining</th>
                <th className="py-3 pr-3 font-bold">Expiry Date</th>
                <th className="py-3 pr-3 font-bold">WhatsApp Usage</th>
                <th className="py-3 pr-3 font-bold">Plan Usage</th>
                <th className="py-3 pr-3 font-bold">Status</th>
                <th className="py-3 font-bold">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => {
                const { total, completed, remaining } = subscriptionDays(c)
                const pPct = planUsagePct(c)
                const waCap = planCap(c.planTier, c)
                const waUsed = Number(c.whatsappUsed) || 0
                const waPct = whatsappExactPct(c)
                const sub = subscriptionStatus(c)
                return (
                  <tr key={c.id} className="border-b border-slate-50 hover:bg-slate-50/70 align-top">
                    <td className="py-3 pr-3 max-w-[180px]">
                      <div className="font-bold text-slate-900">{c.name}</div>
                      <div className="text-[11px] text-slate-500 font-mono">{c.clinicCode}</div>
                    </td>
                    <td className="py-3 pr-3 whitespace-nowrap">{c.area}<span className="block text-[11px] text-slate-500">{c.city}</span></td>
                    <td className="py-3 pr-3 whitespace-nowrap">
                      <span className="font-bold text-slate-800">{planLabel(c.planTier)}</span>
                      <span className="block text-[11px] text-slate-500">{planTypeKey(c)} Plan</span>
                    </td>
                    <td className="py-3 pr-3 whitespace-nowrap font-semibold">{total} days</td>
                    <td className="py-3 pr-3 whitespace-nowrap">{completed} days</td>
                    <td className="py-3 pr-3 whitespace-nowrap">
                      <span className={`font-extrabold ${remaining < 0 ? 'text-red-600' : remaining <= 7 ? 'text-amberbrand' : 'text-tealbrand'}`}>
                        {remaining < 0 ? `${Math.abs(remaining)}d over` : `${remaining} days`}
                      </span>
                    </td>
                    <td className="py-3 pr-3 whitespace-nowrap font-medium">{formatDate(c.expiryDate)}</td>
                    <td className="py-3 pr-3">
                      <UsageBar pct={waPct} />
                      <div className="text-[11px] text-slate-500 mt-0.5 whitespace-nowrap">
                        {waUsed.toLocaleString('en-IN')} / {waCap.toLocaleString('en-IN')} · {Math.max(0, waCap - waUsed).toLocaleString('en-IN')} left
                      </div>
                    </td>
                    <td className="py-3 pr-3"><UsageBar pct={pPct} decimals={1} /></td>
                    <td className="py-3 pr-3"><Badge tone={sub.tone}>{sub.label}</Badge></td>
                    <td className="py-3 whitespace-nowrap">
                      <div className="flex gap-1.5">
                        <RenewAction clinic={c} onRenew={openRenew} />
                        <button onClick={() => setDetailId(c.id)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-bold hover:bg-slate-50">
                          <Eye className="w-3.5 h-3.5" /> View Details
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
              {filtered.length === 0 && (
                <tr><td colSpan="11" className="py-10 text-center text-slate-500">No hospitals match the current filters. <button onClick={clearFilters} className="font-bold text-royal hover:underline">Clear filters</button></td></tr>
              )}
            </tbody>
          </table>
        </div>

              </div>

      <ClinicDetailsModal
        clinic={detailClinic}
        onClose={() => setDetailId(null)}
        onRenew={openRenew}
        onManage={(c) => { setDetailId(null); setManageClinicId(c.id) }}
      />
    </div>
  )
}
