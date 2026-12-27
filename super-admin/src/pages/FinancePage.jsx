import React, { useState } from 'react'
import { Wallet, Download, Plus, IndianRupee, Clock3, AlertOctagon } from 'lucide-react'
import { useSuperAdmin } from '../context/SuperAdminContext.jsx'
import { formatDate, formatINR } from '../data/seedData'
import { Badge, StatCard } from '../components/ui.jsx'

const STATUS_TONE = { Paid: 'teal', Pending: 'amber', Overdue: 'red' }

export default function FinancePage() {
  const { invoices, summary, setRecordInvoiceId, exportCsv, globalQuery, showToast } = useSuperAdmin()
  const [statusFilter, setStatusFilter] = useState('All')
  const q = globalQuery.trim().toLowerCase()
  const filtered = invoices.filter((i) => {
    if (statusFilter !== 'All' && i.status !== statusFilter) return false
    if (q && !`${i.clinicName} ${i.invoiceNo} ${i.billingMonth} ${i.plan}`.toLowerCase().includes(q)) return false
    return true
  })

  return (
    <div className="animate-page space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <StatCard icon={IndianRupee} label="Total Collected" value={formatINR(summary.collected)} sub="All Paid invoices" iconCls="bg-teal-50 text-tealbrand" />
        <StatCard icon={Clock3} label="Pending Dues" value={formatINR(summary.pending)} sub="Awaiting collection" iconCls="bg-amber-50 text-amberbrand" />
        <StatCard icon={AlertOctagon} label="Overdue" value={formatINR(summary.overdue)} sub="Past due — follow up" iconCls="bg-red-50 text-red-600" />
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <h2 className="font-extrabold text-slate-900 mr-auto flex items-center gap-2"><Wallet className="w-5 h-5 text-tealbrand" /> Payment &amp; Invoice Log <span className="text-xs font-bold text-slate-500">({filtered.length})</span></h2>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold bg-white" aria-label="Invoice status filter">
            <option value="All">All Statuses</option><option>Paid</option><option>Pending</option><option>Overdue</option>
          </select>
          <button onClick={() => setRecordInvoiceId('')} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-tealbrand text-white text-sm font-bold hover:bg-tealbrand-dark">
            <Plus className="w-4 h-4" /> Record Payment
          </button>
          <button onClick={() => { exportCsv(); showToast('GST accounts CSV downloaded') }} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 bg-white text-sm font-bold hover:bg-slate-50">
            <Download className="w-4 h-4" /> Export CSV
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-100">
                <th className="py-3 pr-3 font-bold">Invoice</th>
                <th className="py-3 pr-3 font-bold">Clinic</th>
                <th className="py-3 pr-3 font-bold">Billing Month</th>
                <th className="py-3 pr-3 font-bold">Plan</th>
                <th className="py-3 pr-3 font-bold">Amount</th>
                <th className="py-3 pr-3 font-bold">Payment Mode</th>
                <th className="py-3 pr-3 font-bold">Date</th>
                <th className="py-3 pr-3 font-bold">Status</th>
                <th className="py-3 font-bold text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((i) => (
                <tr key={i.id} className="border-b border-slate-50 hover:bg-slate-50/70">
                  <td className="py-3 pr-3 font-mono text-xs text-slate-600 whitespace-nowrap">{i.invoiceNo}</td>
                  <td className="py-3 pr-3 font-bold text-slate-900 whitespace-nowrap">{i.clinicName}</td>
                  <td className="py-3 pr-3 whitespace-nowrap">{i.billingMonth}</td>
                  <td className="py-3 pr-3 whitespace-nowrap text-slate-600">{i.plan}</td>
                  <td className="py-3 pr-3 whitespace-nowrap font-extrabold">{formatINR(i.amount)}</td>
                  <td className="py-3 pr-3 whitespace-nowrap text-slate-600">{i.paymentMode}</td>
                  <td className="py-3 pr-3 whitespace-nowrap text-slate-600">{formatDate(i.date)}</td>
                  <td className="py-3 pr-3"><Badge tone={STATUS_TONE[i.status] || 'slate'}>{i.status}</Badge></td>
                  <td className="py-3 text-right whitespace-nowrap">
                    {i.status !== 'Paid'
                      ? <button onClick={() => setRecordInvoiceId(i.id)} className="px-3 py-1.5 rounded-lg bg-tealbrand text-white text-xs font-bold hover:bg-tealbrand-dark">Collect</button>
                      : <span className="text-xs text-slate-400">—</span>}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan="9" className="py-10 text-center text-slate-500">No invoices match the current filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
