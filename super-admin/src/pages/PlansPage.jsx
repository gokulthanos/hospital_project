import React from 'react'
import { CalendarClock } from 'lucide-react'
import { useSuperAdmin } from '../context/SuperAdminContext.jsx'
import { PLAN_TIERS, daysRemaining, formatDate, formatINR, getClinicStatus, planPrice } from '../data/seedData'
import { Badge, RenewButton, StatusBadge } from '../components/ui.jsx'

export default function PlansPage() {
  const { clinics, summary, settings, setRenewClinicId, setManageClinicId } = useSuperAdmin()
  const sorted = [...clinics].sort((a, b) => daysRemaining(a.expiryDate) - daysRemaining(b.expiryDate))
  const tierCounts = Object.values(PLAN_TIERS).map((t) => ({
    ...t,
    count: clinics.filter((c) => c.planTier === t.key).length,
    price: planPrice(t.key, settings),
  }))

  return (
    <div className="animate-page space-y-4">
      <div className="grid sm:grid-cols-3 gap-3">
        {tierCounts.map((t) => (
          <div key={t.key} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{t.name}</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">{t.price ? `${formatINR(t.price)}/mo` : 'Free Trial'}</p>
            <p className="text-xs text-slate-500 mt-1">{t.cap.toLocaleString('en-IN')} WhatsApp msgs cap · {t.count} clinic{t.count === 1 ? '' : 's'}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <h2 className="font-extrabold text-slate-900 mr-auto flex items-center gap-2"><CalendarClock className="w-5 h-5 text-amberbrand" /> Plan Expiry Tracker</h2>
          {summary.expiringSoon.length > 0 && <Badge tone="amber">{summary.expiringSoon.length} expiring within 7 days</Badge>}
          <Badge tone="red">{clinics.filter((c) => getClinicStatus(c).label === 'Expired').length} expired</Badge>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-100">
                <th className="py-3 pr-3 font-bold">Clinic</th>
                <th className="py-3 pr-3 font-bold">Plan</th>
                <th className="py-3 pr-3 font-bold">Start Date</th>
                <th className="py-3 pr-3 font-bold">Expiry Date</th>
                <th className="py-3 pr-3 font-bold">Days Remaining</th>
                <th className="py-3 pr-3 font-bold">Status</th>
                <th className="py-3 font-bold text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((c) => {
                const days = daysRemaining(c.expiryDate)
                return (
                  <tr key={c.id} className="border-b border-slate-50 hover:bg-slate-50/70">
                    <td className="py-3 pr-3"><span className="font-bold text-slate-900">{c.name}</span><span className="block text-[11px] text-slate-500">{c.area}</span></td>
                    <td className="py-3 pr-3 whitespace-nowrap">{PLAN_TIERS[c.planTier]?.label}</td>
                    <td className="py-3 pr-3 whitespace-nowrap text-slate-600">{formatDate(c.startDate)}</td>
                    <td className="py-3 pr-3 whitespace-nowrap font-semibold">{formatDate(c.expiryDate)}</td>
                    <td className="py-3 pr-3 whitespace-nowrap">
                      <span className={`font-extrabold ${days < 0 ? 'text-red-600' : days <= 7 ? 'text-amberbrand' : 'text-tealbrand'}`}>
                        {days < 0 ? `${Math.abs(days)}d overdue` : `${days} days`}
                      </span>
                      <span className="block w-24 h-1.5 mt-1 rounded-full bg-slate-100 overflow-hidden">
                        <span className={`block h-full ${days < 0 ? 'bg-red-600' : days <= 7 ? 'bg-amberbrand' : 'bg-tealbrand'}`} style={{ width: `${Math.max(4, Math.min(100, (days / 90) * 100))}%` }} />
                      </span>
                    </td>
                    <td className="py-3 pr-3"><StatusBadge clinic={c} /></td>
                    <td className="py-3 whitespace-nowrap text-right">
                      <div className="inline-flex gap-1.5">
                        <RenewButton clinic={c} onRenew={() => setRenewClinicId(c.id)} />
                        <button onClick={() => setManageClinicId(c.id)} className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold">Manage</button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
