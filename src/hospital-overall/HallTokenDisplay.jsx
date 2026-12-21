import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Maximize2, PauseCircle, Volume2, Radio } from 'lucide-react';
import { useClinic } from '../ClinicContext';
import { CLINIC_INFO } from '../seedData';

export default function HallTokenDisplay() {
  const { doctors, getDoctorQueueWithEta, authUser } = useClinic();
  const navigate = useNavigate();
  const [clock, setClock] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col justify-between select-none">
      {/* Top Broadcast Header */}
      <header className="px-6 sm:px-10 py-5 bg-slate-900 border-b border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#0F766E] flex items-center justify-center font-extrabold text-2xl shadow-lg">
            O
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-extrabold tracking-tight">
              {CLINIC_INFO.name.toUpperCase()} — WAITING HALL DISPLAY
            </div>
            <div className="text-xs sm:text-sm text-teal-300 font-semibold flex items-center gap-2 mt-0.5">
              <Radio className="w-4 h-4 animate-pulse" />
              ORDINENS TECH · {CLINIC_INFO.branch} · {CLINIC_INFO.session}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="font-mono text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              {clock.toLocaleTimeString('en-IN', {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
                hour12: true,
              }).toUpperCase()}
            </div>
            <div className="text-xs text-slate-400">{CLINIC_INFO.dateLabel}</div>
          </div>

          <div className="no-print flex items-center gap-2 pl-4 border-l border-slate-800">
            <button
              onClick={toggleFullscreen}
              className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200"
              title="Toggle Fullscreen"
            >
              <Maximize2 className="w-5 h-5" />
            </button>
            <button
              onClick={() => navigate(authUser ? `/${authUser.role}` : '/')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200"
            >
              <ArrowLeft className="w-4 h-4" />
              Exit
            </button>
          </div>
        </div>
      </header>

      {/* Main High-Contrast Doctor Cards Grid */}
      <main className="flex-1 p-6 sm:p-10 grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 content-center">
        {doctors.map((doc) => {
          const ordered = getDoctorQueueWithEta(doc.id);
          const nowToken = ordered[0] || null;
          const nextTokens = ordered.slice(1, 5);
          const paused = doc.status === 'Paused';

          return (
            <div
              key={doc.id}
              className={`rounded-3xl border-2 p-6 sm:p-8 flex flex-col justify-between transition-all ${
                paused
                  ? 'bg-slate-900/70 border-amber-500/60'
                  : 'bg-slate-900 border-slate-700 shadow-2xl'
              }`}
            >
              {/* Doctor Title & Status */}
              <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
                <div>
                  <div className="text-xs font-extrabold uppercase tracking-widest text-teal-400">
                    {doc.cabin} · {doc.specialty}
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
                    {doc.name}
                  </h2>
                </div>
                <span
                  className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-extrabold uppercase tracking-wider shrink-0 ${
                    paused
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50'
                      : doc.status === 'Delayed'
                      ? 'bg-orange-500/20 text-orange-300 border border-orange-500/50'
                      : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/50'
                  }`}
                >
                  {paused ? (
                    <PauseCircle className="w-4 h-4" />
                  ) : (
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  )}
                  {paused ? 'Paused' : doc.status === 'Delayed' ? 'Delayed' : 'Active'}
                </span>
              </div>

              {/* Now Calling Giant Token */}
              <div className="my-6 flex items-center justify-between gap-4 bg-slate-950/70 rounded-2xl p-5 border border-slate-800">
                <div>
                  <div className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
                    <Volume2 className="w-4 h-4 text-teal-400" />
                    Now Calling
                  </div>
                  <div className="text-sm text-slate-300 mt-1 truncate max-w-[200px]">
                    {nowToken ? nowToken.name : 'No active token'}
                  </div>
                </div>
                <div
                  className={`font-mono text-6xl sm:text-7xl font-black tracking-tighter ${
                    paused ? 'text-amber-300' : 'text-emerald-400'
                  }`}
                >
                  {nowToken ? nowToken.token : '--'}
                </div>
              </div>

              {/* Next Tokens Strip */}
              <div>
                <div className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-3">
                  Next in Queue · Avg {doc.avgConsultMins} min/patient
                </div>
                {nextTokens.length === 0 ? (
                  <div className="text-sm text-slate-500 italic">Queue clear</div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {nextTokens.map((t, idx) => (
                      <div
                        key={t.id}
                        className={`rounded-xl px-3 py-2.5 border text-center ${
                          idx === 0
                            ? 'bg-teal-900/40 border-teal-500/60 text-teal-200'
                            : 'bg-slate-800/70 border-slate-700 text-slate-200'
                        }`}
                      >
                        <div className="font-mono text-xl font-extrabold">{t.token}</div>
                        <div className="text-[10px] font-semibold uppercase tracking-wide opacity-80 mt-0.5">
                          {t.isEmergency ? 'EMG' : idx === 0 ? 'NEXT' : t.etaRange}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </main>

      {/* Bottom Ticker */}
      <footer className="px-6 sm:px-10 py-3.5 bg-[#0F766E] text-white flex items-center justify-between text-xs sm:text-sm font-semibold">
        <span>Please keep your token ready and proceed to the cabin when your number flashes.</span>
        <span className="hidden md:inline font-mono text-teal-100">
          Updates Live · Sync Enabled
        </span>
      </footer>
    </div>
  );
}
