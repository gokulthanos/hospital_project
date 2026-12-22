import React from 'react';
import { DollarSign, CheckCircle2 } from 'lucide-react';

// Extracted from HospitalAdminDashboard (Lab Status section).
// Report Status (Pending / Ready for Collection) is edited here;
// payment is collected only once the report is Ready for Collection.
export default function LabStatusTab({ labOrders, pendingLabsCount, setLabReportStatus, showLabPaymentPopup }) {
  return (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Lab &amp; Diagnostics Status</h2>
                  <p className="text-xs text-slate-500">
                    Set Report Status to Ready for Collection to enable payment collection.
                  </p>
                </div>
                <span className="text-xs font-bold bg-amber-50 text-amber-800 px-3 py-1 rounded-full border border-amber-200">
                  {pendingLabsCount} Pending
                </span>
              </div>
              <div className="p-4">
                <div className="grid grid-cols-2 gap-2">
                  <select
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1E40AF]"
                  >
                    <option value="all">All Statuses</option>
                    <option value="Pending">Pending ({pendingLabsCount})</option>
                    <option value="Ready">Ready</option>
                  </select>
                  <select
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1E40AF]"
                  >
                    <option value="all">Payment Method</option>
                    <option value="UPI">UPI / QR Code</option>
                    <option value="Cash">Cash</option>
                    <option value="Card">Card</option>
                  </select>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="text-left px-5 py-3">Patient Name</th>
                      <th className="text-left px-3 py-3">Test Name</th>
                      <th className="text-left px-3 py-3">Delivered By</th>
                      <th className="text-right px-3 py-3">Fee</th>
                      <th className="text-left px-3 py-3">Report Status</th>
                      <th className="text-center px-5 py-3">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {labOrders.map((lab) => {
                      const isPaid = lab.paymentStatus === 'Paid';
                      const isReadyForCollection = lab.status === 'Ready';
                      const canCollect = isReadyForCollection && !isPaid;
                      return (
                        <tr key={lab.id} className="hover:bg-slate-50">
                          <td className="px-5 py-3 font-semibold text-slate-900">{lab.patientName}</td>
                          <td className="px-3 py-3">
                            <div className="font-medium text-slate-800">{lab.testName}</div>
                            <div className="text-[11px] text-slate-500">{lab.category} · {lab.orderedAt}</div>
                          </td>
                          <td className="px-3 py-3 text-xs text-slate-600">{lab.deliveredBy || lab.orderedBy}</td>
                          <td className="px-3 py-3 text-right font-semibold">₹{lab.amount}</td>
                          <td className="px-3 py-3 text-left">
                            <select
                              value={isReadyForCollection ? 'Ready for Collection' : 'Pending'}
                              disabled={isPaid}
                              onChange={(e) => setLabReportStatus(lab.id, e.target.value)}
                              className={`text-[11px] font-bold px-2 py-1.5 rounded-lg border focus:outline-none focus:ring-2 focus:ring-[#1E40AF] ${
                                isReadyForCollection
                                  ? 'bg-teal-50 text-[#0F766E] border-teal-200'
                                  : 'bg-amber-50 text-amber-800 border-amber-200'
                              } ${isPaid ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
                              title={isPaid ? 'Report already paid' : 'Edit report status'}
                            >
                              <option value="Pending">Pending</option>
                              <option value="Ready for Collection">Ready for Collection</option>
                            </select>
                          </td>
                          <td className="px-5 py-3 text-center">
                            {isPaid ? (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-700">
                                <CheckCircle2 className="w-3.5 h-3.5" /> Paid
                              </span>
                            ) : (
                              <button
                                disabled={!canCollect}
                                onClick={() => showLabPaymentPopup(lab.id)}
                                className={`inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-lg border ${
                                  canCollect
                                    ? 'border-teal-200 bg-teal-50 text-[#0F766E] hover:bg-teal-100'
                                    : 'border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed'
                                }`}
                                title={canCollect ? 'Collect payment' : 'Available only when report is Ready for Collection'}
                              >
                                <DollarSign className="w-3.5 h-3.5" /> Collect Payment
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
  );
}
