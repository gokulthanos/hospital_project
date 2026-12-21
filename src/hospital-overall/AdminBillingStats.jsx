import React, { useMemo, useState } from 'react';
import { FileSpreadsheet, Filter } from 'lucide-react';
import { useClinic } from '../ClinicContext';
import { clinicApi } from '../clinicApi';

export default function AdminBillingStats() {
  const { prescriptions, doctors, showToast } = useClinic();
  const [doctorFilter, setDoctorFilter] = useState('All');
  const [methodFilter, setMethodFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const rows = useMemo(() => {
    return prescriptions
      .map((rx) => {
        const subtotal = rx.items.reduce((s, it) => s + it.qty * it.unitPrice, 0);
        const gst = subtotal * 0.12;
        const labAdvance = rx.labAdvance || 0;
        const total = subtotal + gst + labAdvance;
        return { ...rx, subtotal, gst, labAdvance, total };
      })
      .filter((r) => (doctorFilter === 'All' ? true : r.doctorName === doctorFilter))
      .filter((r) => (methodFilter === 'All' ? true : r.paymentMethod === methodFilter))
      .filter((r) =>
        statusFilter === 'All'
          ? true
          : statusFilter === 'COLLECTED'
          ? r.status === 'COLLECTED'
          : r.status !== 'COLLECTED'
      );
  }, [prescriptions, doctorFilter, methodFilter, statusFilter]);

  const totals = rows.reduce(
    (acc, r) => ({
      subtotal: acc.subtotal + r.subtotal,
      gst: acc.gst + r.gst,
      lab: acc.lab + r.labAdvance,
      grand: acc.grand + r.total,
      collected: acc.collected + (r.status === 'COLLECTED' ? r.total : 0),
    }),
    { subtotal: 0, gst: 0, lab: 0, grand: 0, collected: 0 }
  );

  const byMethod = ['UPI', 'Cash', 'Card'].map((m) => ({
    method: m,
    total: rows.filter((r) => r.paymentMethod === m).reduce((s, r) => s + r.total, 0),
    count: rows.filter((r) => r.paymentMethod === m).length,
  }));

  const exportBillingCsv = () => {
    clinicApi.exportCsv(
      `cauvery-billing-stats-${new Date().toISOString().slice(0, 10)}.csv`,
      rows.map((r) => ({
        Token: r.token,
        Patient: r.patientName,
        Doctor: r.doctorName,
        PaymentMethod: r.paymentMethod,
        Status: r.status,
        Subtotal: r.subtotal.toFixed(2),
        GST_12: r.gst.toFixed(2),
        LabAdvance: r.labAdvance.toFixed(2),
        GrandTotal: r.total.toFixed(2),
        PaidAt: r.paidAt || '-',
      }))
    );
    showToast('Billing & Statistics CSV exported');
  };

  return (
    <div className="space-y-5">
      {/* KPI Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="text-xs font-bold text-slate-500 uppercase">Filtered Grand Total</div>
          <div className="text-2xl font-extrabold text-[#1E40AF] mt-2">₹{totals.grand.toFixed(2)}</div>
          <div className="text-xs text-slate-500 mt-1">{rows.length} invoice(s)</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="text-xs font-bold text-slate-500 uppercase">Collected Revenue</div>
          <div className="text-2xl font-extrabold text-emerald-700 mt-2">₹{totals.collected.toFixed(2)}</div>
          <div className="text-xs text-emerald-600 mt-1">
            {rows.filter((r) => r.status === 'COLLECTED').length} paid &amp; collected
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="text-xs font-bold text-slate-500 uppercase">Total GST (12%)</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-2">₹{totals.gst.toFixed(2)}</div>
          <div className="text-xs text-slate-500 mt-1">Subtotal ₹{totals.subtotal.toFixed(2)}</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="text-xs font-bold text-slate-500 uppercase">Lab Advances</div>
          <div className="text-2xl font-extrabold text-amber-700 mt-2">₹{totals.lab.toFixed(2)}</div>
          <div className="text-xs text-slate-500 mt-1">Combined diagnostics fees</div>
        </div>
      </div>

      {/* Payment Method Mini Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {byMethod.map((b) => (
          <div key={b.method} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex items-center justify-between">
            <div>
              <div className="text-xs font-bold uppercase text-slate-500">{b.method}</div>
              <div className="text-lg font-extrabold text-slate-900 mt-0.5">₹{b.total.toFixed(2)}</div>
            </div>
            <span className="text-xs font-bold bg-blue-50 text-[#1E40AF] px-2.5 py-1 rounded-full">
              {b.count} bill(s)
            </span>
          </div>
        ))}
      </div>

      {/* Filter Bar + Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Filter className="w-4 h-4 text-[#1E40AF]" />
            Billing &amp; Statistics Table
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <select
              value={doctorFilter}
              onChange={(e) => setDoctorFilter(e.target.value)}
              className="text-xs border border-slate-200 rounded-xl px-2.5 py-1.5 bg-white"
            >
              <option value="All">All Doctors</option>
              {doctors.map((d) => (
                <option key={d.id} value={d.name}>{d.name}</option>
              ))}
            </select>
            <select
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              className="text-xs border border-slate-200 rounded-xl px-2.5 py-1.5 bg-white"
            >
              <option value="All">All Payments</option>
              <option value="UPI">UPI</option>
              <option value="Cash">Cash</option>
              <option value="Card">Card</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs border border-slate-200 rounded-xl px-2.5 py-1.5 bg-white"
            >
              <option value="All">All Statuses</option>
              <option value="COLLECTED">Collected</option>
              <option value="PENDING">Pending</option>
            </select>
            <button
              onClick={exportBillingCsv}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1E40AF] hover:bg-[#1E3A8A] text-white text-xs font-bold"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              Export CSV
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="text-left px-5 py-3">Token</th>
                <th className="text-left px-3 py-3">Patient</th>
                <th className="text-left px-3 py-3">Doctor</th>
                <th className="text-center px-3 py-3">Method</th>
                <th className="text-right px-3 py-3">Subtotal</th>
                <th className="text-right px-3 py-3">GST 12%</th>
                <th className="text-right px-3 py-3">Lab Adv</th>
                <th className="text-right px-3 py-3">Total</th>
                <th className="text-center px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-5 py-8 text-center text-xs text-slate-400">
                    No invoices match the selected filters.
                  </td>
                </tr>
              ) : (
                rows.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3 font-mono font-bold text-[#1E40AF]">{r.token}</td>
                    <td className="px-3 py-3 font-semibold text-slate-900">{r.patientName}</td>
                    <td className="px-3 py-3 text-xs text-slate-600">{r.doctorName}</td>
                    <td className="px-3 py-3 text-center text-xs font-semibold">{r.paymentMethod}</td>
                    <td className="px-3 py-3 text-right text-xs">₹{r.subtotal.toFixed(2)}</td>
                    <td className="px-3 py-3 text-right text-xs">₹{r.gst.toFixed(2)}</td>
                    <td className="px-3 py-3 text-right text-xs">₹{r.labAdvance.toFixed(2)}</td>
                    <td className="px-3 py-3 text-right font-extrabold text-slate-900">₹{r.total.toFixed(2)}</td>
                    <td className="px-5 py-3 text-center">
                      <span
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                          r.status === 'COLLECTED'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {r.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
