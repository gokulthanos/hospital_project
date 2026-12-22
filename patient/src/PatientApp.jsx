import React, { useState } from 'react';
import {
  MapPin,
  Clock,
  FileText,
  FlaskConical,
  User,
  Globe,
  LogOut,
  ListChecks,
} from 'lucide-react';
import { useClinic } from './ClinicContext';
import { PATIENT_TRANSLATIONS } from './seedData';
import PatientLogin from './PatientLogin';
import SearchMapTab from './SearchMapTab';
import MyQueueTab from './MyQueueTab';
import MilestonesTab from './MilestonesTab';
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

  const tabs = [
    { id: 'search', label: t.tabSearch, icon: MapPin },
    { id: 'queue', label: t.tabQueue, icon: Clock, dot: Boolean(activePatientToken) },
    { id: 'milestones', label: t.tabMilestones || 'Milestones', icon: ListChecks, dot: Boolean(activePatientToken) },
    { id: 'rx', label: t.tabRx, icon: FileText },
    { id: 'labs', label: t.tabLabs, icon: FlaskConical },
    { id: 'profile', label: t.tabProfile, icon: User },
  ];

  return (
    <div className={`${standalone ? 'min-h-screen' : 'min-h-[calc(100vh-36px)]'} bg-[#f3faf5] flex flex-col`}>
      <header className="bg-white text-slate-900 sticky top-0 z-40 shadow-sm border-b border-emerald-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white font-extrabold text-base flex items-center justify-center shadow-sm">
              O
            </div>
            <div>
              <div className="text-base font-extrabold leading-none tracking-tight text-slate-900">
                {t.appName}
              </div>
              <div className="text-[11px] text-emerald-700 mt-0.5 hidden sm:block">
                ORDINENS TECH · Coimbatore
              </div>
            </div>
          </div>

          {isEntered && (
            <nav className="hidden md:flex items-center gap-1 bg-emerald-50 p-1 rounded-2xl border border-emerald-100">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                      active
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'text-emerald-800 hover:bg-white'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                    {tab.dot && (
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    )}
                  </button>
                );
              })}
            </nav>
          )}

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-1.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 px-3 py-1.5 rounded-full text-xs font-bold transition-colors"
              aria-label="Toggle language"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{lang === 'en' ? 'தமிழ்' : 'ENG'}</span>
            </button>
            {isEntered && (
              <button
                onClick={() => setIsEntered(false)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border border-emerald-200 bg-white hover:bg-emerald-50 text-emerald-800 text-xs font-bold"
                title="Back to Patient Sign In"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden lg:inline">Sign Out</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {!isEntered ? (
        <PatientLogin onEntered={() => setIsEntered(true)} />
      ) : (
        <>
          <main className="animate-page flex-1 max-w-6xl w-full mx-auto pb-24 md:pb-10">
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
              />
            )}
            {activeTab === 'queue' && <MyQueueTab t={t} lang={lang} />}
            {activeTab === 'milestones' && <MilestonesTab t={t} />}
            {activeTab === 'rx' && <PrescriptionsTab t={t} onRebook={handleRebookClinic} />}
            {activeTab === 'labs' && <LabReportsTab t={t} />}
            {activeTab === 'profile' && (
              <ProfileTab t={t} onRebookClinic={handleRebookClinic} />
            )}
          </main>

          <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-emerald-100 px-1 pt-2 pb-2.5 grid grid-cols-6 shadow-[0_-4px_16px_rgba(0,0,0,0.08)] z-40">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl transition-all ${
                    active ? 'text-emerald-700 bg-emerald-50' : 'text-slate-500 hover:text-emerald-700'
                  }`}
                >
                  <div className="relative">
                    <Icon className={`w-6 h-6 ${active ? 'stroke-[2.5]' : ''}`} />
                    {tab.dot && (
                      <span className="absolute -top-1 -right-1.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white animate-pulse" />
                    )}
                  </div>
                  <span
                    className={`text-[10px] leading-tight truncate max-w-full px-0.5 ${
                      active ? 'font-extrabold' : 'font-semibold'
                    }`}
                  >
                    {tab.label}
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
