import React, { useState } from 'react';
import {
  MapPin,
  Clock,
  FileText,
  FlaskConical,
  User,
  Globe,
  LogOut,
} from 'lucide-react';
import { useClinic } from './ClinicContext';
import { PATIENT_TRANSLATIONS } from './seedData';
import PatientLogin from './PatientLogin';
import SearchMapTab from './SearchMapTab';
import MyQueueTab from './MyQueueTab';
import PrescriptionsTab from './PrescriptionsTab';
import LabReportsTab from './LabReportsTab';
import ProfileTab from './ProfileTab';
import LiveQueueTracker from './LiveQueueTracker';

export default function PatientApp({ standalone = false }) {
  const { patientProfile, updatePatientProfile, activePatientToken } = useClinic();
  const [isEntered, setIsEntered] = useState(false);
  const [activeTab, setActiveTab] = useState('search');
  const [preselectClinicId, setPreselectClinicId] = useState(null);
  const [preselectDoctorId, setPreselectDoctorId] = useState(null);

  const lang = patientProfile.language || 'en';
  const t = PATIENT_TRANSLATIONS[lang];

  const toggleLanguage = () => {
    updatePatientProfile({ language: lang === 'en' ? 'ta' : 'en' });
  };

  const handleRebookClinic = (clinicId, doctorId) => {
    setPreselectClinicId(clinicId);
    setPreselectDoctorId(doctorId || null);
    setActiveTab('search');
  };

  // V1 5-tab navigation only — Milestones now lives inline in My Queue.
  // Desktop top nav uses the full labels; the mobile bottom bar uses the
  // short labels so nothing wraps or truncates on narrow phones.
  const tabs = [
    { id: 'search', label: t.tabSearch, shortLabel: lang === 'ta' ? 'தேடல்' : 'Search Map', icon: MapPin },
    { id: 'queue', label: t.tabQueue, shortLabel: lang === 'ta' ? 'வரிசை' : 'My Queue', icon: Clock, dot: Boolean(activePatientToken) },
    { id: 'rx', label: t.tabRx, shortLabel: lang === 'ta' ? 'மருந்து' : 'Prescriptions', icon: FileText },
    { id: 'labs', label: t.tabLabs, shortLabel: lang === 'ta' ? 'பரிசோதனை' : 'Lab Reports', icon: FlaskConical },
    { id: 'profile', label: t.tabProfile, shortLabel: lang === 'ta' ? 'சுயவிவரம்' : 'Profile', icon: User },
  ];

  return (
    <div className={`${standalone ? 'min-h-[100dvh]' : 'min-h-[calc(100dvh-36px)]'} bg-[#EEF3F2] flex flex-col`}>
      {/* App header only inside the app — the login screen carries its own brand/toggle (Temp2) */}
      {isEntered && (
      <header className="bg-[#0E8C7C] text-white sticky top-0 z-40 shadow-[0_2px_10px_rgba(13,92,82,0.25)]">
        <div className="max-w-5xl mx-auto px-3 sm:px-6">
          <div className="h-14 flex items-center justify-between gap-2 sm:gap-3">
            {isEntered && (activeTab === 'queue' || activeTab === 'profile') ? (
              <div className="flex-1 text-center font-bold text-[15px] truncate min-w-0">
                {activeTab === 'queue' ? `${t.appName} | Coimbatore` : t.tabProfile}
              </div>
            ) : (
              <div className="flex items-center gap-2.5 sm:gap-3 flex-1 min-w-0">
                <div className="min-w-0">
                  <div className="text-[15px] font-bold leading-tight tracking-tight text-white truncate">
                    {t.appName}
                  </div>
                  <div className="text-[11px] text-teal-50/90 font-medium leading-tight">
                    Coimbatore
                  </div>
                </div>
              </div>
            )}

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                onClick={toggleLanguage}
                className="flex items-center gap-1 min-h-[44px] text-white px-2 rounded-full text-[13px] font-semibold transition-opacity hover:opacity-80"
                aria-label="Toggle language"
              >
                <Globe className="w-4 h-4 shrink-0" />
                <span className={lang === 'en' ? 'font-bold' : 'opacity-70'}>English</span>
                <span aria-hidden="true" className="opacity-60">/</span>
                <span className={lang === 'ta' ? 'font-bold' : 'opacity-70'}>தமிழ்</span>
              </button>
              {isEntered && (
                <button
                  onClick={() => setIsEntered(false)}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-full bg-white/10 hover:bg-white/20 text-white text-sm font-bold"
                  title="Back to Patient Sign In"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden lg:inline">Sign Out</span>
                </button>
              )}
            </div>
          </div>

          {isEntered && (
            <nav className="hidden md:flex items-center gap-1 pb-3" aria-label="Patient sections">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`relative flex-1 flex items-center justify-center gap-2 min-h-[44px] px-3 rounded-full text-sm font-semibold transition-all ${
                      active
                        ? 'bg-white text-[#0B6B5E] shadow-sm font-bold'
                        : 'text-white/90 hover:bg-white/15'
                    }`}
                  >
                    <Icon className="w-5 h-5 shrink-0" />
                    <span className="truncate">{tab.label}</span>
                    {tab.dot && (
                      <span className={`w-2 h-2 rounded-full animate-pulse shrink-0 ${active ? 'bg-[#0E8C7C]' : 'bg-[#FBBF24]'}`} />
                    )}
                  </button>
                );
              })}
            </nav>
          )}
        </div>
      </header>
      )}

      {!isEntered ? (
        <PatientLogin onEntered={() => setIsEntered(true)} />
      ) : (
        <>
          <main className="animate-page flex-1 w-full min-w-0 max-w-5xl mx-auto pb-36 md:pb-10">
            {activeTab === 'search' && (
              <SearchMapTab
                t={t}
                lang={lang}
                preselectClinicId={preselectClinicId}
                preselectDoctorId={preselectDoctorId}
                onClearPreselect={() => {
                  setPreselectClinicId(null);
                  setPreselectDoctorId(null);
                }}
                onJoinedQueue={() => setActiveTab('queue')}
                onRebook={handleRebookClinic}
              />
            )}
            {activeTab === 'queue' && <MyQueueTab t={t} lang={lang} />}
            {activeTab === 'rx' && <PrescriptionsTab t={t} onRebook={handleRebookClinic} />}
            {activeTab === 'labs' && <LabReportsTab t={t} />}
            {activeTab === 'profile' && (
              <ProfileTab t={t} onRebookClinic={handleRebookClinic} />
            )}
          </main>

          <nav
            className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-100 px-1 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] grid grid-cols-5 shadow-[0_-4px_16px_rgba(0,0,0,0.08)] z-40"
            aria-label="Patient sections"
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex flex-col items-center justify-center gap-1 min-h-[56px] min-w-0 py-1.5 px-0.5 rounded-xl transition-all ${
                    active ? 'text-[#0F766E] bg-teal-50' : 'text-slate-500 hover:text-[#0F766E]'
                  }`}
                >
                  <div className="relative">
                    <Icon className={`w-6 h-6 ${active ? 'stroke-[2.5]' : ''}`} />
                    {tab.dot && (
                      <span className="absolute -top-1 -right-1.5 w-2.5 h-2.5 rounded-full bg-[#D97706] ring-2 ring-white animate-pulse" />
                    )}
                  </div>
                  <span
                    className={`w-full text-[10px] leading-[1.15] text-center break-words line-clamp-2 ${
                      active ? 'font-extrabold' : 'font-semibold'
                    }`}
                  >
                    {tab.shortLabel || tab.label}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Persistent floating Live Queue tracker — renders only
              while a token is in an active queue state. */}
          <LiveQueueTracker t={t} lang={lang} />
        </>
      )}
    </div>
  );
}
