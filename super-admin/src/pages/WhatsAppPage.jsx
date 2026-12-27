import React from 'react'
import { MessageSquareText, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react'
import { useSuperAdmin } from '../context/SuperAdminContext.jsx'
import { formatINR, planCap, planPrice } from '../data/seedData'
import { Badge } from '../components/ui.jsx'

export default function WhatsAppPage() {
  const { clinics, settings, summary } = useSuperAdmin()
  const unitCost = Number(settings.whatsappUnitCost) || 0.13
  const overageRate = Number(settings.overageRate) || 0.15

  const rows = clinics.map((c) => {
    const cap = planCap(c.planTier, c)
    const used = Number(c.whatsappUsed) || 0
    const pct = cap > 0 ? (used / cap) * 100 : 0
    const fee = planPrice(c.planTier, settings)
    const cost = used * unitCost
    const overageMsgs = Math.max(0, used - cap)
    const overageFee = overageMsgs * overageRate
    return { clinic: c, cap, used, pct, fee, cost, overageMsgs, overageFee }
  }).sort((a, b) => b.pct - a.pct)

  return (
    <div className="animate-page space-y-4">
      <div className="grid sm:grid-cols-3 gap-3">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex gap-3">
          <span className="p-2.5 rounded-xl bg-teal-50 text-tealbrand h-fit"><MessageSquareText className="w-5 h-5" /></span>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Messages this month</p>
            <p className="text-xl font-extrabold">{summary.whatsappMsgs.toLocaleString('en-IN')}</p>
            <p className="text-xs text-slate-500">Est. cost {formatINR(summary.whatsappCost)} @ ₹{unitCost.toFixed(2)}/msg</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex gap-3">
          <span className="p-2.5 rounded-xl bg-teal-50 text-tealbrand h-fit"><CheckCircle2 className="w-5 h-5" /></span>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">WhatsApp API / DLT Templates</p>
            <p className="text-sm font-extrabold text-tealbrand mt-1">Connected · Templates Approved</p>
            <p className="text-xs text-slate-500">token_created, queue_update, rx_ready, billing_reminder</p>
          </div>
        </div>
        <div className={`rounded-2xl border p-4 shadow-sm flex gap-3 ${summary.overageFee > 0 ? 'bg-red-50 border-red-200' : 'bg-white border-slate-200'}`}>
          <span className={`p-2.5 rounded-xl h-fit ${summary.overageFee > 0 ? 'bg-red-100 text-red-600' : 'bg-amber-50 text-amberbrand'}`}><AlertTriangle className="w-5 h-5" /></span>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Overage exposure</p>
            <p className="text-xl font-extrabold">{formatINR(summary.overageFee)}</p>
            <p className="text-xs text-slate-500">{summary.overageMsgs.toLocaleString('en-IN')} msgs over cap @ ₹{overageRate.toFixed(2)}/extra msg</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5">
        <h2 className="font-extrabold text-slate-900 mb-1 flex items-center gap-2"><MessageSquareText className="w-5 h-5 text-tealbrand" /> Clinic WhatsApp Cost Audit</h2>
        <p className="text-xs text-slate-500 mb-2 flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5 text-tealbrand" /> Clinics over 80% of cap are highlighted amber; over-cap usage bills ₹{overageRate.toFixed(2)}/extra msg.</p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-sm">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-100">
                <th className="py-3 pr-3 font-bold">Clinic</th>
                <th className="py-3 pr-3 font-bold">Monthly Plan Fee</th>
                <th className="py-3 pr-3 font-bold">Messages Sent / Cap</th>
                <th className="py-3 pr-3 font-bold">Estimated Cost (₹{unitCost.toFixed(2)}/msg)</th>
                <th className="py-3 pr-3 font-bold">Overage Fee</th>
                <th className="py-3 font-bold">Flag</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ clinic: c, cap, used, pct, fee, cost, overageMsgs, overageFee }) => {
                const danger = pct >= 100
                const warn = pct >= 80 && !danger
                return (
                  <tr key={c.id} className={`border-b border-slate-50 ${danger ? 'bg-red-50/70' : warn ? 'bg-amber-50/70' : 'hover:bg-slate-50/70'}`}>
                    <td className="py-3 pr-3"><span className="font-bold text-slate-900">{c.name}</span><span className="block text-[11px] text-slate-500">{c.area} · {c.planTier}</span></td>
                    <td className="py-3 pr-3 whitespace-nowrap font-semibold">{fee ? formatINR(fee) : '₹0 (Pilot)'}</td>
                    <td className="py-3 pr-3 whitespace-nowrap">
                      {used.toLocaleString('en-IN')} / {cap.toLocaleString('en-IN')}
                      <span className="block w-32 h-1.5 mt-1 rounded-full bg-slate-100 overflow-hidden">
                        <span className={`block h-full ${danger ? 'bg-red-600' : warn ? 'bg-amberbrand' : 'bg-tealbrand'}`} style={{ width: `${Math.min(100, pct)}%` }} />
                      </span>
                    </td>
                    <td className="py-3 pr-3 whitespace-nowrap">{formatINR(Math.round(cost * 100) / 100)}</td>
                    <td className="py-3 pr-3 whitespace-nowrap">
                      {overageMsgs > 0
                        ? <span className="font-bold text-red-600">{formatINR(overageFee)} <span className="block text-[11px] font-medium">({overageMsgs.toLocaleString('en-IN')} extra)</span></span>
                        : <span className="text-slate-400">—</span>}
                    </td>
                    <td className="py-3">
                      {danger ? <Badge tone="red">Over Cap</Badge> : warn ? <Badge tone="amber">≥80% of cap</Badge> : <Badge tone="teal">Healthy</Badge>}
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
