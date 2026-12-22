import React, { useMemo } from 'react';
import { CalendarCheck, RotateCw, BellRing } from 'lucide-react';
import { useClinic } from './ClinicContext';

// Follow-up reminder from the doctor's Next Visit Date (set during
// consultation via completeAndNext -> queue entry nextVisitDate).
// Shows the next upcoming follow-up for this patient, if any.
export default function FollowUpReminder({ t, onRebook }) {
  const { queue, clinics, patientProfile } = useClinic();

  const reminder = useMemo(() => {
    const name = (patientProfile.name || '').trim().toLowerCase();
    const phone = (patientProfile.phone || '').replace(/\s/g, '');
    const matches = queue.filter(
      (q) =>
        q.status === 'completed' &&
        q.nextVisitDate &&
        ((name && (q.name || '').trim().toLowerCase() === name) ||
          (phone && (q.phone || '').replace(/\s/g, '') === phone))
    );
    if (!matches.length) return null;
    const today = new Date().toISOString().slice(0, 10);
    const upcoming = matches
      .filter((q) => q.nextVisitDate >= today)
      .sort((a, b) => a.nextVisitDate.localeCompare(b.nextVisitDate));
    const chosen = upcoming[0] || matches[matches.length - 1];
    const clinic =
      clinics.find((c) => c.doctors?.some((d) => d.id === chosen.doctorId)) || clinics[0];
    return { entry: chosen, clinic };
  }, [queue, clinics, patientProfile]);

  if (!reminder) return null;
  const { entry, clinic } = reminder;

  return (
    <section className="bg-emerald-50 rounded-3xl border border-emerald-200 p-5 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-white text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-100">
          <BellRing className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">
            {t.followUpTitle || 'Follow-up Reminder'}
          </div>
          <div className="font-extrabold text-slate-900 mt-0.5">{clinic?.name}</div>
          <div className="text-sm text-slate-600">{entry.doctorName}</div>
          <div className="flex items-center gap-1.5 text-xs text-emerald-800 font-bold mt-1">
            <CalendarCheck className="w-3.5 h-3.5" />
            {t.followUpDue || 'Follow-up due'}: {entry.nextVisitDate}
          </div>
        </div>
        <button
          onClick={() => onRebook?.(clinic?.id, entry.doctorId)}
          className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3.5 py-2.5 rounded-xl shrink-0 transition-colors"
        >
          <RotateCw className="w-3.5 h-3.5" /> {t.rebook || 'Rebook'}
        </button>
      </div>
    </section>
  );
}
