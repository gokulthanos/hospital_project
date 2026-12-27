import React, { useState } from 'react';
import {
  Globe,
  Bell,
  History,
  ShieldCheck,
  Trash2,
  AlertTriangle,
  X,
  RotateCw,
  Phone,
  IdCard,
  ChevronRight,
  FileText,
  Users,
  LifeBuoy,
} from 'lucide-react';
import { useClinic } from './ClinicContext';
import { phoneDigits } from './phone';
import { CLINIC_INFO } from './seedData';
import FollowUpReminder from './FollowUpReminder';

const cardCls = 'bg-white rounded-2xl shadow-sm border border-slate-100 p-3.5 sm:p-5';

export default function ProfileTab({ t, onRebookClinic }) {
  const { patientProfile, updatePatientProfile, wipePatientData, clinics } = useClinic();
  const [showWipeModal, setShowWipeModal] = useState(false);
  const [openSection, setOpenSection] = useState(null);

  const handleConfirmWipe = () => {
    wipePatientData();
    setShowWipeModal(false);
  };

  const digits = phoneDigits(patientProfile.phone);
  const patientId =
    patientProfile.patientId || patientProfile.id || (digits.length === 10 ? `PT-${digits.slice(-6)}` : '—');

  const settingButton = (active) =>
    `min-h-[48px] py-3 px-4 rounded-xl text-[15px] font-extrabold border-2 transition-all ${
      active
        ? 'border-[#0E8C7C] bg-teal-50 text-[#0B6B5E]'
        : 'border-slate-200 text-slate-600 bg-white hover:bg-[#F8FAFC]'
    }`;

  const toggleSection = (id) => setOpenSection((cur) => (cur === id ? null : id));

  const menuRow = (id, icon, label) => {
    const Icon = icon;
    const open = openSection === id;
    return (
      <button
        onClick={() => toggleSection(id)}
        aria-expanded={open}
        className="w-full min-h-[48px] sm:min-h-[52px] flex items-center gap-3 px-3.5 sm:px-4 py-2.5 sm:py-3 text-left hover:bg-teal-50/50 rounded-t-2xl first:rounded-t-2xl last:rounded-b-2xl"
      >
        <Icon className="w-5 h-5 text-[#0B6B5E] shrink-0" />
        <span className="flex-1 min-w-0 font-semibold text-[13px] text-slate-800 break-words">{label}</span>
        <ChevronRight className={`w-5 h-5 text-slate-300 shrink-0 transition-transform ${open ? 'rotate-90' : ''}`} />
      </button>
    );
  };

  const hasMedicalDetails =
    patientProfile.dob ||
    patientProfile.whatsappPhone ||
    patientProfile.email ||
    typeof patientProfile.hasDiabetes === 'boolean' ||
    typeof patientProfile.hasHighBP === 'boolean' ||
    typeof patientProfile.hasGeneticDiseases === 'boolean' ||
    patientProfile.otherConditions ||
    patientProfile.bloodGroup;

  return (
    <div className="px-3 py-3 sm:p-6 space-y-3.5 sm:space-y-4 max-w-xl mx-auto min-w-0">
      <h1 className="sr-only text-xl sm:text-2xl font-extrabold text-slate-900">{t.tabProfile}</h1>

      {/* Profile card (Screen 6) */}
      <section className={`${cardCls} flex items-center gap-3 sm:gap-4`}>
        <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#0E8C7C] text-white text-lg font-extrabold flex items-center justify-center shrink-0">
          {(patientProfile.name || 'P')
            .split(' ')
            .map((n) => n[0])
            .join('')
            .slice(0, 2)}
        </div>
        <div className="min-w-0 space-y-0.5">
          <div className="text-base sm:text-[17px] font-extrabold text-slate-900 truncate">{patientProfile.name}</div>
          <div className="text-[13px] text-slate-500 flex items-center gap-1.5 flex-wrap">
            {patientProfile.age ? <span>Age {patientProfile.age}</span> : null}
            {patientProfile.age && patientProfile.gender ? <span>·</span> : null}
            {patientProfile.gender ? <span>{patientProfile.gender}</span> : null}
            {patientProfile.bloodGroup ? <span>· Blood {patientProfile.bloodGroup}</span> : null}
          </div>
          <div className="text-[13px] text-slate-500 flex items-center gap-1.5">
            <Phone className="w-3.5 h-3.5 text-[#0B6B5E] shrink-0" />
            <span className="font-semibold text-slate-700 break-words">{patientProfile.phone}</span>
          </div>
          <div className="text-[12px] text-slate-400 flex items-center gap-1.5">
            <IdCard className="w-3.5 h-3.5 shrink-0" />
            <span>Patient ID: <span className="font-bold text-slate-600">{patientId}</span></span>
          </div>
        </div>
      </section>

      {/* Menu rows (Screen 6) with expandable panels */}
      <section className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden divide-y divide-slate-100">
        {menuRow('medical', FileText, t.medicalHistory || 'Medical History')}
        {openSection === 'medical' && (
          <div className="px-3.5 sm:px-4 py-3 sm:py-3.5 bg-[#F8FAFC] text-[13px] text-slate-600 space-y-1.5 break-words animate-page">
            {hasMedicalDetails ? (
              <>
                {patientProfile.dob && <div>Date of Birth: <strong className="text-slate-800">{patientProfile.dob}</strong></div>}
                {patientProfile.whatsappPhone && <div>WhatsApp: <strong className="text-slate-800">{patientProfile.whatsappPhone}</strong></div>}
                {patientProfile.smsPhone && <div>SMS: <strong className="text-slate-800">{patientProfile.smsPhone}</strong></div>}
                {patientProfile.email && <div className="[overflow-wrap:anywhere]">Email: <strong className="text-slate-800">{patientProfile.email}</strong></div>}
                {patientProfile.currentLocation && <div>Current Location: <strong className="text-slate-800">{patientProfile.currentLocation}</strong></div>}
                {patientProfile.preferredHospitalLocation && <div>Preferred Hospital: <strong className="text-slate-800">{patientProfile.preferredHospitalLocation}</strong></div>}
                {typeof patientProfile.hasDiabetes === 'boolean' && (
                  <div>Diabetes: <strong className="text-slate-800">{patientProfile.hasDiabetes ? `Yes${patientProfile.diabetesDetails ? ` — ${patientProfile.diabetesDetails}` : ''}` : 'No'}</strong></div>
                )}
                {typeof patientProfile.hasHighBP === 'boolean' && (
                  <div>High BP: <strong className="text-slate-800">{patientProfile.hasHighBP ? `Yes${patientProfile.bpDetails ? ` — ${patientProfile.bpDetails}` : ''}` : 'No'}</strong></div>
                )}
                {typeof patientProfile.hasGeneticDiseases === 'boolean' && (
                  <div>Genetic / hereditary diseases: <strong className="text-slate-800">{patientProfile.hasGeneticDiseases ? `Yes${patientProfile.geneticDiseaseDetails ? ` — ${patientProfile.geneticDiseaseDetails}` : ''}` : 'No'}</strong></div>
                )}
                {patientProfile.otherConditions && <div>Other conditions: <strong className="text-slate-800">{patientProfile.otherConditions}</strong></div>}
              </>
            ) : (
              <p className="text-slate-400">No medical details saved yet. They are captured during registration.</p>
            )}
            <div className="pt-2 mt-2 border-t border-slate-200">
              <div className="font-bold text-slate-700 mb-1">{t.recentClinics}</div>
              {patientProfile.recentClinics.length === 0 ? (
                <span className="text-slate-400">No recent clinic visits.</span>
              ) : (
                patientProfile.recentClinics.map((c, idx) => (
                  <span key={idx} className="block">
                    {c.name} · {c.doctor} · {c.lastVisit}
                  </span>
                ))
              )}
            </div>
          </div>
        )}

        {menuRow('dependents', Users, t.linkedDependents || 'Linked Dependents')}
        {openSection === 'dependents' && (
          <div className="px-3.5 sm:px-4 py-3 sm:py-3.5 bg-[#F8FAFC] text-[13px] text-slate-500 animate-page">
            {t.noDependents || 'No dependents linked yet.'}
          </div>
        )}

        {menuRow('notifications', Bell, t.notificationPreferences || 'Notification Preferences')}
        {openSection === 'notifications' && (
          <div className="px-3.5 sm:px-4 py-3 sm:py-3.5 bg-[#F8FAFC] space-y-4 animate-page">
            <div>
              <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-2">
                <Globe className="w-4 h-4 text-[#0B6B5E]" />
                {t.language}: {patientProfile.language === 'ta' ? 'தமிழ்' : 'English'}
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { id: 'en', label: 'English' },
                  { id: 'ta', label: 'தமிழ்' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => updatePatientProfile({ language: opt.id })}
                    aria-pressed={patientProfile.language === opt.id}
                    className={settingButton(patientProfile.language === opt.id)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-2">
                <Bell className="w-4 h-4 text-[#0B6B5E]" />
                {t.notifications}: {patientProfile.notificationChannel}
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {['WhatsApp', 'SMS'].map((ch) => (
                  <button
                    key={ch}
                    onClick={() => updatePatientProfile({ notificationChannel: ch })}
                    aria-pressed={patientProfile.notificationChannel === ch}
                    className={settingButton(patientProfile.notificationChannel === ch)}
                  >
                    {ch}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {menuRow('help', LifeBuoy, t.helpSupport || 'Help & Support')}
        {openSection === 'help' && (
          <div className="px-3.5 sm:px-4 py-3 sm:py-3.5 bg-[#F8FAFC] text-[13px] text-slate-600 animate-page">
            <p>{t.helpSupportText || 'For help with your token, reports or next visit, call the clinic helpdesk.'}</p>
            <p className="mt-1.5 font-extrabold text-slate-900">
              Lab Helpdesk: {CLINIC_INFO.labHelpdesk}
              <span className="block text-[12px] font-semibold text-slate-500">7:30 AM – 8:00 PM (Mon–Sat)</span>
            </p>
          </div>
        )}
      </section>

      {/* Doctor-set Next Visit (Screen 6: Next Revisit Update) */}
      <FollowUpReminder
        t={t}
        onRebook={onRebookClinic}
        title={t.nextRevisitUpdate || 'Next Revisit Update'}
        showEmpty
      />

      {/* Recently Visited Clinics + Rebook */}
      <section className={`${cardCls} space-y-3`}>
        <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
          <History className="w-4 h-4 text-[#0B6B5E]" />
          {t.recentClinics}
        </div>
        {patientProfile.recentClinics.length === 0 ? (
          <div className="text-sm text-slate-400">No recent clinic visits.</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {patientProfile.recentClinics.map((c, idx) => (
              <div key={idx} className="py-3 first:pt-1 last:pb-0 flex flex-col min-[480px]:flex-row min-[480px]:items-center justify-between gap-2.5 min-[480px]:gap-3">
                <div className="min-w-0">
                  <div className="text-[14px] font-bold text-slate-900 break-words">{c.name}</div>
                  <div className="text-[12px] text-slate-500 mt-0.5 break-words">
                    {c.doctor} · {c.lastVisit}
                  </div>
                </div>
                <button
                  onClick={() => {
                    const clinicId = c.clinicId || 'cauvery-clinic';
                    const clinic = clinics.find((cl) => cl.id === clinicId);
                    const doctorId =
                      clinic?.doctors?.find((d) => d.name === c.doctor)?.id || null;
                    onRebookClinic(clinicId, doctorId);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] w-full min-[480px]:w-auto text-[13px] font-extrabold text-white bg-[#0E8C7C] hover:bg-[#0B6B5E] px-4 rounded-xl shrink-0"
                >
                  <RotateCw className="w-4 h-4" />
                  {t.rebook}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* DPDP Privacy & Consent */}
      <section className={cardCls}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="w-5 h-5 text-[#0B6B5E] shrink-0 mt-0.5" />
            <div>
              <div className="text-[14px] font-extrabold text-slate-900">{t.dpdpTitle}</div>
              <p className="text-[13px] text-slate-600 mt-0.5 leading-relaxed">{t.dpdpDesc}</p>
            </div>
          </div>
          <button
            onClick={() =>
              updatePatientProfile({ dpdpConsent: !patientProfile.dpdpConsent })
            }
            className="relative flex items-center justify-center w-14 min-h-[48px] shrink-0 rounded-full"
            aria-label="Toggle DPDP consent"
            aria-pressed={!!patientProfile.dpdpConsent}
          >
            <span
              className={`absolute inset-x-0 top-1/2 -translate-y-1/2 h-8 rounded-full transition-colors ${
                patientProfile.dpdpConsent ? 'bg-[#0E8C7C]' : 'bg-slate-300'
              }`}
            />
            <span
              className={`absolute left-1 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-white shadow transition-all ${
                patientProfile.dpdpConsent ? 'translate-x-6' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </section>

      {/* Delete My Data */}
      <button
        onClick={() => setShowWipeModal(true)}
        className="w-full min-h-[48px] py-3.5 px-4 rounded-xl border-2 border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-sm font-extrabold flex items-center justify-center gap-2 transition-colors"
      >
        <Trash2 className="w-5 h-5" />
        {t.deleteData}
      </button>

      {/* Confirmation Modal */}
      {showWipeModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden">
            <div className="bg-rose-600 text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-base font-bold">
                <AlertTriangle className="w-5 h-5" />
                {t.deleteData}
              </div>
              <button onClick={() => setShowWipeModal(false)} className="min-w-[48px] min-h-[48px] flex items-center justify-center -my-2 -mr-2" aria-label="Close">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <p className="text-base text-slate-600 leading-relaxed">{t.deleteWarning}</p>
              <div className="flex flex-col-reverse min-[420px]:flex-row gap-2 min-[420px]:justify-end">
                <button
                  onClick={() => setShowWipeModal(false)}
                  className="min-h-[48px] w-full min-[420px]:w-auto px-4 text-sm font-semibold rounded-2xl border border-slate-200 text-slate-700"
                >
                  {t.cancel}
                </button>
                <button
                  onClick={handleConfirmWipe}
                  className="min-h-[48px] w-full min-[420px]:w-auto px-4 text-sm font-bold rounded-2xl bg-rose-600 hover:bg-rose-700 text-white"
                >
                  {t.confirmWipe}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
