import React, { useMemo, useState } from 'react';
import { FileSpreadsheet, Filter, Receipt } from 'lucide-react';
import { useClinic } from './ClinicContext';
import { clinicApi } from './clinicApi';

// Amount actually collected for a pharmacy prescription at the counter.
const rxTotal = (rx) =>
  (rx.items || []).reduce((s, it) => s + it.qty * it.unitPrice, 0) * 1.12 +
  (rx.labAdvance || 0);

const isPharmacyPaid = (r) => r.paymentStatus === 'Paid' || r.status === 'COLLECTED';

function paymentDateTime(rec) {
  const ts = rec.paymentTimestamp;
  if (ts) {
    const d = new Date(ts);
    if (!Number.isNaN(d.getTime())) {
      return {
        date: d.toISOString().slice(0, 10),
        time: d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }),
      };
    }
  }
  if (rec.paymentDate) return { date: rec.paymentDate, time: rec.paymentTime || '—' };
  if (rec.paidDate) return { date: rec.paidDate, time: rec.paidAt || '—' };
  if (rec.paidAt) return { date: '—', time: rec.paidAt };
  return { date: '—', time: '—' };
}

function isTodayPayment(rec) {
  const ts = rec.paymentTimestamp;
  if (ts) {
    const d = new Date(ts);
    if (!Number.isNaN(d.getTime())) {
      const now = new Date();
      return (
        d.getFullYear() === now.getFullYear() &&
        d.getMonth() === now.getMonth() &&
        d.getDate() === now.getDate()
      );
    }
  }
  const dateStr = rec.paymentDate || rec.paidDate;
  if (dateStr) {
    const d = new Date(dateStr);
    if (!Number.isNaN(d.getTime())) {
      const now = new Date();
      return (
        d.getFullYear() === now.getFullYear() &&
        d.getMonth() === now.getMonth() &&
        d.getDate() === now.getDate()
      );
    }
  }
  // Legacy seed records store a time only ("08:49 AM") for past demo
  // payments in today's session — count those as today.
  if (rec.paidAt && /^\d{1,2}:\d{2}/.test(rec.paidAt)) return true;
  return false;
}

