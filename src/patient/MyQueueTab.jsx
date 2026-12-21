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
import { useClinic } from '../ClinicContext';

export default function MyQueueTab({ t, lang }) {
  const {
    clinics,
    queue,
    activePatientToken,
    patientClinicId,
    patientMilestoneStep,
    patientMarkArrived,
    patientProfile,
    getDoctorQueueWithEta,
  } = useClinic();

  const clinic = clinics.find((c) => c.id === patientClinicId) || clinics[0];
  const myEntry = queue.find((q) => q.token === activePatientToken);

  if (!activePatientToken) {
    return (
      <div className="p-8 text-center space-y-3 mt-12">
        <AlertCircle className="w-12 h-12 text-slate-300 mx-auto" />
        <h2 className="text-lg font-extrabold text-slate-800">No Active Token</h2>
        <p className="text-sm text-slate-500">
          Open Search and tap <strong>{t.joinLiveQueue}</strong> to start tracking your live turn.
        </p>
      </div>
    );
  }

  const ordered = myEntry ? getDoctorQueueWithEta(myEntry.doctorId) : getDoctorQueueWithEta('doc-1');
  const liveItem = ordered.find((x) => x.token === activePatientToken);
  const peopleAhead = liveItem ? liveItem.position : 2;
  const etaRange = liveItem ? liveItem.etaRange : '12–18 mins';
  const isArrived = myEntry?.is_near || patientMilestoneStep >= 1;

  return (
    <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Left Hero Column */}
      <div className="lg:col-span-7 space-y-4">
        <div className="bg-gradient-to-br from-[#0F766E] to-[#115E59] text-white rounded-3xl p-6 shadow-lg relative overflow-hidden">
          <div className="absolute -right-8 -top-8 w-36 h-36 rounded-full bg-white/10" />
          <div className="relative z-10 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-widest text-teal-100">
              {t.yourToken}
            </span>
            <span className="inline-flex items-center gap-1.5 bg-white/15 px-3 py-1 rounded-full text-[11px] font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse" />
              LIVE
            </span>
          </div>

          <div className="relative z-10 mt-3 flex items-end justify-between gap-2">
            <div className="text-6xl font-mono font-black tracking-tight">
              {activePatientToken}
            </div>
            <div className="text-right text-xs text-teal-100">
              <div className="font-extrabold text-white text-base">
                {lang === 'ta' ? clinic.nameTa : clinic.name}
              </div>
              <div className="text-sm">{myEntry?.doctorName || 'Dr. Rajesh Kumar'}</div>
            </div>
          </div>

          <div className="relative z-10 grid grid-cols-2 gap-3 mt-6">
            <div className="bg-white/15 rounded-2xl p-4">
              <div className="flex items-center gap-1 text-[11px] text-teal-100 uppercase font-semibold">
                <Users className="w-3.5 h-3.5" />
                {t.peopleAhead}
              </div>
              <div className="text-3xl font-extrabold mt-1">{peopleAhead}</div>
            </div>
            <div className="bg-white/15 rounded-2xl p-4">
              <div className="flex items-center gap-1 text-[11px] text-teal-100 uppercase font-semibold">
                <Clock className="w-3.5 h-3.5" />
                {t.liveEta}
              </div>
              <div className="text-2xl font-extrabold mt-1 leading-tight">{etaRange}</div>
            </div>
          </div>
        </div>

        {/* Travel-Aware Banner */}
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
            <Car className="w-6 h-6" />
          </div>
          <div className="text-sm">
            <div className="font-extrabold text-amber-900">{t.leaveHomeBy} 10:02 AM</div>
            <div className="text-xs text-amber-800 mt-0.5">
              {t.leaveHomeDesc} {patientProfile.area} ({clinic.travelMins} min drive)
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            onClick={patientMarkArrived}
            className={`w-full py-4 rounded-2xl font-extrabold text-sm shadow-md flex items-center justify-center gap-2 transition-colors ${
              isArrived ? 'bg-emerald-600 text-white' : 'bg-[#0F766E] hover:bg-[#115E59] text-white'
            }`}
          >
            <CheckCircle2 className="w-5 h-5" />
            <span>{isArrived ? t.arrivedConfirmed : t.onMyWayImHere}</span>
          </button>

          <a
            href={clinic.mapsUrl}
            target="_blank"
            rel="noreferrer"
            className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl bg-white border border-slate-300 text-sm font-bold text-slate-800 hover:bg-slate-50 shadow-sm"
          >
            <Navigation className="w-4 h-4 text-[#0F766E]" />
            {t.getDirections}
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Right Milestone Tracker Column */}
      <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-5">
          {t.milestoneTitle}
        </h3>
        <div>
          {t.steps.map((label, idx) => {
            const done = idx < patientMilestoneStep;
            const current = idx === patientMilestoneStep;
            return (
              <div key={label} className="flex gap-3.5">
                <div className="flex flex-col items-center">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0 border-2 ${
                      done
                        ? 'bg-[#0F766E] border-[#0F766E] text-white'
                        : current
                        ? 'bg-teal-50 border-[#0F766E] text-[#0F766E] ring-4 ring-teal-100'
                        : 'bg-white border-slate-200 text-slate-400'
                    }`}
                  >
                    {done ? '✓' : idx + 1}
                  </div>
                  {idx < t.steps.length - 1 && (
                    <div className={`w-0.5 h-8 ${done ? 'bg-[#0F766E]' : 'bg-slate-200'}`} />
                  )}
                </div>
                <div className="pt-1.5">
                  <div
                    className={`text-base ${
                      current
                        ? 'font-extrabold text-[#0F766E]'
                        : done
                        ? 'font-semibold text-slate-800'
                        : 'font-medium text-slate-400'
                    }`}
                  >
                    {label}
                  </div>
                  {current && (
                    <div className="text-xs text-slate-500">Live sync with clinic desk</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
