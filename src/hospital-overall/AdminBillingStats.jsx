import React, { useMemo, useState } from 'react';
import { FileSpreadsheet, Filter, Menu, X, UserX } from 'lucide-react';
import { useClinic } from '../ClinicContext';
import { clinicApi } from '../clinicApi';
import PatientDetails from './PatientDetails';

export default function AdminBillingStats() {
  const { prescriptions, labOrders, doctors, showToast } = useClinic();
  const [view, setView] = useState('billing'); // 'billing' | 'lab-accounts' | 'pharmacy-accounts'
  const [doctorFilter, setDoctorFilter] = useState('All');
  const [methodFilter, setMethodFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Billing rows - only prescriptions with paymentStatus === 'Paid'
  const billingRows = useMemo(() => {
    return prescriptions
      .filter((r) => r.paymentStatus === 'Paid')
      .map((rx) => {
        const subtotal = rx.items.reduce((s, it) => s + it.qty * it.unitPrice, 0);
        const gst = subtotal * 0.12;
        const labAdvance = rx.labAdvance || 0;
        const total = subtotal + gst + labAdvance;
        return { ...rx, subtotal, gst, labAdvance, total };
      })
      .filter((r) => (doctorFilter === 'All' ? true : r.doctorName === doctorFilter))
      .filter((r) => (methodFilter === 'All' ? true : r.paymentMethod === methodFilter));
  }, [prescriptions, doctorFilter, methodFilter]);

  // Lab Accounts rows - only lab orders with paymentStatus === 'Paid'
  const labRows = useMemo(() => {
    return labOrders
      .filter((l) => l.paymentStatus === 'Paid')
      .map((l) => ({
        id: l.id,
        token: l.token,
        patientName: l.patientName,
        doctorName: l.orderedBy,
        paymentMethod: l.paymentMethod || '—',
        subtotal: l.amount,
        gst: 0,
        labAdvance: 0,
        total: l.amount,
        paymentStatus: l.paymentStatus,
        paymentDate: l.paymentDate || '—',
        paymentTime: l.paymentTime || '—',
        testName: l.testName,
        category: l.category,
        orderedAt: l.orderedAt,
      }))
      .filter((r) => (doctorFilter === 'All' ? true : r.doctorName === doctorFilter));
  }, [labOrders, doctorFilter]);

  // Pharmacy Accounts rows - only prescriptions with paymentStatus === 'Paid'
  const pharmacyRows = useMemo(() => {
    return prescriptions
      .filter((r) => r.paymentStatus === 'Paid')
      .map((rx) => ({
        id: rx.id,
        token: rx.token,
        patientName: rx.patientName,
        doctorName: rx.doctorName,
        paymentMethod: rx.paymentMethod || '—',
        subtotal: rx.items.reduce((s, it) => s + it.qty * it.unitPrice, 0),
        gst: (rx.items.reduce((s, it) => s + it.qty * it.unitPrice, 0) || 0) * 0.12,
        labAdvance: rx.labAdvance || 0,
        total: (rx.items.reduce((s, it) => s + it.qty * it.unitPrice, 0) || 0) * 1.12 + (rx.labAdvance || 0),
        paymentStatus: rx.paymentStatus,
        paymentDate: rx.paidAt || '—',
        paymentTime: '—',
        items: rx.items,
      }));
  }, [prescriptions, doctorFilter]);

  const totals = useMemo(() => {
    let subtotal = 0;
    let gst = 0;
    let lab = 0;
    let grand = 0;

    // Billing totals
    billingRows.forEach((r) => {
      subtotal += r.subtotal;
      gst += r.gst;
      lab += r.labAdvance;
      grand += r.total;
    });

    // Lab Accounts totals
    labRows.forEach((r) => {
      subtotal += r.subtotal;
      gst += r.gst;
      lab += r.labAdvance;
      grand += r.total;
    });

    // Pharmacy Accounts totals
    pharmacyRows.forEach((r) => {
      subtotal += r.subtotal;
      gst += r.gst;
      lab += r.labAdvance;
      grand += r.total;
    });

    return { subtotal, gst, lab, grand };
  }, [billingRows, labRows, pharmacyRows]);

  const byMethod = useMemo(() => {
    const methods = ['UPI', 'Cash', 'Card'];
    const result = {};
    methods.forEach((m) => {
      const billingCount = billingRows.filter((r) => r.paymentMethod === m).length;
      const labCount = labRows.filter((r) => r.paymentMethod === m).length;
      const pharmacyCount = pharmacyRows.filter((r) => r.paymentMethod === m).length;
      result[m] = {
        total: [
          ...billingRows.filter((r) => r.paymentMethod === m).map((r) => r.total),
          ...labRows.filter((r) => r.paymentMethod === m).map((r) => r.total),
          ...pharmacyRows.filter((r) => r.paymentMethod === m).map((r) => r.total),
        ].reduce((a, b) => a + b, 0),
        count: billingCount + labCount + pharmacyCount,
      };
    });
    return result;
  }, [billingRows, labRows, pharmacyRows]);

  const exportBillingCsv = () => {
    const rows = [];
    if (view === 'billing') {
      billingRows.forEach((r) => {
        rows.push({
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
        });
      });
    } else if (view === 'lab-accounts') {
      labRows.forEach((r) => {
        rows.push({
          Token: r.token,
          Patient: r.patientName,
          Doctor: r.doctorName,
          PaymentMethod: r.paymentMethod,
          Subtotal: r.subtotal.toFixed(2),
          GST_12: r.gst.toFixed(2),
          LabAdvance: r.labAdvance.toFixed(2),
          GrandTotal: r.total.toFixed(2),
          PaidAt: r.paymentDate || '-',
        });
      });
    } else if (view === 'pharmacy-accounts') {
      pharmacyRows.forEach((r) => {
        rows.push({
          Token: r.token,
          Patient: r.patientName,
          Doctor: r.doctorName,
          PaymentMethod: r.paymentMethod,
          Subtotal: r.subtotal.toFixed(2),
          GST_12: r.gst.toFixed(2),
          LabAdvance: r.labAdvance.toFixed(2),
          GrandTotal: r.total.toFixed(2),
          PaidAt: r.paymentDate || '-',
        });
      });
    }
    clinicApi.exportCsv(
      `cauvery-billing-stats-${new Date().toISOString().slice(0, 10)}.csv`,
      rows
    );
    showToast('Billing CSV exported');
  };

  return (
    <div className="space-y-5">
      {/* Tab Navigation */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Filter className="w-4 h-4 text-[#1E40AF]" />
            Billing &amp; Statistics
          </div>
          <div className="flex gap-1">
            <button
              onClick={() => setView('billing')}
              className={`px-4 py-2 rounded-xl border ${
                view === 'billing' ? 'border-[#1E40AF] text-[#1E40AF]' : 'border-slate-300 text-slate-500'}
              `}
              style={{ background: view === 'billing' ? '#F3F4F6' : 'white' }}
            >
              Billing
            </button>
            <button
              onClick={() => setView('lab-accounts')}
              className={`px-4 py-2 rounded-xl border ${
                view === 'lab-accounts' ? 'border-[#1E40AF] text-[#1E40AF]' : 'border-slate-300 text-slate-500'}
              `}
              style={{ background: view === 'lab-accounts' ? '#F3F4F6' : 'white' }}
            >
              Lab Accounts
            </button>
            <button
              onClick={() => setView('pharmacy-accounts')}
              className={`px-4 py-2 rounded-xl border ${
                view === 'pharmacy-accounts' ? 'border-[#1E40AF] text-[#1E40AF]' : 'border-slate-300 text-slate-500'}
              `}
              style={{ background: view === 'pharmacy-accounts' ? '#F3F4F6' : 'white' }}
            >
              Pharmacy Accounts
            </button>
          </div>
        </div>
      </div>

      {/* Section Content */}
      {view === 'billing' && (
        <div className="py-8">
              {byMethod && (byMethod['UPI'] || byMethod['Cash'] || byMethod['Card']) && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              {byMethod && Object.entries(byMethod).map(([method, data]) => (
                <div
                  key={method}
                  className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex items-center justify-between"
                >
                  <div>
                    <div className="text-xs font-bold uppercase text-slate-500">{method}</div>
                    <div className="text-lg font-extrabold text-slate-900 mt-0.5">₹{data.total.toFixed(2)}</div>
                  </div>
                  <span className="text-xs font-bold bg-blue-50 text-[#1E40AF] px-2.5 py-1 rounded-full">
                    {data.count} bill(s)
                  </span>
                </div>
              ))}
            </div>
          )}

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
                  <option value="Paid">Paid</option>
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
                  {billingRows.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="px-5 py-8 text-center text-xs text-slate-400">
                        No invoices match the selected filters.
                      </td>
                    </tr>
                  ) : (
                    billingRows.map((r) => (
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
      )}

      {view === 'lab-accounts' && (
        <div className="py-8">
          <h3 className="text-base font-bold text-slate-900 mb-4">Lab Accounts</h3>
          <p className="text-sm text-slate-500 mb-4">
            Showing only successfully collected lab payments
          </p>
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Filter className="w-4 h-4 text-[#1E40AF]" />
                Lab Payment Records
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
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="text-left px-3 py-3">Patient Name</th>
                    <th className="text-left px-3 py-3">Doctor Name</th>
                    <th className="text-left px-3 py-3">Payment Method</th>
                    <th className="text-right px-3 py-3">Subtotal</th>
                    <th className="text-right px-3 py-3">GST</th>
                    <th className="text-right px-3 py-3">Total Amount</th>
                    <th className="text-left px-3 py-3">Payment Status</th>
                    <th className="text-left px-3 py-3">Payment Date</th>
                    <th className="text-left px-3 py-3">Payment Time</th>
                    <th className="text-center px-3 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {labRows.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="px-5 py-8 text-center text-xs text-slate-400">
                        No lab payment records match the selected filters.
                      </td>
                    </tr>
                  ) : (
                    labRows.map((r) => (
                      <tr key={r.id} className="hover:bg-slate-50">
                        <td className="px-3 py-3 font-semibold text-slate-900">
                          {r.patientName}
                          <br />
                          <small className="text-[10px] text-slate-400">{r.testName}</small>
                        </td>
                        <td className="px-3 py-3 text-xs text-slate-600">{r.doctorName}</td>
                        <td className="px-3 py-3 text-center text-xs font-semibold">{r.paymentMethod}</td>
                        <td className="px-3 py-3 text-right text-xs">₹{r.subtotal.toFixed(2)}</td>
                        <td className="px-3 py-3 text-right text-xs">₹{r.gst.toFixed(2)}</td>
                        <td className="px-3 py-3 text-right font-semibold">₹{r.total.toFixed(2)}</td>
                        <td className="px-3 py-3 text-left">
                          <span
                            className={`text-[9px] font-bold px-2 py-1 rounded-full ${
                              r.paymentStatus === 'Paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {r.paymentStatus}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-left text-[10px] text-slate-500">{r.paymentDate}</td>
                        <td className="px-3 py-3 text-left text-[10px] text-slate-500">{r.paymentTime}</td>
                        <td className="px-3 py-3 text-center">
                          <button
                            onClick={() => showToast(`View patient: ${r.patientName}`)}
                            className="inline-flex items-center gap-1 text-[9px] font-bold px-2 py-1 rounded border border-[#1E40AF] text-[#1E40AF] hover:bg-blue-50"
                            title="View patient profile"
                          >
                            <UserX className="w-3 h-3" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {view === 'pharmacy-accounts' && (
        <div className="py-8">
          <h3 className="text-base font-bold text-slate-900 mb-4">Pharmacy Accounts</h3>
          <p className="text-sm text-slate-500 mb-4">
            Showing only successfully collected pharmacy payments
          </p>
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Filter className="w-4 h-4 text-[#1E40AF]" />
                Pharmacy Payment Records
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
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="text-left px-3 py-3">Patient Name</th>
                    <th className="text-left px-3 py-3">Doctor Name</th>
                    <th className="text-left px-3 py-3">Payment Method</th>
                    <th className="text-right px-3 py-3">Subtotal</th>
                    <th className="text-right px-3 py-3">GST</th>
                    <th className="text-right px-3 py-3">Total Amount</th>
                    <th className="text-left px-3 py-3">Payment Status</th>
                    <th className="text-left px-3 py-3">Payment Date</th>
                    <th className="text-left px-3 py-3">Payment Time</th>
                    <th className="text-center px-3 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pharmacyRows.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="px-5 py-8 text-center text-xs text-slate-400">
                        No pharmacy payment records match the selected filters.
                      </td>
                    </tr>
                  ) : (
                    pharmacyRows.map((r) => (
                      <tr key={r.id} className="hover:bg-slate-50">
                        <td className="px-3 py-3 font-semibold text-slate-900">
                          {r.patientName}
                          <br />
                          <small className="text-[10px] text-slate-400">{r.items?.length > 0 ? r.items.map((it) => it.name + '×' + it.qty).join(', ') : '—'}</small>
                        </td>
                        <td className="px-3 py-3 text-xs text-slate-600">{r.doctorName}</td>
                        <td className="px-3 py-3 text-center text-xs font-semibold">{r.paymentMethod}</td>
                        <td className="px-3 py-3 text-right text-xs">₹{r.subtotal.toFixed(2)}</td>
                        <td className="px-3 py-3 text-right text-xs">₹{r.gst.toFixed(2)}</td>
                        <td className="px-3 py-3 text-right font-semibold">₹{r.total.toFixed(2)}</td>
                        <td className="px-3 py-3 text-left">
                          <span
                            className={`text-[9px] font-bold px-2 py-1 rounded-full ${
                              r.paymentStatus === 'Paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {r.paymentStatus}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-left text-[10px] text-slate-500">{r.paymentDate}</td>
                        <td className="px-3 py-3 text-left text-[10px] text-slate-500">{r.paymentTime}</td>
                        <td className="px-3 py-3 text-center">
                          <button
                            onClick={() => showToast(`View patient: ${r.patientName}`)}
                            className="inline-flex items-center gap-1 text-[9px] font-bold px-2 py-1 rounded border border-[#1E40AF] text-[#1E40AF] hover:bg-blue-50"
                            title="View patient profile"
                          >
                            <UserX className="w-3 h-3" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}