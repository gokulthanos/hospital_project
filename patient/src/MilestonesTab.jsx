import React, { useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronUp, Clock, AlertCircle } from 'lucide-react';
import { useClinic } from './ClinicContext';
import { deriveMilestones, previousVisitsForPatient } from './milestones';

export function MilestoneTimeline({ entry, prescriptions, labOrders, compact = false }) {
  const stages = deriveMilestones(entry, prescriptions, labOrders);
  return (
    <ol className="space-y-0">
      {stages.map((s, i) => (
        <li key={s.label} className="flex gap-3.5">
          <div className="flex flex-col items-center">
            <div
              className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0 border-2 ${
                s.state === 'done'
                  ? 'bg-emerald-500 border-emerald-500 text-white'
                  : s.state === 'active'
                  ? 'bg-emerald-50 border-emerald-500 text-emerald-700 ring-4 ring-emerald-100'
                  : 'bg-white border-slate-200 text-slate-400'
              }`}
            >
              {s.state === 'done' ? <CheckCircle2 className="w-4 h-4" /> : i + 1}
            </div>
            {i < stages.length - 1 && (
              <div className={`w-0.5 ${compact ? 'h-5' : 'h-7'} ${s.state === 'done' ? 'bg-emerald-500' : 'bg-slate-200'}`} />
            )}
          </div>
          <div className="pt-1.5 pb-3">
            <div
              className={`text-sm ${
                s.state === 'active'
                  ? 'font-extrabold text-emerald-700'
                  : s.state === 'done'
                  ? 'font-semibold text-slate-800'
                  : 'font-medium text-slate-400'
              }`}
            >
              {s.label}
            </div>
            {s.note && <div className="text-xs text-slate-500 mt-0.5">{s.note}</div>}
            {s.state === 'active' && <div className="text-xs text-emerald-600">In progress</div>}
          </div>
        </li>
      ))}
    </ol>
  );
}

export default function MilestonesTab({ t }) {
  const { queue, prescriptions, labOrders, activePatientToken, patientProfile, clinics, patientClinicId } = useClinic();
  const [openToken, setOpenToken] = useState(null);

  const activeEntry = queue.find((q) => q.token === activePatientToken) || null;
  const clinic =
    clinics.find((c) => c.id === patientClinicId) ||
    clinics.find((c) => c.doctors?.some((d) => d.id === activeEntry?.doctorId)) ||
    clinics[0];
  const previous = previousVisitsForPatient(queue, patientProfile, activePatientToken);

  return (
    <div className="p-4 sm:p-6 space-y-5 max-w-4xl mx-auto">
      <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">Visit Milestones</h1>

      <section className="bg-white rounded-3xl border border-emerald-200 p-5 sm:p-6 shadow-sm">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-emerald-700 mb-1">
          Current Visit
        </h2>
        {activeEntry ? (
          <>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-700 mb-4">
              <span className="font-bold text-slate-900">{clinic?.name}</span>
              <span>{activeEntry.doctorName}</span>
              <span className="font-mono font-bold text-emerald-700">{activeEntry.token}</span>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                {activeEntry.status}
              </span>
              {activeEntry.checkInTime && (
                <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                  <Clock className="w-3.5 h-3.5" /> {activeEntry.checkInTime}
                </span>
              )}
            </div>
            <MilestoneTimeline entry={activeEntry} prescriptions={prescriptions} labOrders={labOrders} />
          </>
        ) : (
          <div className="text-center py-8">
            <AlertCircle className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-sm text-slate-500">
              No active visit. Join a live queue from Search to start tracking milestones.
            </p>
          </div>
        )}
      </section>

      <section className="bg-white rounded-3xl border border-emerald-100 p-5 sm:p-6 shadow-sm">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-emerald-700 mb-3">
          Previous Visit Milestones
        </h2>
        {previous.length === 0 ? (
          <p className="text-sm text-slate-400">No previous completed visits found for your profile yet.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {previous.map((v) => {
              const open = openToken === v.token;
              return (
                <div key={v.id || v.token} className="py-3">
                  <button
                    onClick={() => setOpenToken(open ? null : v.token)}
                    className="w-full flex items-center justify-between gap-3 text-left"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-slate-900 truncate">{v.doctorName || 'Clinic visit'}</div>
                      <div className="text-xs text-slate-500">
                        Token {v.token} · {v.completedAt || v.checkInTime || ''} · {v.status}
                      </div>
                    </div>
                    {open ? <ChevronUp className="w-4 h-4 text-emerald-600 shrink-0" /> : <ChevronDown className="w-4 h-4 text-emerald-600 shrink-0" />}
                  </button>
                  {open && (
                    <div className="mt-3 pl-2">
                      <MilestoneTimeline entry={v} prescriptions={prescriptions} labOrders={labOrders} compact />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
        <p className="text-xs text-slate-400 mt-3">
          Milestones are derived from your actual queue, prescription, lab and payment records.
        </p>
      </section>
    </div>
  );
}
