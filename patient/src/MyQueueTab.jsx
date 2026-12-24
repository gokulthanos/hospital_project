import React, { useState } from 'react';
import {
  Clock,
  Navigation,
  Users,
  CheckCircle2,
  Car,
  ExternalLink,
  AlertCircle,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useClinic } from './ClinicContext';
import { MilestoneTimeline } from './MilestonesTab';
import { deriveMilestones, previousVisitsForPatient } from './milestones';

const cardCls = 'bg-white rounded-2xl shadow-sm border border-slate-100 p-4 sm:p-6';

// Collapse the 9 real milestones into the horizontal 5-step summary.
// Each summary step is done when any of its underlying stages is done;
// it is active when it is the first not-done step.
function summarizeSteps(stages, labels) {
  const groups = [[0], [1], [2, 3], [4], [5, 6, 7, 8]];
  let activeAssigned = false;
  return groups.map((idxs, i) => {
    const done = idxs.some((j) => stages[j]?.state === 'done');
    let state = 'upcoming';
    if (done) state = 'done';
    else if (!activeAssigned) {
      state = 'active';
      activeAssigned = true;
    }
    return { label: labels[i] || `Step ${i + 1}`, state };
  });
}

export default function MyQueueTab({ t, lang }) {
  const {
    clinics,
    queue,
    prescriptions,
    labOrders,
    activePatientToken,
    patientClinicId,
    patientMarkOnMyWay,
    patientMarkImHere,
    setTravelMinutes,
    patientProfile,
    getDoctorQueueWithEta,
  } = useClinic();
  const [showFullTimeline, setShowFullTimeline] = useState(false);
  const [showPrevious, setShowPrevious] = useState(false);

  const clinic = clinics.find((c) => c.id === patientClinicId) || clinics[0];
  const myEntry = queue.find((q) => q.token === activePatientToken);
  const previous = previousVisitsForPatient(queue, patientProfile, activePatientToken);

  if (!activePatientToken) {
    return (
      <div className="px-3 py-4 sm:p-6 space-y-5 max-w-3xl mx-auto min-w-0">
        <section className={`${cardCls} text-center space-y-3 mt-6`}>
          <AlertCircle className="w-12 h-12 text-slate-300 mx-auto" />
          <h1 className="text-xl font-extrabold text-slate-800">No Active Token</h1>
          <p className="text-base text-slate-500">
            Open Search and tap <strong>{t.joinLiveQueue}</strong> to start tracking your live turn.
          </p>
        </section>
        <PreviousTokens previous={previous} t={t} open={showPrevious} onToggle={() => setShowPrevious((s) => !s)} />
      </div>
    );
  }

  const ordered = myEntry ? getDoctorQueueWithEta(myEntry.doctorId) : getDoctorQueueWithEta('doc-1');
  const liveItem = ordered.find((x) => x.token === activePatientToken);
  const peopleAhead = liveItem ? liveItem.position : 0;
  const etaRange = liveItem ? liveItem.etaRange : '—';
  const isNear = !!myEntry?.is_near;
  const deskArrived = !!myEntry?.desk_arrived;

  // Travel-aware leave-by: patient-confirmed travel estimate stored on
  // the token (no Maps API). leaveBy = now + max(0, ETA - travel).
  const etaMinutes =
    liveItem?.etaMins != null
      ? liveItem.etaMins
      : (() => {
          const m = String(etaRange).match(/\d+/);
          return m ? Number(m[0]) : 0;
        })();
  const travelMinutes = myEntry?.travelMinutes ?? clinic.travelMins ?? 15;
  const leaveBy = new Date(Date.now() + Math.max(0, etaMinutes - travelMinutes) * 60000);
  const leaveByLabel = leaveBy.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  const stages = deriveMilestones(myEntry, prescriptions, labOrders);
  const summarySteps = summarizeSteps(stages, t.steps || []);

  return (
    <div className="px-3 py-4 sm:p-6 space-y-5 max-w-5xl mx-auto min-w-0">
      {/* Hero Token Card */}
      <section className="bg-white rounded-2xl shadow-sm border-2 border-[#0F766E]/30 p-4 sm:p-6">
        <div className="flex items-center gap-2 mb-4">
          <span className="w-3 h-3 rounded-full bg-[#0F766E] animate-pulse shrink-0" />
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#0F766E]">
            {t.yourToken}
          </span>
          <span className="ml-auto text-xs font-bold bg-teal-50 text-[#0F766E] border border-teal-100 px-2.5 py-1 rounded-full capitalize">
            {myEntry?.status || 'waiting'}
          </span>
        </div>

        <div className="text-center sm:text-left">
          <div className="text-5xl sm:text-6xl font-black text-slate-900 tracking-tight break-words">{activePatientToken}</div>
          <div className="mt-2 text-base font-bold text-slate-900">
            {lang === 'ta' ? clinic.nameTa : clinic.name}
          </div>
          <div className="text-base text-slate-600">{myEntry?.doctorName || 'Doctor'}</div>
          {myEntry?.checkInTime && (
            <div className="text-sm text-slate-400 mt-1">Visit: {myEntry.checkInTime}</div>
          )}
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:gap-3">
          <div className="bg-[#F8FAFC] border border-slate-100 rounded-2xl p-3 sm:p-4 text-center min-w-0">
            <div className="flex flex-wrap items-center justify-center gap-1 text-xs text-[#0F766E] uppercase font-bold">
              <Users className="w-4 h-4 shrink-0" /> <span className="break-words">{t.peopleAhead}</span>
            </div>
            <div className="text-3xl font-extrabold mt-1 text-slate-900">{peopleAhead}</div>
          </div>
          <div className="bg-[#F8FAFC] border border-slate-100 rounded-2xl p-3 sm:p-4 text-center min-w-0">
            <div className="flex flex-wrap items-center justify-center gap-1 text-xs text-[#0F766E] uppercase font-bold">
              <Clock className="w-4 h-4 shrink-0" /> <span className="break-words">{t.liveEta}</span>
            </div>
            <div className="text-xl font-extrabold mt-1 leading-tight text-slate-900">{etaRange}</div>
          </div>
        </div>
      </section>

      {/* Travel-Aware Banner */}
      <section
        className={`rounded-2xl shadow-sm p-4 sm:p-5 border ${
          etaMinutes > travelMinutes ? 'bg-white border-slate-100' : 'bg-amber-50 border-amber-200'
        }`}
      >
        <div className="flex items-start gap-3">
          <div
            className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border ${
              etaMinutes > travelMinutes
                ? 'bg-teal-50 text-[#0F766E] border-teal-100'
                : 'bg-white text-[#D97706] border-amber-200'
            }`}
          >
            <Car className="w-6 h-6" />
          </div>
          <div className="flex-1 min-w-0 text-base">
            {etaMinutes > travelMinutes ? (
              <>
                <div className="font-extrabold text-slate-900">
                  {t.leaveHomeBy} {leaveByLabel} <span className="font-semibold text-slate-500">(about {travelMinutes} min travel)</span>
                </div>
                <div className="text-sm text-slate-500 mt-0.5">
                  {t.leaveHomeDesc} {patientProfile.area} · ETA {etaRange}
                </div>
              </>
            ) : (
              <>
                <div className="font-extrabold text-[#D97706] text-lg">{t.leaveNow}</div>
                <div className="text-sm text-amber-800 mt-0.5">
                  {t.leaveNowSub} · {t.travelBasedOn} ~{travelMinutes} min · ETA {etaRange}
                </div>
              </>
            )}
          </div>
        </div>
        <div className="mt-4">
          <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
            {t.travelTimeLabel}
          </div>
          <div className="flex flex-wrap gap-2">
            {[10, 15, 20, 30].map((mins) => (
              <button
                key={mins}
                onClick={() => setTravelMinutes(mins)}
                aria-pressed={travelMinutes === mins}
                className={`min-h-[48px] px-4 rounded-full text-sm font-bold border transition-all ${
                  travelMinutes === mins
                    ? 'bg-[#0F766E] text-white border-[#0F766E]'
                    : 'bg-white text-[#0F766E] border-slate-200 hover:bg-teal-50'
                }`}
              >
                {mins} min
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Two clear action buttons */}
      <section className="space-y-3">
        <div className="grid grid-cols-1 min-[480px]:grid-cols-2 gap-3">
          <button
            onClick={patientMarkOnMyWay}
            disabled={deskArrived}
            aria-pressed={isNear}
            className={`min-h-[56px] px-3 rounded-2xl font-extrabold text-base leading-tight flex items-center justify-center gap-2 transition-colors ${
              deskArrived
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                : isNear
                ? 'bg-[#D97706] text-white shadow-sm'
                : 'bg-amber-50 hover:bg-amber-100 text-[#D97706] border border-amber-200'
            }`}
          >
            <Car className="w-5 h-5 shrink-0" />
            <span className="min-w-0 break-words">{isNear ? `${t.onMyWay} ✓` : t.onMyWay}</span>
          </button>
          <button
            onClick={patientMarkImHere}
            className={`min-h-[56px] px-3 rounded-2xl font-extrabold text-base leading-tight flex items-center justify-center gap-2 transition-colors ${
              deskArrived
                ? 'bg-[#0F766E] text-white shadow-sm'
                : 'bg-white hover:bg-teal-50 text-[#0F766E] border border-teal-200'
            }`}
          >
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span className="min-w-0 break-words">{deskArrived ? t.arrivedConfirmed : t.imHere}</span>
          </button>
        </div>
        <p className="text-sm text-slate-500 text-center">
          {deskArrived
            ? 'Arrival confirmed at the desk.'
            : isNear
            ? 'You are marked ON MY WAY. Tap I\'m Here when you reach the clinic.'
            : 'Tap On My Way when you leave, and I\'m Here when you reach the clinic.'}
        </p>
        <a
          href={clinic.mapsUrl}
          target="_blank"
          rel="noreferrer"
          className="w-full min-h-[48px] flex items-center justify-center gap-2 px-4 rounded-2xl bg-white border border-slate-200 text-[#0F766E] text-base font-bold hover:bg-teal-50 shadow-sm"
        >
          <Navigation className="w-5 h-5" />
          {t.getDirections}
          <ExternalLink className="w-4 h-4" />
        </a>
      </section>

      {/* Live Visit Timeline (inline) */}
      <section className={cardCls}>
        <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#0F766E] mb-5">
          {t.milestoneTitle}
        </h2>

        {/* Horizontal 5-step summary */}
        <ol className="flex items-start" aria-label={t.milestoneTitle}>
          {summarySteps.map((step, i) => (
            <li key={step.label} className="flex-1 flex flex-col items-center text-center min-w-0 px-0.5">
              <div className="flex items-center w-full">
                <span className={`h-0.5 flex-1 ${i === 0 ? 'bg-transparent' : step.state === 'done' || summarySteps[i - 1]?.state === 'done' ? 'bg-[#0F766E]' : 'bg-slate-200'}`} />
                <span
                  className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-xs font-extrabold shrink-0 border-2 ${
                    step.state === 'done'
                      ? 'bg-[#0F766E] border-[#0F766E] text-white'
                      : step.state === 'active'
                      ? 'bg-white border-[#0F766E] text-[#0F766E] ring-4 ring-teal-100'
                      : 'bg-white border-slate-200 text-slate-400'
                  }`}
                >
                  {step.state === 'done' ? <CheckCircle2 className="w-4 h-4" /> : i + 1}
                </span>
                <span className={`h-0.5 flex-1 ${i === summarySteps.length - 1 ? 'bg-transparent' : step.state === 'done' ? 'bg-[#0F766E]' : 'bg-slate-200'}`} />
              </div>
              <span
                className={`mt-2 text-[10px] sm:text-[11px] leading-tight px-0.5 break-words ${
                  step.state === 'active'
                    ? 'font-extrabold text-[#0F766E]'
                    : step.state === 'done'
                    ? 'font-bold text-slate-800'
                    : 'font-medium text-slate-400'
                }`}
              >
                {step.label}
              </span>
            </li>
          ))}
        </ol>

        <button
          onClick={() => setShowFullTimeline((s) => !s)}
          aria-expanded={showFullTimeline}
          className="mt-6 w-full min-h-[48px] bg-[#F8FAFC] hover:bg-teal-50 border border-slate-200 text-[#0F766E] font-bold px-4 rounded-2xl text-sm sm:text-base flex items-center justify-center gap-2 transition-colors"
        >
          <span className="min-w-0 break-words">{showFullTimeline ? t.hideFullTimeline || 'Hide full timeline' : t.viewFullTimeline || 'View full 9-stage timeline'}</span>
          {showFullTimeline ? <ChevronUp className="w-5 h-5 shrink-0" /> : <ChevronDown className="w-5 h-5 shrink-0" />}
        </button>

        {showFullTimeline && (
          <div className="mt-5 pt-5 border-t border-slate-100">
            <MilestoneTimeline entry={myEntry} prescriptions={prescriptions} labOrders={labOrders} compact />
          </div>
        )}
      </section>

      <PreviousTokens previous={previous} t={t} open={showPrevious} onToggle={() => setShowPrevious((s) => !s)} />
    </div>
  );
}

