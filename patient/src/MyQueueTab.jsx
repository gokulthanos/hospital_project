import React from 'react';
import {
  Clock,
  Navigation,
  Users,
  CheckCircle2,
  Car,
  ExternalLink,
  AlertCircle,
} from 'lucide-react';
import { useClinic } from './ClinicContext';
import { MilestoneTimeline } from './MilestonesTab';
import { previousVisitsForPatient } from './milestones';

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

  const clinic = clinics.find((c) => c.id === patientClinicId) || clinics[0];
  const myEntry = queue.find((q) => q.token === activePatientToken);
  const previous = previousVisitsForPatient(queue, patientProfile, activePatientToken);

  if (!activePatientToken) {
    return (
      <div className="p-8 text-center space-y-3 mt-12">
        <AlertCircle className="w-12 h-12 text-slate-300 mx-auto" />
        <h2 className="text-lg font-extrabold text-slate-800">No Active Token</h2>
        <p className="text-sm text-slate-500">
          Open Search and tap <strong>{t.joinLiveQueue}</strong> to start tracking your live turn.
        </p>
        {previous.length > 0 && (
          <PreviousTokens previous={previous} t={t} />
        )}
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

  return (
    <div className="p-4 sm:p-6 space-y-5 max-w-6xl mx-auto">
      {/* Recent Live Token */}
      <section className="bg-white rounded-3xl border-2 border-emerald-200 p-5 sm:p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <span className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse shrink-0" />
          <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
            Recent Live Token
          </span>
          <span className="ml-auto text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-full">
            {myEntry?.status || 'waiting'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
          <div className="md:col-span-4">
            <div className="text-5xl font-mono font-black text-slate-900 tracking-tight">
              {activePatientToken}
            </div>
            <div className="mt-2 text-sm font-bold text-slate-900">
              {lang === 'ta' ? clinic.nameTa : clinic.name}
            </div>
            <div className="text-sm text-slate-600">{myEntry?.doctorName || 'Doctor'}</div>
            {myEntry?.checkInTime && (
              <div className="text-xs text-slate-400 mt-1">Visit: {myEntry.checkInTime}</div>
            )}
          </div>
          <div className="md:col-span-4 grid grid-cols-2 gap-3">
            <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4">
              <div className="flex items-center gap-1 text-[11px] text-emerald-700 uppercase font-bold">
                <Users className="w-3.5 h-3.5" /> {t.peopleAhead}
              </div>
              <div className="text-3xl font-extrabold mt-1 text-slate-900">{peopleAhead}</div>
            </div>
            <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4">
              <div className="flex items-center gap-1 text-[11px] text-emerald-700 uppercase font-bold">
                <Clock className="w-3.5 h-3.5" /> {t.liveEta}
              </div>
              <div className="text-xl font-extrabold mt-1 leading-tight text-slate-900">{etaRange}</div>
            </div>
          </div>
          <div className="md:col-span-4 space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={patientMarkOnMyWay}
                disabled={deskArrived}
                className={`py-3.5 rounded-2xl font-extrabold text-sm flex items-center justify-center gap-2 transition-colors ${
                  deskArrived
                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    : isNear
                    ? 'bg-amber-500 text-white'
                    : 'bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200'
                }`}
              >
                <Car className="w-5 h-5" />
                <span>{isNear ? `${t.onMyWay} ✓` : t.onMyWay}</span>
              </button>
              <button
                onClick={patientMarkImHere}
                className={`py-3.5 rounded-2xl font-extrabold text-sm flex items-center justify-center gap-2 transition-colors ${
                  deskArrived
                    ? 'bg-emerald-600 text-white'
                    : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200'
                }`}
              >
                <CheckCircle2 className="w-5 h-5" />
                <span>{deskArrived ? t.arrivedConfirmed : t.imHere}</span>
              </button>
            </div>
            <p className="text-[11px] text-slate-500 text-center">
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
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-white border border-emerald-200 text-emerald-800 text-sm font-bold hover:bg-emerald-50 shadow-sm"
            >
              <Navigation className="w-4 h-4 text-emerald-600" />
              {t.getDirections}
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Travel-aware leave-by alert (patient-confirmed estimate, no Maps API) */}
        <div
          className={`mt-4 rounded-2xl p-4 border ${
            etaMinutes > travelMinutes
              ? 'bg-emerald-50 border-emerald-100'
              : 'bg-amber-50 border-amber-300'
          }`}
        >
          <div className="flex flex-wrap items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-100">
              <Car className="w-5 h-5" />
            </div>
            <div className="text-sm flex-1 min-w-[180px]">
              {etaMinutes > travelMinutes ? (
                <>
                  <div className="font-extrabold text-emerald-900">
                    {t.leaveHomeBy} {leaveByLabel} ({t.travelBasedOn} ~{travelMinutes} min)
                  </div>
                  <div className="text-xs text-emerald-700 mt-0.5">
                    {t.leaveHomeDesc} {patientProfile.area} · ETA {etaRange}
                  </div>
                </>
              ) : (
                <>
                  <div className="font-extrabold text-amber-900">{t.leaveNow}</div>
                  <div className="text-xs text-amber-800 mt-0.5">
                    {t.leaveNowSub} · {t.travelBasedOn} ~{travelMinutes} min · ETA {etaRange}
                  </div>
                </>
              )}
            </div>
          </div>
          <div className="mt-3">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700 mb-1.5">
              {t.travelTimeLabel}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[10, 15, 20, 30].map((mins) => (
                <button
                  key={mins}
                  onClick={() => setTravelMinutes(mins)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all ${
                    travelMinutes === mins
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white text-emerald-800 border-emerald-200 hover:bg-emerald-50'
                  }`}
                >
                  {mins} min
                </button>
              ))}
              <span className="text-[11px] text-slate-500 self-center ml-1">
                {t.travelBasedOn} {clinic.travelMins} min drive · {patientProfile.area}
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        {/* Live milestone timeline (derived from real records) */}
        <section className="bg-white rounded-3xl border border-emerald-100 p-5 sm:p-6 shadow-sm">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 mb-4">
            {t.milestoneTitle}
          </h3>
          <MilestoneTimeline entry={myEntry} prescriptions={prescriptions} labOrders={labOrders} compact />
        </section>

        <PreviousTokens previous={previous} t={t} />
      </div>
    </div>
  );
}

function PreviousTokens({ previous, t }) {
  return (
    <section className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm">
      <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-3">
        Previous / Expired Tokens
      </h3>
      {previous.length === 0 ? (
        <p className="text-sm text-slate-400">No previous tokens for your profile yet.</p>
      ) : (
        <div className="divide-y divide-slate-100">
          {previous.map((q) => (
            <div key={q.id || q.token} className="py-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="font-bold text-slate-900 truncate">
                  {q.doctorName || 'Clinic visit'}
                </div>
                <div className="text-xs text-slate-500">
                  Token {q.token} · {q.completedAt || q.checkInTime || ''}
                </div>
              </div>
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 shrink-0">
                {q.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
