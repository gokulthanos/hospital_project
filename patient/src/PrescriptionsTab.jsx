import React, { useState } from 'react';
import { Pill, FlaskConical, Calendar, ChevronDown, ChevronUp, CheckCircle2, Clock } from 'lucide-react';
import { useClinic } from './ClinicContext';
import FollowUpReminder from './FollowUpReminder';

const cardCls = 'bg-white rounded-2xl shadow-sm border border-slate-100 p-4 sm:p-6';

export default function PrescriptionsTab({ t, onRebook }) {
  const { prescriptions, labOrders, activePatientToken, clinics } = useClinic();
  const [showPrevious, setShowPrevious] = useState(false);

  const activeRx =
    prescriptions.find((r) => r.token === activePatientToken) || null;
  const activeLabs = activeRx
    ? labOrders.filter((l) => l.token === activeRx.token)
    : labOrders.slice(0, 2);
  const previousRx = prescriptions.filter((r) => !activeRx || r.id !== activeRx.id);

  const activeClinic = activeRx
    ? clinics.find((c) => c.doctors?.some((d) => d.name === activeRx.doctorName)) || null
    : null;

  const labBadge = (lab) => {
    const ready = lab.status === 'Ready';
    return (
      <span
        className={`inline-flex items-center gap-1 max-w-full text-left whitespace-normal break-words text-xs font-extrabold px-2.5 py-1 rounded-full shrink-0 ${
          ready ? 'bg-teal-50 text-[#0F766E] border border-teal-100' : 'bg-amber-50 text-[#D97706] border border-amber-200'
        }`}
      >
        {ready ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
        {ready ? `${t.ready} — ${t.collectFromLab}` : t.pending}
      </span>
    );
  };

  return (
    <div className="px-3 py-4 sm:p-6 space-y-5 max-w-4xl mx-auto min-w-0">
      <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">{t.tabRx}</h1>

      {/* Active Visit Card */}
      {activeRx ? (
        <section className={cardCls}>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#0F766E]">
                {t.activeVisitCard || 'Active Visit'}
              </div>
              <div className="text-lg font-extrabold text-slate-900 mt-0.5">
                {activeRx.doctorName}
              </div>
              {activeClinic && (
                <div className="text-base text-slate-600 truncate">{activeClinic.name}</div>
              )}
              {activeRx.diagnosis && (
                <div className="text-sm text-slate-600 mt-1">
                  <strong>Diagnosis:</strong> {activeRx.diagnosis}
                </div>
              )}
              <div className="flex items-center gap-1.5 text-sm text-slate-400 mt-1">
                <Calendar className="w-4 h-4" /> {activeRx.sentAt || ''}
              </div>
            </div>
            <span className="font-mono text-base font-extrabold bg-teal-50 border border-teal-100 text-[#0F766E] px-3 py-1.5 rounded-xl shrink-0">
              {activeRx.token}
            </span>
          </div>

          {/* Medicines — always visible */}
          <div className="mt-5 pt-4 border-t border-slate-100">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
              <Pill className="w-5 h-5 text-[#0F766E]" /> {t.prescribedMeds}
            </div>
            {(activeRx.items || []).length === 0 ? (
              <p className="text-base text-slate-400">No medicines prescribed for this visit.</p>
            ) : (
              <div className="space-y-2">
                {(activeRx.items || []).map((med, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between gap-3 bg-[#F8FAFC] border border-slate-100 rounded-2xl px-4 py-3"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-base text-slate-900 break-words">{med.name}</div>
                      <div className="text-sm text-slate-500">
                        Dose: <strong>{med.dose}</strong> · {med.days}
                      </div>
                    </div>
                    <span className="text-sm font-bold bg-white text-[#0F766E] border border-teal-100 px-2.5 py-1 rounded-xl shrink-0">
                      Qty {med.qty}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Lab Status — directly below medicines */}
          {activeLabs.length > 0 && (
            <div className="mt-5 pt-4 border-t border-slate-100">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
                <FlaskConical className="w-5 h-5 text-[#0F766E]" /> {t.labStatus}
              </div>
              <div className="space-y-2">
                {activeLabs.map((lab) => (
                  <div
                    key={lab.id}
                    className="flex flex-col gap-2 min-[560px]:flex-row min-[560px]:items-center min-[560px]:justify-between bg-white border border-slate-100 rounded-2xl px-4 py-3"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-base text-slate-900 break-words">{lab.testName}</div>
                      <div className="text-sm text-slate-500 break-words">
                        {lab.category} · Ordered by {lab.orderedBy} at {lab.orderedAt} · ₹{lab.amount}
                      </div>
                    </div>
                    <span className="self-start min-[560px]:self-auto shrink-0">{labBadge(lab)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      ) : (
        <section className={`${cardCls} text-base text-slate-500`}>
          No active prescription yet. Your active prescription will appear here after your consultation.
        </section>
      )}

      {/* Follow-Up Reminder */}
      <FollowUpReminder t={t} onRebook={onRebook} />

      {/* Previous Prescriptions — collapsed accordion */}
      <section className={cardCls}>
        <button
          onClick={() => setShowPrevious((s) => !s)}
          aria-expanded={showPrevious}
          className="w-full min-h-[48px] flex items-center justify-between gap-3 text-left"
        >
          <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
            {t.previousPrescriptions || 'Previous Prescriptions'}
            {previousRx.length > 0 && <span className="ml-2 text-slate-400">({previousRx.length})</span>}
          </span>
          {showPrevious ? <ChevronUp className="w-5 h-5 text-[#0F766E] shrink-0" /> : <ChevronDown className="w-5 h-5 text-[#0F766E] shrink-0" />}
        </button>
        {showPrevious &&
          (previousRx.length === 0 ? (
            <p className="text-base text-slate-400 pt-2">No previous prescriptions found.</p>
          ) : (
            <div className="divide-y divide-slate-100 pt-2">
              {previousRx.map((rx) => (
                <div key={rx.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap min-w-0">
                      <span className="font-bold text-base text-slate-900 truncate min-w-0 max-w-full">{rx.doctorName || 'Doctor'}</span>
                      <span className="font-mono text-sm font-bold text-[#0F766E]">{rx.token}</span>
                    </div>
                    <div className="text-sm text-slate-500 truncate">
                      {rx.diagnosis || 'General Consultation'} · {(rx.items || []).length} medicine(s)
                      {(rx.testsOrdered || []).length > 0 ? ` · ${(rx.testsOrdered || []).length} lab test(s)` : ''}
                    </div>
                  </div>
                  <span className="text-sm text-slate-400 shrink-0">{rx.sentAt || ''}</span>
                </div>
              ))}
            </div>
          ))}
      </section>
    </div>
  );
}
