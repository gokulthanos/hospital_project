import React, { useMemo } from 'react';
import { CalendarCheck, RotateCw, BellRing, StickyNote } from 'lucide-react';
import { useClinic } from './ClinicContext';
import { phoneDigits } from './phone';

// Upcoming-visit reminders sourced from the doctor's own records:
// when the doctor completes a consultation in the Hospital app, the
// Next Visit Date + clinical note are saved on that patient's queue
// entry (completeAndNext) and the shared state syncs to this app.
// Entries are matched to the logged-in patient by patientId
// (PT-<last 6 digits of mobile>, stamped at token creation and
// consultation completion in both apps), falling back to the
// registered mobile numbers for legacy entries without an ID.
// Name alone never matches. No reminder data is fabricated here —
// with no matching record, callers can show an empty state.

function localDateString(d) {
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

function parseLocalDate(iso) {
  const [y, m, d] = String(iso || '').split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d); // local midnight — no UTC day shift
}

function patientIdFromPhone(phone) {
  const digits = phoneDigits(phone);
  return digits.length === 10 ? `PT-${digits.slice(-6)}` : null;
}

export default function FollowUpReminder({ t, onRebook, title, showEmpty = false }) {
  const { queue, clinics, patientProfile, patientClinicId } = useClinic();
  const lang = patientProfile.language || 'en';

  const reminders = useMemo(() => {
    const profilePhones = [
      patientProfile.phone,
      patientProfile.whatsappPhone,
      patientProfile.smsPhone,
    ]
      .map((p) => phoneDigits(p))
      .filter((p) => p.length === 10);
    const myPatientId =
      patientProfile.patientId ||
      (profilePhones.length ? `PT-${profilePhones[0].slice(-6)}` : null);

    const matches = (q) => {
      if (myPatientId && q.patientId) return q.patientId === myPatientId;
      const qPhone = phoneDigits(q.phone);
      return Boolean(qPhone && profilePhones.includes(qPhone));
    };

    return queue
      .filter((q) => q && q.status === 'completed' && q.nextVisitDate && matches(q))
      .sort((a, b) => a.nextVisitDate.localeCompare(b.nextVisitDate))
      .map((entry) => {
        const clinic =
          clinics.find((c) => c.id === entry.clinicId) ||
          clinics.find((c) => c.id === patientClinicId && entry.doctorId && c.doctors?.some((d) => d.id === entry.doctorId)) ||
          clinics.find((c) => c.doctors?.some((d) => d.id === entry.doctorId)) ||
          clinics[0];
        return { entry, clinic };
      });
  }, [queue, clinics, patientProfile, patientClinicId]);

  const heading = title || t.nextVisitTitle || t.followUpTitle || 'Your Next Visit';

  if (!reminders.length) {
    if (!showEmpty) return null;
    return (
      <section className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 sm:p-5" aria-live="polite">
        <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0F766E]">
          <BellRing className="w-4 h-4" />
          {heading}
        </div>
        <p className="text-base text-slate-500 mt-2">{t.noUpcomingVisits || 'No upcoming follow-up visits.'}</p>
      </section>
    );
  }

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const relativeLabel = (iso) => {
    const date = parseLocalDate(iso);
    if (!date) return { text: '', urgent: false };
    const diffDays = Math.round((date.getTime() - todayStart.getTime()) / 86400000);
    if (diffDays < 0) return { text: t.overdue || 'Overdue', urgent: true };
    if (diffDays === 0) return { text: t.dueToday || 'Today', urgent: true };
    if (diffDays === 1) return { text: t.dueTomorrow || 'Tomorrow', urgent: false };
    return {
      text: `${diffDays} ${diffDays === 1 ? t.dayRemaining || 'Day Remaining' : t.daysRemaining || 'Days Remaining'}`,
      urgent: false,
    };
  };

  return (
    <section className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 sm:p-5" aria-live="polite">
      <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0F766E]">
        <BellRing className="w-4 h-4" />
        {heading}
      </div>

      <div className="divide-y divide-slate-100">
        {reminders.map(({ entry, clinic }) => {
          const visitDate = parseLocalDate(entry.nextVisitDate);
          const dateLabel = visitDate
            ? visitDate.toLocaleDateString('en-IN', {
                weekday: 'short',
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              })
            : entry.nextVisitDate;
          const rel = relativeLabel(entry.nextVisitDate);
          const areaLabel = clinic
            ? `${lang === 'ta' ? clinic.areaTa || clinic.area : clinic.area}, Coimbatore`
            : '';
          return (
            <div key={entry.id} className="flex flex-col min-[480px]:flex-row items-start gap-3 py-4 first:pt-3 last:pb-0">
              <div className="flex-1 min-w-0">
                <div className="font-extrabold text-base text-slate-900 break-words">
                  {lang === 'ta' ? clinic?.nameTa || clinic?.name : clinic?.name}
                </div>
                {areaLabel && <div className="text-sm text-slate-500 break-words">{areaLabel}</div>}
                <div className="text-base text-slate-600 break-words">{entry.doctorName}</div>
                <div className="flex flex-wrap items-center gap-1.5 text-sm text-[#0F766E] font-bold mt-1">
                  <CalendarCheck className="w-4 h-4 shrink-0" />
                  <span>
                    {t.nextVisitOn || t.followUpDue || 'Next Visit Date'}: {dateLabel}
                  </span>
                </div>
                {entry.notes?.trim() && (
                  <div className="flex items-start gap-1.5 text-sm text-slate-600 mt-1.5">
                    <StickyNote className="w-4 h-4 shrink-0 mt-0.5 text-slate-400" />
                    <span className="break-words">{entry.notes}</span>
                  </div>
                )}
              </div>
              <div className="flex flex-col items-stretch gap-2 w-full min-[480px]:w-auto shrink-0">
                <span
                  className={`inline-flex items-center justify-center text-xs font-extrabold px-2.5 py-1 rounded-full ${
                    rel.urgent
                      ? 'bg-amber-50 text-[#D97706] border border-amber-200'
                      : 'bg-teal-50 text-[#0F766E] border border-teal-100'
                  }`}
                >
                  {rel.text}
                </span>
                <button
                  onClick={() => onRebook?.(clinic?.id, entry.doctorId)}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[48px] bg-[#0E8C7C] hover:bg-[#0B6B5E] text-white text-sm font-extrabold uppercase tracking-wide px-4 rounded-xl shrink-0 transition-colors"
                >
                  <RotateCw className="w-4 h-4" /> {t.rebook || 'Rebook'} Appointment
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
