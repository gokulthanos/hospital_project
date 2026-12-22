import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FlaskConical, LogOut, Radio } from 'lucide-react';
import { useClinic } from './ClinicContext';
import LabStatusTab from './LabStatusTab';
import LabPaymentPopup from './LabPaymentPopup';
import { CLINIC_INFO } from './seedData';

// Lab / Front Desk workspace (role: 'lab').
// Focused access only: Lab Status queue + payment collection, and a
// READ-ONLY view of today's live tokens. No Admin settings, Doctor Rx
// editing, or Pharmacy inventory controls are exposed here.
export default function LabDeskWorkspace() {
  const navigate = useNavigate();
  const { authUser, logout, labOrders, queue, setLabReportStatus, showLabPaymentPopup } = useClinic();

  const pendingLabsCount = labOrders.filter((l) => l.status === 'Pending').length;
  const liveTokens = queue.filter((q) => q.status === 'waiting' || q.status === 'consulting');

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  return (
    <div className="animate-page min-h-screen bg-slate-50">
      <header className="bg-[#0F766E] text-white px-4 sm:px-6 py-3 flex items-center justify-between gap-3 sticky top-0 z-30 shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-white text-[#0F766E] flex items-center justify-center shadow">
            <FlaskConical className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm sm:text-base font-extrabold tracking-tight leading-none">
              Lab / Front Desk — {CLINIC_INFO.name}
            </div>
            <div className="text-[11px] text-teal-100 mt-0.5">
              {authUser?.name || 'Lab Desk'} · {CLINIC_INFO.branch}
            </div>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-white text-[#0F766E] hover:bg-teal-50"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </header>

      <main className="p-4 sm:p-6 space-y-5 max-w-6xl mx-auto">
        <LabStatusTab
          labOrders={labOrders}
          pendingLabsCount={pendingLabsCount}
          setLabReportStatus={setLabReportStatus}
          showLabPaymentPopup={showLabPaymentPopup}
        />

        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
            <Radio className="w-4 h-4 text-[#0F766E]" />
            <h2 className="text-sm font-bold text-slate-900">Today&apos;s Live Tokens</h2>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-50 border border-teal-200 text-[#0F766E]">
              READ-ONLY
            </span>
            <span className="ml-auto text-xs text-slate-400">{liveTokens.length} live</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="text-left px-5 py-3">Token</th>
                  <th className="text-left px-3 py-3">Patient</th>
                  <th className="text-left px-3 py-3">Doctor</th>
                  <th className="text-center px-3 py-3">Status</th>
                  <th className="text-left px-5 py-3">Arrival</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {liveTokens.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-8 text-center text-xs text-slate-400">
                      No live tokens right now.
                    </td>
                  </tr>
                ) : (
                  liveTokens.map((q) => (
                    <tr key={q.id} className="hover:bg-slate-50">
                      <td className="px-5 py-3 font-mono font-bold text-[#0F766E]">{q.token}</td>
                      <td className="px-3 py-3 font-semibold text-slate-900">{q.name}</td>
                      <td className="px-3 py-3 text-xs text-slate-600">{q.doctorName}</td>
                      <td className="px-3 py-3 text-center">
                        <span
                          className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                            q.status === 'consulting'
                              ? 'bg-blue-100 text-[#1E40AF]'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}
                        >
                          {q.status}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        {q.desk_arrived ? (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-100 text-[#0F766E]">ARRIVED</span>
                        ) : q.is_near ? (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">ON MY WAY</span>
                        ) : (
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">—</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      <LabPaymentPopup />
    </div>
  );
}
