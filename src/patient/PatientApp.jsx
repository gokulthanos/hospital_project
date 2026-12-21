import React, { useState } from 'react';
import {
  MapPin,
  Clock,
  FileText,
  FlaskConical,
  User,
  Globe,
  Phone,
  ShieldCheck,
  ArrowRight,
  LogOut,
  CheckCircle2,
} from 'lucide-react';
import { useClinic } from '../ClinicContext';
import { PATIENT_TRANSLATIONS } from '../seedData';
import SearchMapTab from './SearchMapTab';
import MyQueueTab from './MyQueueTab';
import PrescriptionsTab from './PrescriptionsTab';
import LabReportsTab from './LabReportsTab';
import ProfileTab from './ProfileTab';

// =====================================================================
// APPLICATION 2: patient/
// Responsive mobile-first + desktop web app (plain Tailwind + lucide-react)
// - Mobile (< md): max-w-md centered feel + persistent 5-tab bottom nav
// - Desktop (md+): max-w-6xl layout + clean top header nav bar
// Bilingual English / தமிழ் support.
// =====================================================================
export default function PatientApp({ standalone = false }) {
  const { patientProfile, updatePatientProfile, activePatientToken, showToast } = useClinic();
  const [isEntered, setIsEntered] = useState(false);
  const [phoneInput, setPhoneInput] = useState(patientProfile.phone || '+91 98422 11409');
  const [otpSent, setOtpSent] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  const [activeTab, setActiveTab] = useState('search');
  const [preselectClinicId, setPreselectClinicId] = useState(null);

  const lang = patientProfile.language || 'en';
  const t = PATIENT_TRANSLATIONS[lang];

  const toggleLanguage = () => {
    updatePatientProfile({ language: lang === 'en' ? 'ta' : 'en' });
  };

  const handleSendOtp = (e) => {
    e.preventDefault();
    if (!phoneInput.trim()) return;
    setOtpSent(true);
    setOtpInput('4218');
    showToast('Demo OTP sent: 4218');
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    updatePatientProfile({ phone: phoneInput.trim() });
    setIsEntered(true);
    showToast('Signed in to Patient Portal');
  };

  const handleRebookClinic = (clinicId) => {
    setPreselectClinicId(clinicId);
    setActiveTab('search');
  };

  const tabs = [
    { id: 'search', label: t.tabSearch, icon: MapPin },
    { id: 'queue', label: t.tabQueue, icon: Clock, dot: Boolean(activePatientToken) },
    { id: 'rx', label: t.tabRx, icon: FileText },
    { id: 'labs', label: t.tabLabs, icon: FlaskConical },
    { id: 'profile', label: t.tabProfile, icon: User },
  ];

  const heightClass = standalone ? 'min-h-screen' : 'min-h-[calc(100vh-36px)]';

  return (
    <div className={`${heightClass} bg-slate-100 flex flex-col`}>
      {/* Responsive Top Header (Mobile compact, Desktop full web nav) */}
      <header className="bg-[#0F766E] text-white sticky top-0 z-40 shadow-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-white text-[#0F766E] font-extrabold text-base flex items-center justify-center shadow-sm">
              O
            </div>
            <div>
              <div className="text-base font-extrabold leading-none tracking-tight">
                {t.appName}
              </div>
              <div className="text-[11px] text-teal-100 mt-0.5 hidden sm:block">
                ORDINENS TECH · Coimbatore
              </div>
            </div>
          </div>

          {/* Desktop Top Navigation Bar (hidden on mobile) */}
          {isEntered && (
            <nav className="hidden md:flex items-center gap-1 bg-white/10 p-1 rounded-2xl border border-white/15">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                      active
                        ? 'bg-white text-[#0F766E] shadow-sm'
                        : 'text-teal-50 hover:bg-white/15'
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
              className="flex items-center gap-1.5 bg-white/15 hover:bg-white/25 border border-white/25 px-3 py-1.5 rounded-full text-xs font-bold transition-colors"
              aria-label="Toggle language"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{lang === 'en' ? 'தமிழ்' : 'ENG'}</span>
            </button>
            {isEntered && (
              <button
                onClick={() => setIsEntered(false)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-xs font-bold"
                title="Back to Patient Sign In"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden lg:inline">Sign Out</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      {!isEntered ? (
        <div className="flex-1 flex items-center justify-center p-4 sm:p-6">
          <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden">
            {/* Desktop Branding Hero Side */}
            <div className="md:col-span-6 bg-gradient-to-br from-[#0F766E] to-[#115E59] text-white p-8 flex flex-col justify-between">
              <div className="space-y-4">
                <span className="inline-flex items-center gap-1.5 bg-white/15 border border-white/20 text-teal-50 text-xs font-extrabold px-3 py-1 rounded-full">
                  Cauvery Clinic · Saravanampatti
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight">
                  {t.loginTitle}
                </h1>
                <p className="text-sm text-teal-100 leading-relaxed">
                  {t.loginSubtitle}
                </p>
              </div>
              <div className="mt-8 space-y-2.5 text-xs text-teal-50 border-t border-white/20 pt-5">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
                  <span>Live wait-time map across Coimbatore clinics</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
                  <span>Zero-install token tracking &amp; travel-aware ETA</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
                  <span>Bilingual English &amp; தமிழ் interface</span>
                </div>
              </div>
            </div>

            {/* OTP Form Side */}
            <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-center space-y-4">
              {!otpSent ? (
                <form onSubmit={handleSendOtp} className="space-y-4">
                  <div>
                    <label className="text-sm font-bold text-slate-800 block mb-1.5">
                      {t.phoneLabel}
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        required
                        value={phoneInput}
                        onChange={(e) => setPhoneInput(e.target.value)}
                        placeholder="+91 98422 XXXXX"
                        className="w-full pl-10 pr-4 py-3 text-base font-medium border border-slate-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-[#0F766E] hover:bg-[#115E59] text-white font-extrabold text-base py-3.5 rounded-2xl shadow-md transition-colors"
                  >
                    {t.sendOtp}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-4">
                  <div className="text-xs text-slate-500">
                    OTP sent to <strong className="text-slate-900">{phoneInput}</strong>{' '}
                    <button
                      type="button"
                      onClick={() => setOtpSent(false)}
                      className="text-[#0F766E] font-bold underline ml-1"
                    >
                      Edit
                    </button>
                  </div>
                  <div>
                    <label className="text-sm font-bold text-slate-800 block mb-1.5">
                      {t.otpLabel}
                    </label>
                    <input
                      type="text"
                      maxLength={4}
                      required
                      value={otpInput}
                      onChange={(e) => setOtpInput(e.target.value)}
                      className="w-full px-4 py-3 text-center text-2xl font-mono tracking-[0.5em] font-extrabold border border-slate-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-[#0F766E] hover:bg-[#115E59] text-white font-extrabold text-base py-3.5 rounded-2xl shadow-md flex items-center justify-center gap-2"
                  >
                    <span>{t.verifyContinue}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              )}

              <div className="relative py-1">
                <div className="border-t border-slate-200" />
                <span className="bg-white px-2.5 text-[11px] font-bold text-slate-400 uppercase absolute left-1/2 -translate-x-1/2 -translate-y-1/2">
                  OR
                </span>
              </div>

              <button
                type="button"
                onClick={() => setIsEntered(true)}
                className="w-full py-3.5 rounded-2xl border-2 border-[#0F766E] text-[#0F766E] hover:bg-teal-50 font-extrabold text-sm transition-colors"
              >
                {t.demoContinue}
              </button>

              <div className="bg-teal-50 border border-teal-200 rounded-2xl p-3 flex items-start gap-2.5 text-xs text-teal-900">
                <ShieldCheck className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
                <span className="leading-relaxed">{t.dpdpEntry}</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <>
          <main className="flex-1 max-w-6xl w-full mx-auto pb-24 md:pb-10">
            {activeTab === 'search' && (
              <SearchMapTab
                t={t}
                lang={lang}
                preselectClinicId={preselectClinicId}
                onClearPreselect={() => setPreselectClinicId(null)}
                onJoinedQueue={() => setActiveTab('queue')}
              />
            )}
            {activeTab === 'queue' && <MyQueueTab t={t} lang={lang} />}
            {activeTab === 'rx' && <PrescriptionsTab t={t} />}
            {activeTab === 'labs' && <LabReportsTab t={t} />}
            {activeTab === 'profile' && (
              <ProfileTab t={t} onRebookClinic={handleRebookClinic} />
            )}
          </main>

          {/* Persistent 5-Tab Bottom Navbar (Mobile only; desktop uses top header nav) */}
          <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-1 pt-2 pb-2.5 grid grid-cols-5 shadow-[0_-4px_16px_rgba(0,0,0,0.08)] z-40">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl transition-all ${
                    active ? 'text-[#0F766E]' : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  <div className="relative">
                    <Icon className={`w-6 h-6 ${active ? 'stroke-[2.5]' : ''}`} />
                    {tab.dot && (
                      <span className="absolute -top-1 -right-1.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white animate-pulse" />
                    )}
                  </div>
                  <span
                    className={`text-[11px] leading-tight truncate max-w-full px-0.5 ${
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
