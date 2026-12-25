import React, { useState } from 'react';
import { Calendar, CheckCircle2, Clock, ChevronRight } from 'lucide-react';
import { useClinic } from './ClinicContext';

const cardCls = 'bg-white rounded-2xl shadow-sm border border-slate-100 p-3.5 sm:p-5';

export default function PrescriptionsTab({ t, onRebook }) {
  const { prescriptions, labOrders, activePatientToken, clinics } = useClinic();
  const [expandedRxId, setExpandedRxId] = useState(null);

  const activeRx =
    prescriptions.find((r) => r.token === activePatientToken) || null;
  const activeLabs = activeRx
    ? labOrders.filter((l) => l.token === activeRx.token)
    : labOrders.slice(0, 2);
  const previousRx = prescriptions.filter((r) => !activeRx || r.id !== activeRx.id);

  const clinicForRx = (rx) =>
    clinics.find((c) => c.doctors?.some((d) => d.name === rx.doctorName)) || null;

  const labBadge = (lab) => {
    const ready = lab.status === 'Ready';
    return (
      <span
        className={`inline-flex items-center gap-1 max-w-full text-left whitespace-normal break-words text-[11px] font-extrabold px-2.5 py-1 rounded-full shrink-0 ${
          ready ? 'bg-teal-50 text-[#0B6B5E] border border-teal-100' : 'bg-amber-50 text-[#D97706] border border-amber-200'
        }`}
      >
        {ready ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
        {ready ? `${t.ready} — ${t.collectFromLab}` : t.pending}
      </span>
    );
  };

  const medLine = (med) => {
    const parts = [];
    if (med.qty) parts.push(`${med.qty} tabs`);
    if (med.days) parts.push(String(med.days));
    if (med.dose) parts.push(String(med.dose));
    return parts.join(', ');
  };

  return (
    <div className="px-3 py-3 sm:p-6 space-y-4 sm:space-y-5 max-w-xl mx-auto min-w-0">
      <h1 className="text-base sm:text-lg font-extrabold text-slate-900">{t.tabRx}</h1>

      {/* Active prescription — medicines list (Screen 4) */}
      {activeRx ? (
        <section className={cardCls}>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#0B6B5E]">
                {t.activeVisitCard || 'Active Visit'}
              </div>
              <div className="text-[15px] font-extrabold text-slate-900 mt-0.5">{activeRx.doctorName}</div>
              {clinicForRx(activeRx) && (
                <div className="text-[13px] text-slate-500 truncate">
                  {clinicForRx(activeRx).name} - Coimbatore
                </div>
              )}
              {activeRx.diagnosis && (
                <div className="text-[13px] text-slate-600 mt-1 break-words">
                  <strong>Diagnosis:</strong> {activeRx.diagnosis}
                </div>
              )}
              <div className="flex items-center gap-1.5 text-[12px] text-slate-400 mt-1">
                <Calendar className="w-3.5 h-3.5" /> {activeRx.sentAt || ''}
              </div>
            </div>
            <span className="font-mono text-sm font-extrabold bg-teal-50 border border-teal-100 text-[#0B6B5E] px-2.5 py-1 rounded-lg shrink-0">
              {activeRx.token}
            </span>
          </div>

          <h2 className="text-[15px] font-extrabold text-slate-900 mt-5">
            {t.prescribedMeds}
          </h2>
          {(activeRx.items || []).length === 0 ? (
            <p className="text-sm text-slate-400 mt-1">No medicines prescribed for this visit.</p>
          ) : (
            <ul className="mt-2 space-y-2.5">
              {(activeRx.items || []).map((med, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-slate-700 shrink-0" aria-hidden="true" />
                  <span className="min-w-0">
                    <span className="block font-bold text-[14px] text-slate-900 break-words">{med.name}</span>
                    <span className="block text-[12px] text-slate-500">
                      {medLine(med)}
                      {med.notes ? ` · ${med.notes}` : ''}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          )}

          {activeLabs.length > 0 && (
            <div className="mt-5 pt-4 border-t border-slate-100">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-2">
                {t.labStatus}
              </div>
              <div className="space-y-2">
                {activeLabs.map((lab) => (
                  <div
                    key={lab.id}
                    className="flex flex-col gap-2 min-[560px]:flex-row min-[560px]:items-center min-[560px]:justify-between bg-[#F8FAFC] border border-slate-100 rounded-xl px-3.5 py-3"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-[14px] text-slate-900 break-words">{lab.testName}</div>
                      <div className="text-[12px] text-slate-500 break-words">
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
        <section className={`${cardCls} text-sm text-slate-500`}>
          No active prescription yet. Your active prescription will appear here after your consultation.
        </section>
      )}

      {/* Previous Visit History (Screen 4) */}
      <section>
        <h2 className="text-[15px] font-extrabold text-slate-900 px-0.5">
          {t.previousVisitHistory || 'Previous Visit History'}
        </h2>
        {previousRx.length === 0 ? (
          <p className="text-sm text-slate-400 pt-2 px-0.5">No previous prescriptions found.</p>
        ) : (
          <div className="space-y-2.5 mt-3">
            {previousRx.map((rx) => {
              const clinic = clinicForRx(rx);
              const expanded = expandedRxId === rx.id;
              return (
                <div key={rx.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-3.5">
                  <div className="flex flex-col gap-3 min-[480px]:flex-row min-[480px]:items-start min-[480px]:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-[14px] text-slate-900 break-words">
                        {clinic ? `${clinic.name} - Coimbatore` : rx.doctorName}
                      </div>
                      <div className="text-[12px] text-slate-500 break-words">
                        {rx.doctorName}
                        {rx.diagnosis ? ` · ${rx.diagnosis}` : ''}
                      </div>
                      <div className="text-[12px] text-slate-400 break-words">
                        Token <span className="font-mono font-bold text-[#0B6B5E]">{rx.token}</span>
                        {rx.sentAt ? ` · ${rx.sentAt}` : ''} · {(rx.items || []).length} medicine(s)
                      </div>
                    </div>
                    <button
                      onClick={() => setExpandedRxId(expanded ? null : rx.id)}
                      aria-expanded={expanded}
                      className="w-full min-[480px]:w-auto shrink-0 inline-flex items-center justify-center gap-1 min-h-[44px] px-3 text-center rounded-lg border border-[#0E8C7C] text-[#0B6B5E] text-[12px] font-extrabold hover:bg-teal-50"
                    >
                      <span className="min-w-0 break-words">{expanded ? t.hidePrescription || 'Hide' : t.viewPrescription || 'View Prescription'}</span>
                      <ChevronRight className={`w-4 h-4 shrink-0 transition-transform ${expanded ? 'rotate-90' : ''}`} />
                    </button>
                  </div>
                  {expanded && (
                    <ul className="mt-3 pt-3 border-t border-slate-100 space-y-1.5 animate-page">
                      {(rx.items || []).map((med, i) => (
                        <li key={i} className="flex items-start gap-2 text-[13px]">
                          <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-slate-700 shrink-0" aria-hidden="true" />
                          <span className="min-w-0">
                            <strong className="text-slate-800 break-words">{med.name}</strong>{' '}
                            <span className="text-slate-500">{medLine(med)}{med.notes ? ` · ${med.notes}` : ''}</span>
                          </span>
                        </li>
                      ))}
                      {(rx.testsOrdered || []).length > 0 && (
                        <li className="text-[12px] text-slate-500 pl-3.5">
                          Lab tests: {(rx.testsOrdered || []).join(', ')}
                        </li>
                      )}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
