import React from 'react'
import { ShieldCheck, Trash2, CheckCircle2, XCircle } from 'lucide-react'
import { useSuperAdmin } from '../context/SuperAdminContext.jsx'
import { daysFromNow, formatDate } from '../data/seedData'
import { Badge } from '../components/ui.jsx'

export default function DpdpPage() {
  const { clinics, dpdpRequests, updateClinic, resolveDpdpRequest, showToast } = useSuperAdmin()
  const signed = clinics.filter((c) => c.dpdpSigned).length
  const pendingReqs = dpdpRequests.filter((r) => r.status === 'Pending')

  const toggleConsent = (clinic) => {
    const next = !clinic.dpdpSigned
    updateClinic(clinic.id, { dpdpSigned: next, dpdpDate: next ? daysFromNow(0) : '' })
    showToast(`${clinic.name}: DPDP consent agreement ${next ? 'marked signed' : 'marked pending'}`, next ? 'success' : 'warning')
  }

  return (
    <div className="animate-page space-y-4">
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Clinics with DPDP Agreement</p>
          <p className="text-2xl font-extrabold mt-1">{signed} <span className="text-base text-slate-400">/ {clinics.length}</span></p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Pending Data Requests</p>
          <p className="text-2xl font-extrabold mt-1 text-amberbrand">{pendingReqs.length}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Completed Requests</p>
          <p className="text-2xl font-extrabold mt-1 text-tealbrand">{dpdpRequests.filter((r) => r.status === 'Completed').length}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Response SLA</p>
          <p className="text-2xl font-extrabold mt-1">72 hrs</p>
          <p className="text-xs text-slate-500">DPDP Act request window</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5">
        <h2 className="font-extrabold text-slate-900 mb-2 flex items-center gap-2"><ShieldCheck className="w-5 h-5 text-tealbrand" /> Clinic DPDP Consent Agreements</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-sm">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-100">
                <th className="py-3 pr-3 font-bold">Clinic</th>
                <th className="py-3 pr-3 font-bold">Consent Status</th>
                <th className="py-3 pr-3 font-bold">Signed On</th>
                <th className="py-3 text-right font-bold">Action</th>
              </tr>
            </thead>
            <tbody>
              {clinics.map((c) => (
                <tr key={c.id} className="border-b border-slate-50 hover:bg-slate-50/70">
                  <td className="py-3 pr-3"><span className="font-bold">{c.name}</span><span className="block text-[11px] text-slate-500">{c.area}</span></td>
                  <td className="py-3 pr-3">{c.dpdpSigned ? <Badge tone="teal">Signed</Badge> : <Badge tone="amber">Pending</Badge>}</td>
                  <td className="py-3 pr-3 text-slate-600">{c.dpdpDate ? formatDate(c.dpdpDate) : '—'}</td>
                  <td className="py-3 text-right">
                    <button onClick={() => toggleConsent(c)} className={`px-3 py-1.5 rounded-lg text-xs font-bold ${c.dpdpSigned ? 'border border-slate-300 bg-white hover:bg-slate-50' : 'bg-tealbrand text-white hover:bg-tealbrand-dark'}`}>
                      {c.dpdpSigned ? 'Mark Pending' : 'Mark Signed'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5">
        <h2 className="font-extrabold text-slate-900 mb-2 flex items-center gap-2"><Trash2 className="w-5 h-5 text-red-600" /> Patient “Delete My Data” Request Log</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-100">
                <th className="py-3 pr-3 font-bold">Patient</th>
                <th className="py-3 pr-3 font-bold">Clinic</th>
                <th className="py-3 pr-3 font-bold">Request Type</th>
                <th className="py-3 pr-3 font-bold">Requested On</th>
                <th className="py-3 pr-3 font-bold">SLA</th>
                <th className="py-3 pr-3 font-bold">Status</th>
                <th className="py-3 font-bold text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {dpdpRequests.map((r) => (
                <tr key={r.id} className="border-b border-slate-50 hover:bg-slate-50/70">
                  <td className="py-3 pr-3"><span className="font-bold">{r.patientName}</span><span className="block text-[11px] text-slate-500">{r.phone}</span></td>
                  <td className="py-3 pr-3 whitespace-nowrap">{r.clinicName}</td>
                  <td className="py-3 pr-3 whitespace-nowrap font-semibold">{r.type}</td>
                  <td className="py-3 pr-3 whitespace-nowrap text-slate-600">{formatDate(r.requestedOn)}</td>
                  <td className="py-3 pr-3 whitespace-nowrap">{r.sla}</td>
                  <td className="py-3 pr-3">
                    <Badge tone={r.status === 'Pending' ? 'amber' : r.status === 'Completed' ? 'teal' : 'red'}>{r.status}</Badge>
                  </td>
                  <td className="py-3 text-right whitespace-nowrap">
                    {r.status === 'Pending' ? (
                      <span className="inline-flex gap-1.5">
                        <button onClick={() => resolveDpdpRequest(r.id, 'Completed')} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-tealbrand text-white text-xs font-bold"><CheckCircle2 className="w-3.5 h-3.5" /> Complete</button>
                        <button onClick={() => resolveDpdpRequest(r.id, 'Rejected')} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-200 text-red-600 bg-white text-xs font-bold hover:bg-red-50"><XCircle className="w-3.5 h-3.5" /> Reject</button>
                      </span>
                    ) : <span className="text-xs text-slate-400">Closed</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
