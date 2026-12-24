import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useClinic } from './ClinicContext';
import { deriveMilestones } from './milestones';
import { MilestoneTimeline } from './MilestonesTab';

// Persistent floating Live Queue tracker (Swiggy-style order tracking).
// Shown only while the patient's token is in an active queue state
// ('waiting' | 'consulting'); completed / no-show / cancelled visits
// hide it. All data comes from the existing clinic store — the same
// deriveMilestones() sequence powers My Queue and this tracker.
const ACTIVE_STATUSES = ['waiting', 'consulting'];

export default function LiveQueueTracker({ t, lang }) {
  const {
    queue,
    clinics,
    prescriptions,
    labOrders,
    activePatientToken,
    patientClinicId,
  } = useClinic();
  const [open, setOpen] = useState(false);

  const entry = queue.find((q) => q.token === activePatientToken) || null;
  const isActive = Boolean(entry && ACTIVE_STATUSES.includes(entry.status));

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  if (!isActive) return null;

  const clinic =
    clinics.find((c) => c.id === patientClinicId) ||
    clinics.find((c) => c.id === entry.clinicId) ||
    clinics.find((c) => c.doctors?.some((d) => d.id === entry.doctorId || d.name === entry.doctorName)) ||
    clinics[0];
  const clinicName = clinic ? (lang === 'ta' ? clinic.nameTa || clinic.name : clinic.name) : null;

  const stages = deriveMilestones(entry, prescriptions, labOrders);
  const activeStage = stages.find((s) => s.state === 'active') || null;
  const currentLabel = activeStage?.label || entry.status;

  return (
    <>
      {/* ── Compact LIVE capsule (fixed above the bottom nav, right side) ── */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label={`${t.yourLiveQueue || 'Your Live Queue'} — ${entry.token}`}
        className="fixed z-[90] right-3 bottom-[calc(5rem+env(safe-area-inset-bottom))] md:right-4 md:bottom-4 inline-flex flex-col items-start gap-0.5 max-w-[calc(40vw-1rem)] md:max-w-none whitespace-nowrap rounded-full bg-slate-900/95 backdrop-blur border border-emerald-400/40 shadow-[0_0_18px_rgba(16,185,129,0.45)] pl-3 pr-3.5 py-2 text-white transition-transform hover:-translate-y-0.5 animate-page"
      >
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse shrink-0" aria-hidden="true" />
          <span className="text-[10px] font-extrabold tracking-widest text-red-400 shrink-0">LIVE</span>
          <span className="text-[11px] font-extrabold tracking-wide truncate">
            TOKEN {String(entry.token).replace(/^#/, '')}
          </span>
        </span>
        <span className="ml-3.5 text-[9px] font-bold tracking-wide text-emerald-300/90 leading-tight">
          {t.viewLiveTracking || 'View Live Tracking'} →
        </span>
      </button>

      {/* ── Expanded tracking view (overlay, same page/scroll) ────────── */}
      {open && (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center">
          <button
            type="button"
            aria-label={t.closeLabel || 'Close'}
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-slate-900/55 backdrop-blur-sm cursor-default"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label={t.liveTrackingTitle || 'Live Tracking'}
            className="relative bg-white w-full sm:max-w-md max-h-[92dvh] sm:max-h-[88dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl shadow-2xl animate-page"
          >
            <div className="sticky top-0 z-10 bg-white border-b border-slate-100 px-5 py-4 flex items-start justify-between gap-3 rounded-t-3xl">
              <div className="min-w-0">
                <h2 className="text-[17px] font-extrabold text-slate-900">
                  {t.liveTrackingTitle || 'Live Tracking'}
                </h2>
                <p className="text-[12px] text-slate-500 truncate mt-0.5">
                  {t.yourLiveQueue || 'Your Live Queue'} · Token {entry.token}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t.closeLabel || 'Close'}
                className="w-10 h-10 min-h-[40px] rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-5 py-4 pb-6">
              <div className="bg-teal-50/70 border border-teal-100 rounded-2xl p-4 space-y-1.5">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-extrabold text-[15px] text-slate-900">Token {entry.token}</span>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-[#0E8C7C] text-white shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                    {currentLabel}
                  </span>
                </div>
                <p className="text-[13px] text-slate-700 break-words">{entry.doctorName}</p>
                {clinicName && (
                  <p className="text-[12px] text-slate-500 break-words">{clinicName} – Coimbatore</p>
                )}
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#0B6B5E]">
                  {t.currentStatusLabel || 'Current Status'}: {currentLabel}
                </p>
              </div>

              <div className="mt-5">
                <MilestoneTimeline entry={entry} prescriptions={prescriptions} labOrders={labOrders} />
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                className="mt-5 w-full min-h-[48px] inline-flex items-center justify-center rounded-xl border border-[#0E8C7C] text-[#0B6B5E] text-sm font-extrabold hover:bg-teal-50"
              >
                {t.closeLabel || 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
