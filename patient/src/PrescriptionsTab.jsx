import React, { useState } from 'react';
import { Pill, FlaskConical, Calendar, ChevronDown, ChevronUp } from 'lucide-react';
import { useClinic } from './ClinicContext';
import FollowUpReminder from './FollowUpReminder';

export default function PrescriptionsTab({ t, onRebook }) {
  const { prescriptions, labOrders, activePatientToken } = useClinic();
  const [showDetails, setShowDetails] = useState(false);

  const activeRx =
    prescriptions.find((r) => r.token === activePatientToken) || null;
  const activeLabs = activeRx
    ? labOrders.filter((l) => l.token === activeRx.token)
    : labOrders.slice(0, 2);
  const previousRx = prescriptions.filter((r) => !activeRx || r.id !== activeRx.id);

  return (
    <div className="p-4 sm:p-6 space-y-5 max-w-4xl mx-auto">
      <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">{t.tabRx}</h1>

      <FollowUpReminder t={t} onRebook={onRebook} />

      {/* Active Prescription — compact */}
      {activeRx ? (
        <section className="bg-white rounded-3xl border border-emerald-200 p-5 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">
                Active Prescription
              </div>
              <div className="text-base font-extrabold text-slate-900 mt-0.5">
                {activeRx.doctorName}
              </div>
              {activeRx.diagnosis && (
                <div className="text-xs text-slate-600 mt-1">
                  <strong>Diagnosis:</strong> {activeRx.diagnosis}
                </div>
              )}
              <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-1">
                <Calendar className="w-3.5 h-3.5" /> {activeRx.sentAt || ''}
              </div>
            </div>
            <span className="font-mono text-sm font-extrabold bg-emerald-50 border border-emerald-200 text-emerald-800 px-3 py-1 rounded-xl shrink-0">
              {activeRx.token}
            </span>
          </div>

          {/* Compact lab names only — no Pending/Ready labels here */}
          {activeLabs.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {activeLabs.map((lab) => (
                <span
                  key={lab.id}
                  className="inline-flex items-center gap-1 text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-100 px-2 py-1 rounded-full"
                >
                  <FlaskConical className="w-3 h-3" /> {lab.testName}
                </span>
              ))}
            </div>
          )}

          <button
            onClick={() => setShowDetails((s) => !s)}
            className="mt-4 w-full bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 font-bold py-2.5 rounded-xl text-sm flex items-center justify-center gap-2 transition-colors"
          >
            {showDetails ? 'Hide Details' : 'View Details'}
            {showDetails ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {showDetails && (
            <div className="mt-4 space-y-4 border-t border-emerald-100 pt-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
                  <Pill className="w-4 h-4 text-emerald-600" /> {t.prescribedMeds}
                </div>
                {(activeRx.items || []).length === 0 ? (
                  <p className="text-sm text-slate-400">No medicines prescribed for this visit.</p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {(activeRx.items || []).map((med, i) => (
                      <div key={i} className="py-2.5 flex items-center justify-between gap-3">
                        <div>
                          <div className="font-bold text-sm text-slate-900">{med.name}</div>
                          <div className="text-xs text-slate-500">
                            Dose: <strong>{med.dose}</strong> · {med.days}
                          </div>
                        </div>
                        <span className="text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-100 px-2.5 py-1 rounded-xl shrink-0">
                          Qty {med.qty}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {activeLabs.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
                    <FlaskConical className="w-4 h-4 text-emerald-600" /> Laboratory Tests
                  </div>
                  <div className="space-y-2">
                    {activeLabs.map((lab) => (
                      <div key={lab.id} className="flex items-center justify-between gap-3 text-sm bg-emerald-50/60 border border-emerald-100 rounded-xl px-3.5 py-2.5">
                        <div>
                          <div className="font-bold text-slate-900">{lab.testName}</div>
                          <div className="text-xs text-slate-500">
                            {lab.category} · Ordered by {lab.orderedBy} at {lab.orderedAt}
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="font-bold text-slate-900">₹{lab.amount}</div>
                          <div className="text-[11px] text-slate-500">{lab.status}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      ) : (
        <section className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm text-sm text-slate-500">
          No active prescription yet. Your active prescription will appear here after your consultation.
        </section>
      )}

      {/* Previous / Expired Visit Summary */}
      <section className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm">
        <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-3">
          Expired / Previous Visit Summary
        </h2>
        {previousRx.length === 0 ? (
          <p className="text-sm text-slate-400">No previous prescriptions found.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {previousRx.map((rx) => (
              <div key={rx.id} className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-slate-900 truncate">{rx.doctorName || 'Doctor'}</span>
                    <span className="font-mono text-xs font-bold text-emerald-700">{rx.token}</span>
                  </div>
                  <div className="text-xs text-slate-500 truncate">
                    {rx.diagnosis || 'General Consultation'} · {(rx.items || []).length} medicine(s)
                    {(rx.testsOrdered || []).length > 0 ? ` · ${(rx.testsOrdered || []).length} lab test(s)` : ''}
                  </div>
                </div>
                <span className="text-xs text-slate-400 shrink-0">{rx.sentAt || ''}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
