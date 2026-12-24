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
    { id: 'search', label: t.tabSearch, shortLabel: lang === 'ta' ? 'தேடல்' : 'Search', icon: MapPin },
    { id: 'queue', label: t.tabQueue, shortLabel: lang === 'ta' ? 'வரிசை' : 'Queue', icon: Clock, dot: Boolean(activePatientToken) },
    { id: 'rx', label: t.tabRx, shortLabel: lang === 'ta' ? 'மருந்து' : 'Rx', icon: FileText },
    { id: 'labs', label: t.tabLabs, shortLabel: lang === 'ta' ? 'பரிசோதனை' : 'Labs', icon: FlaskConical },
    { id: 'profile', label: t.tabProfile, shortLabel: lang === 'ta' ? 'சுயவிவரம்' : 'Profile', icon: User },
  ];

  return (
    <div className={`${standalone ? 'min-h-[100dvh]' : 'min-h-[calc(100dvh-36px)]'} bg-[#F8FAFC] flex flex-col`}>
      <header className="bg-white text-slate-900 sticky top-0 z-40 shadow-sm border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-3 sm:px-6">
          <div className="h-16 flex items-center justify-between gap-2 sm:gap-3">
            <div className="flex items-center gap-2.5 sm:gap-3 flex-1 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-[#0F766E] text-white font-extrabold text-lg flex items-center justify-center shadow-sm">
                O
              </div>
              <div className="min-w-0">
                <div className="text-base font-extrabold leading-none tracking-tight text-slate-900 truncate">
                  {t.appName}
                </div>
                <div className="text-[11px] text-[#0F766E] font-semibold mt-0.5 hidden sm:block">
                  ORDINENS TECH · Coimbatore
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                onClick={toggleLanguage}
                className="flex items-center gap-1.5 min-h-[48px] bg-teal-50 hover:bg-teal-100 border border-teal-200 text-[#0F766E] px-3 sm:px-3.5 rounded-full text-sm font-bold transition-colors"
                aria-label="Toggle language"
              >
                <Globe className="w-4 h-4" />
                <span>{lang === 'en' ? 'தமிழ்' : 'ENG'}</span>
              </button>
              {isEntered && (
                <button
                  onClick={() => setIsEntered(false)}
                  className="inline-flex items-center gap-1.5 min-h-[48px] px-3 sm:px-3.5 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-bold"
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
                    className={`relative flex-1 flex items-center justify-center gap-2 min-h-[48px] px-3 rounded-xl text-sm font-bold transition-all ${
                      active
                        ? 'bg-[#0F766E] text-white shadow-sm'
                        : 'text-slate-600 hover:bg-teal-50 hover:text-[#0F766E]'
                    }`}
                  >
                    <Icon className="w-5 h-5 shrink-0" />
                    <span className="truncate">{tab.label}</span>
                    {tab.dot && (
                      <span className={`w-2 h-2 rounded-full animate-pulse shrink-0 ${active ? 'bg-white' : 'bg-[#0F766E]'}`} />
                    )}
                  </button>
                );
              })}
            </nav>
          )}
        </div>
      </header>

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
        </>
      )}
    </div>
  );
}
