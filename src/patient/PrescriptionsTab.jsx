import React from 'react';
import { Pill, FlaskConical, Calendar, CheckCircle2, Clock } from 'lucide-react';
import { useClinic } from '../ClinicContext';

// V1 Scope: Shows prescribed medicines (qty, dose, duration) + Lab Status below.
// Intentionally omits pharmacy Preparing/Ready/Collected tracking in V1.
export default function PrescriptionsTab({ t }) {
  const { prescriptions, labOrders, activePatientToken } = useClinic();

  const activeRx =
    prescriptions.find((r) => r.token === activePatientToken) || prescriptions[0];

  return (
    <div className="p-4 sm:p-6 space-y-5">
      <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">{t.tabRx}</h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 space-y-4">
          {activeRx && (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="bg-teal-50 px-5 py-3.5 border-b border-teal-100 flex items-center justify-between">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#0F766E]">
                    {t.activeVisit}
                  </div>
                  <div className="text-base font-extrabold text-slate-900 mt-0.5">
                    {activeRx.doctorName}
                  </div>
                </div>
                <span className="font-mono text-sm font-extrabold bg-white border border-teal-200 text-[#0F766E] px-3 py-1 rounded-xl">
                  {activeRx.token}
                </span>
              </div>
              <div className="p-5 text-sm text-slate-700 space-y-1.5">
                <div>
                  <strong className="text-slate-900">Diagnosis:</strong> {activeRx.diagnosis}
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <Calendar className="w-4 h-4" />
                  21 Dec 2026 · Cauvery Clinic, Saravanampatti
                </div>
              </div>
            </div>
          )}

          {/* Prescribed Medicines (Qty, Dose, Duration only) */}
          <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-3">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-500">
              <Pill className="w-4 h-4 text-[#0F766E]" />
              {t.prescribedMeds}
            </div>
            <div className="divide-y divide-slate-100">
              {(activeRx?.items || []).map((med, i) => (
                <div key={i} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-extrabold text-base text-slate-900">{med.name}</div>
                    <div className="text-sm text-slate-600 mt-0.5">
                      Dose: <strong>{med.dose}</strong> · {med.days}
                    </div>
                  </div>
                  <span className="text-xs font-extrabold bg-slate-100 text-slate-800 px-3 py-1.5 rounded-xl shrink-0">
                    Qty {med.qty}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Lab Status */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-500">
            <FlaskConical className="w-4 h-4 text-[#0F766E]" />
            {t.labStatus}
          </div>
          <div className="space-y-2.5">
            {labOrders.slice(0, 2).map((lab) => {
              const ready = lab.status === 'Ready';
              return (
                <div
                  key={lab.id}
                  className={`p-3.5 rounded-2xl border ${
                    ready ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-extrabold text-sm text-slate-900">{lab.testName}</span>
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-extrabold px-2.5 py-0.5 rounded-full ${
                        ready ? 'bg-emerald-600 text-white' : 'bg-amber-500 text-white'
                      }`}
                    >
                      {ready ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                      {ready ? t.ready : t.pending}
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 mt-1">
                    {ready ? `${t.collectFromLab} #2` : `Ordered by ${lab.orderedBy} at ${lab.orderedAt}`}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