function PreviousTokens({ previous, t, open, onToggle }) {
  return (
    <section className={cardCls}>
      <button
        onClick={onToggle}
        aria-expanded={open}
        className="w-full min-h-[48px] flex items-center justify-between gap-3 text-left"
      >
        <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
          {t.previousTokens || 'Previous / Expired Tokens'}
          {previous.length > 0 && <span className="ml-2 text-slate-400">({previous.length})</span>}
        </span>
        {open ? <ChevronUp className="w-5 h-5 text-[#0F766E] shrink-0" /> : <ChevronDown className="w-5 h-5 text-[#0F766E] shrink-0" />}
      </button>
      {open &&
        (previous.length === 0 ? (
          <p className="text-base text-slate-400 pt-2">No previous tokens for your profile yet.</p>
        ) : (
          <div className="divide-y divide-slate-100 pt-2">
            {previous.map((q) => (
              <div key={q.id || q.token} className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-bold text-base text-slate-900 truncate">
                    {q.doctorName || 'Clinic visit'}
                  </div>
                  <div className="text-sm text-slate-500">
                    Token {q.token} · {q.completedAt || q.checkInTime || ''}
                  </div>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 shrink-0 capitalize">
                  {q.status}
                </span>
              </div>
            ))}
          </div>
        ))}
    </section>
  );
}