export default function AdminBillingStats() {
  const { prescriptions, labOrders, doctors, showToast } = useClinic();
  const [view, setView] = useState('billing'); // 'billing' | 'lab-accounts' | 'pharmacy-accounts'
  const [doctorFilter, setDoctorFilter] = useState('All');
  const [methodFilter, setMethodFilter] = useState('All');

  // Lab Accounts — only successfully paid lab transactions.
  const labRows = useMemo(
    () =>
      labOrders
        .filter((l) => l.paymentStatus === 'Paid')
        .map((l) => {
          const { date, time } = paymentDateTime(l);
          return {
            id: l.id,
            patientName: l.patientName,
            doctorName: l.orderedBy,
            testName: l.testName,
            paymentMethod: l.paymentMethod || '—',
            amountPaid: l.paymentAmount ?? l.amount,
            paymentStatus: l.paymentStatus,
            paymentDate: date,
            paymentTime: time,
            _today: isTodayPayment(l),
            _ts: Date.parse(l.paymentTimestamp || '') || 0,
          };
        })
        .filter((r) => (doctorFilter === 'All' ? true : r.doctorName === doctorFilter))
        .filter((r) => (methodFilter === 'All' ? true : r.paymentMethod === methodFilter)),
    [labOrders, doctorFilter, methodFilter]
  );

  // Pharmacy Accounts — only successfully paid pharmacy transactions
  // (actual Pharmacy Dashboard records; COLLECTED legacy rows included).
  const pharmacyRows = useMemo(
    () =>
      prescriptions
        .filter(isPharmacyPaid)
        .map((rx) => {
          const { date, time } = paymentDateTime(rx);
          return {
            id: rx.id,
            patientName: rx.patientName,
            doctorName: rx.doctorName,
            medicines: (rx.items || []).map((it) => `${it.name}×${it.qty}`).join(', ') || '—',
            paymentMethod: rx.paymentMethod || '—',
            amountPaid: rxTotal(rx),
            paymentStatus: 'Paid',
            paymentDate: date,
            paymentTime: time,
            _today: isTodayPayment(rx),
            _ts: Date.parse(rx.paymentTimestamp || '') || 0,
          };
        })
        .filter((r) => (doctorFilter === 'All' ? true : r.doctorName === doctorFilter))
        .filter((r) => (methodFilter === 'All' ? true : r.paymentMethod === methodFilter)),
    [prescriptions, doctorFilter, methodFilter]
  );

  // Overall Billing = Lab collected + Pharmacy collected (no duplication:
  // billing is NOT a third list of prescriptions).
  const labTotal = labRows.reduce((s, r) => s + r.amountPaid, 0);
  const pharmacyTotal = pharmacyRows.reduce((s, r) => s + r.amountPaid, 0);
  const todayLabTotal = labRows.filter((r) => r._today).reduce((s, r) => s + r.amountPaid, 0);
  const todayPharmacyTotal = pharmacyRows.filter((r) => r._today).reduce((s, r) => s + r.amountPaid, 0);
  const todayTotal = todayLabTotal + todayPharmacyTotal;
  const overallTotal = labTotal + pharmacyTotal;

  // Full payment history: every paid Lab + Pharmacy transaction, latest first.
  const allPayments = [
    ...labRows.map((r) => ({ ...r, type: 'Lab', details: r.testName })),
    ...pharmacyRows.map((r) => ({ ...r, type: 'Pharmacy', details: r.medicines })),
  ].sort((a, b) => b._ts - a._ts);

  const exportCsv = () => {
    const rows =
      view === 'lab-accounts'
        ? labRows.map((r) => ({
            Patient: r.patientName, Doctor: r.doctorName, LabTest: r.testName,
            PaymentMethod: r.paymentMethod, AmountPaid: r.amountPaid.toFixed(2),
            PaymentStatus: r.paymentStatus, PaymentDate: r.paymentDate, PaymentTime: r.paymentTime,
          }))
        : view === 'pharmacy-accounts'
        ? pharmacyRows.map((r) => ({
            Patient: r.patientName, Doctor: r.doctorName, Medicines: r.medicines,
            PaymentMethod: r.paymentMethod, AmountPaid: r.amountPaid.toFixed(2),
            PaymentStatus: r.paymentStatus, PaymentDate: r.paymentDate, PaymentTime: r.paymentTime,
          }))
        : [
            ...labRows.map((r) => ({ Type: 'Lab', Patient: r.patientName, Doctor: r.doctorName, Details: r.testName, PaymentMethod: r.paymentMethod, AmountPaid: r.amountPaid.toFixed(2), PaymentDate: r.paymentDate, PaymentTime: r.paymentTime })),
            ...pharmacyRows.map((r) => ({ Type: 'Pharmacy', Patient: r.patientName, Doctor: r.doctorName, Details: r.medicines, PaymentMethod: r.paymentMethod, AmountPaid: r.amountPaid.toFixed(2), PaymentDate: r.paymentDate, PaymentTime: r.paymentTime })),
          ];
    clinicApi.exportCsv(`cauvery-${view}-${new Date().toISOString().slice(0, 10)}.csv`, rows);
    showToast('Billing CSV exported');
  };

  const tabBtn = (id, label) => (
    <button
      onClick={() => {
        setView(id);
        // Overall Billing always shows the full, unfiltered payment history
        setDoctorFilter('All');
        setMethodFilter('All');
      }}
      className={`px-4 py-2 rounded-xl border ${view === id ? 'border-[#1E40AF] text-[#1E40AF] bg-slate-100' : 'border-slate-300 text-slate-500 bg-white'}`}
    >
      {label}
    </button>
  );

  const filterBar = (title) => (
    <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
        <Filter className="w-4 h-4 text-[#1E40AF]" /> {title}
      </div>
      <div className="flex items-center gap-2 flex-wrap">
        <select value={doctorFilter} onChange={(e) => setDoctorFilter(e.target.value)} className="text-xs border border-slate-200 rounded-xl px-2.5 py-1.5 bg-white">
          <option value="All">All Doctors</option>
          {doctors.map((d) => (
            <option key={d.id} value={d.name}>{d.name}</option>
          ))}
        </select>
        <select value={methodFilter} onChange={(e) => setMethodFilter(e.target.value)} className="text-xs border border-slate-200 rounded-xl px-2.5 py-1.5 bg-white">
          <option value="All">All Payments</option>
          <option value="UPI">UPI</option>
          <option value="Cash">Cash</option>
          <option value="Card">Card</option>
        </select>
        <button onClick={exportCsv} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1E40AF] hover:bg-[#1E3A8A] text-white text-xs font-bold">
          <FileSpreadsheet className="w-3.5 h-3.5" /> Export CSV
        </button>
      </div>
    </div>
  );

  const paidBadge = (
    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700">Paid</span>
  );

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Receipt className="w-4 h-4 text-[#1E40AF]" /> Billing &amp; Accounts
          </div>
          <div className="flex gap-1 flex-wrap">
            {tabBtn('billing', 'Billing')}
            {tabBtn('lab-accounts', 'Lab Accounts')}
            {tabBtn('pharmacy-accounts', 'Pharmacy Accounts')}
          </div>
        </div>
      </div>

      {view === 'billing' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Receipt className="w-4 h-4 text-[#1E40AF]" /> Billing — Overall Collection
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Lab payments + Pharmacy payments actually collected. Unpaid/pending amounts are not counted.
          </p>
          <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5">
            <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
              Today&apos;s Total Collection
            </div>
            <div className="text-3xl font-extrabold text-slate-900 mt-1">₹{todayTotal.toFixed(2)}</div>
            <div className="text-sm text-slate-600 mt-2">
              Lab today ₹{todayLabTotal.toFixed(2)} + Pharmacy today ₹{todayPharmacyTotal.toFixed(2)}
            </div>
            <div className="text-xs text-slate-500 mt-1">
              Overall collected (all time): ₹{overallTotal.toFixed(2)} · Lab ₹{labTotal.toFixed(2)} + Pharmacy ₹{pharmacyTotal.toFixed(2)}
            </div>
          </div>
          <button onClick={exportCsv} className="mt-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1E40AF] hover:bg-[#1E3A8A] text-white text-xs font-bold">
            <FileSpreadsheet className="w-3.5 h-3.5" /> Export CSV
          </button>
        </div>
      )}

      {view === 'billing' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100">
            <div className="text-sm font-bold text-slate-900">All Payment History</div>
            <p className="text-xs text-slate-500 mt-0.5">
              Every successfully paid Lab and Pharmacy transaction ({allPayments.length} payment(s), latest first).
            </p>
          </div>
          <div className="overflow-x-auto max-h-[520px] overflow-y-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 sticky top-0">
                <tr>
                  <th className="text-left px-3 py-3">Date</th>
                  <th className="text-left px-3 py-3">Time</th>
                  <th className="text-left px-3 py-3">Patient Name</th>
                  <th className="text-left px-3 py-3">Doctor Name</th>
                  <th className="text-left px-3 py-3">Type</th>
                  <th className="text-left px-3 py-3">Lab Test / Medicines</th>
                  <th className="text-left px-3 py-3">Payment Method</th>
                  <th className="text-right px-3 py-3">Amount Paid</th>
                  <th className="text-left px-3 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {allPayments.length === 0 ? (
                  <tr><td colSpan={9} className="px-5 py-8 text-center text-xs text-slate-400">No payments collected yet. Paid Lab and Pharmacy transactions will appear here automatically.</td></tr>
                ) : (
                  allPayments.map((r) => (
                    <tr key={`${r.type}-${r.id}`} className="hover:bg-slate-50">
                      <td className="px-3 py-3 text-xs text-slate-500 whitespace-nowrap">{r.paymentDate}</td>
                      <td className="px-3 py-3 text-xs text-slate-500 whitespace-nowrap">{r.paymentTime}</td>
                      <td className="px-3 py-3 font-semibold text-slate-900">{r.patientName}</td>
                      <td className="px-3 py-3 text-xs text-slate-600">{r.doctorName}</td>
                      <td className="px-3 py-3">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${r.type === 'Lab' ? 'bg-blue-50 text-[#1E40AF]' : 'bg-teal-50 text-[#0F766E]'}`}>
                          {r.type}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-xs text-slate-600 max-w-xs">{r.details}</td>
                      <td className="px-3 py-3 text-xs font-semibold">{r.paymentMethod}</td>
                      <td className="px-3 py-3 text-right font-semibold">₹{r.amountPaid.toFixed(2)}</td>
                      <td className="px-3 py-3">{paidBadge}</td>
                    </tr>
                  ))
                )}
              </tbody>
              {allPayments.length > 0 && (
                <tfoot>
                  <tr className="bg-slate-50 font-bold text-slate-900">
                    <td colSpan={7} className="px-3 py-3 text-right text-xs">Overall Total Collected</td>
                    <td className="px-3 py-3 text-right">₹{overallTotal.toFixed(2)}</td>
                    <td />
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </div>
      )}

      {view === 'lab-accounts' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          {filterBar('Lab Accounts — collected lab payments')}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="text-left px-3 py-3">Patient Name</th>
                  <th className="text-left px-3 py-3">Doctor Name</th>
                  <th className="text-left px-3 py-3">Lab Test Name</th>
                  <th className="text-left px-3 py-3">Payment Method</th>
                  <th className="text-right px-3 py-3">Amount Paid</th>
                  <th className="text-left px-3 py-3">Payment Status</th>
                  <th className="text-left px-3 py-3">Payment Date</th>
                  <th className="text-left px-3 py-3">Payment Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {labRows.length === 0 ? (
                  <tr><td colSpan={8} className="px-5 py-8 text-center text-xs text-slate-400">No collected lab payments yet. Collect a payment from Lab Status (Ready for Collection) and it will appear here.</td></tr>
                ) : (
                  labRows.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50">
                      <td className="px-3 py-3 font-semibold text-slate-900">{r.patientName}</td>
                      <td className="px-3 py-3 text-xs text-slate-600">{r.doctorName}</td>
                      <td className="px-3 py-3 text-xs text-slate-600">{r.testName}</td>
                      <td className="px-3 py-3 text-xs font-semibold">{r.paymentMethod}</td>
                      <td className="px-3 py-3 text-right font-semibold">₹{r.amountPaid.toFixed(2)}</td>
                      <td className="px-3 py-3">{paidBadge}</td>
                      <td className="px-3 py-3 text-xs text-slate-500">{r.paymentDate}</td>
                      <td className="px-3 py-3 text-xs text-slate-500">{r.paymentTime}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {view === 'pharmacy-accounts' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          {filterBar('Pharmacy Accounts — collected pharmacy payments')}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="text-left px-3 py-3">Patient Name</th>
                  <th className="text-left px-3 py-3">Doctor Name</th>
                  <th className="text-left px-3 py-3">Medicines / Prescription Details</th>
                  <th className="text-left px-3 py-3">Payment Method</th>
                  <th className="text-right px-3 py-3">Amount Paid</th>
                  <th className="text-left px-3 py-3">Payment Status</th>
                  <th className="text-left px-3 py-3">Payment Date</th>
                  <th className="text-left px-3 py-3">Payment Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pharmacyRows.length === 0 ? (
                  <tr><td colSpan={8} className="px-5 py-8 text-center text-xs text-slate-400">No collected pharmacy payments yet.</td></tr>
                ) : (
                  pharmacyRows.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50">
                      <td className="px-3 py-3 font-semibold text-slate-900">{r.patientName}</td>
                      <td className="px-3 py-3 text-xs text-slate-600">{r.doctorName}</td>
                      <td className="px-3 py-3 text-xs text-slate-600 max-w-xs">{r.medicines}</td>
                      <td className="px-3 py-3 text-xs font-semibold">{r.paymentMethod}</td>
                      <td className="px-3 py-3 text-right font-semibold">₹{r.amountPaid.toFixed(2)}</td>
                      <td className="px-3 py-3">{paidBadge}</td>
                      <td className="px-3 py-3 text-xs text-slate-500">{r.paymentDate}</td>
                      <td className="px-3 py-3 text-xs text-slate-500">{r.paymentTime}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
