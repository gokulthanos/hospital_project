import React from 'react'
import { Settings2, CalendarClock } from 'lucide-react'
import { PLAN_TIERS, formatDate, planCap, planLabel } from '../data/seedData'
import { EmptyState, RenewButton, StatusBadge, WhatsAppBar } from './ui.jsx'

export default function ClinicTable({ clinics, onManage, onRenew, showSetPlan = false }) {
  if (!clinics.length) return <EmptyState>No clinics match the current filters. Try clearing the search or filters.</EmptyState>
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] text-sm">
        <thead>
          <tr className="text-left text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-100">
            <th className="py-3 pr-3 font-bold">Clinic Name</th>
            <th className="py-3 pr-3 font-bold">Area</th>
            <th className="py-3 pr-3 font-bold">Plan Tier</th>
            <th className="py-3 pr-3 font-bold">Expiry Date</th>
            <th className="py-3 pr-3 font-bold">WhatsApp Usage</th>
            <th className="py-3 pr-3 font-bold">Status</th>
            <th className="py-3 font-bold text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {clinics.map((c) => (
            <tr key={c.id} className="border-b border-slate-50 hover:bg-slate-50/70">
              <td className="py-3 pr-3">
                <div className="font-bold text-slate-900">{c.name}</div>
                <div className="text-[11px] text-slate-500">{c.clinicCode && <span className="font-mono font-bold">{c.clinicCode} · </span>}{c.contactPerson} · {c.phone}</div>
              </td>
              <td className="py-3 pr-3 text-slate-600 whitespace-nowrap">{c.area}</td>
              <td className="py-3 pr-3 whitespace-nowrap">
                <span className={`inline-flex px-2.5 py-1 rounded-full text-[11px] font-bold ${c.planTier === 'Pilot' ? 'bg-violet-50 text-violet-700 border border-violet-200' : c.planTier === 'Base' ? 'bg-blue-50 text-royal border border-blue-200' : 'bg-slate-100 text-slate-700 border border-slate-200'}`}>
                  {planLabel(c.planTier)}
                </span>
                {showSetPlan && (
                  <span className="block text-[11px] text-slate-500 mt-1">
                    {PLAN_TIERS[c.planTier]?.price ? `₹${PLAN_TIERS[c.planTier].price.toLocaleString('en-IN')}/mo` : 'Free trial'} · {planCap(c.planTier, c).toLocaleString('en-IN')} msgs cap
                  </span>
                )}
              </td>
              <td className="py-3 pr-3 whitespace-nowrap text-slate-700 font-medium">{formatDate(c.expiryDate)}</td>
              <td className="py-3 pr-3"><WhatsAppBar clinic={c} /></td>
              <td className="py-3 pr-3"><StatusBadge clinic={c} /></td>
              <td className="py-3 whitespace-nowrap">
                <div className="flex gap-1.5 justify-end">
                  <RenewButton clinic={c} onRenew={onRenew} />
                  {showSetPlan && (
                    <button onClick={() => onManage(c)} title="Set / change plan tier in Manage" className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-teal-300 bg-teal-50 text-tealbrand text-xs font-bold hover:bg-teal-100">
                      <CalendarClock className="w-3.5 h-3.5" /> Set Plan
                    </button>
                  )}
                  <button onClick={() => onManage(c)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-bold hover:bg-slate-50">
                    <Settings2 className="w-3.5 h-3.5" /> Manage
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
