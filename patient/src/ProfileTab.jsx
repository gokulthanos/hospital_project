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
} from 'lucide-react';
import { useClinic } from './ClinicContext';
import { phoneDigits } from './phone';
import FollowUpReminder from './FollowUpReminder';

const cardCls = 'bg-white rounded-2xl shadow-sm border border-slate-100 p-4 sm:p-5';

export default function ProfileTab({ t, onRebookClinic }) {
  const { patientProfile, updatePatientProfile, wipePatientData, clinics } = useClinic();
  const [showWipeModal, setShowWipeModal] = useState(false);

  const handleConfirmWipe = () => {
    wipePatientData();
    setShowWipeModal(false);
  };

  const digits = phoneDigits(patientProfile.phone);
  const patientId =
    patientProfile.patientId || patientProfile.id || (digits.length === 10 ? `PT-${digits.slice(-6)}` : '—');

  const settingButton = (active) =>
    `min-h-[48px] py-3 px-4 rounded-2xl text-base font-extrabold border-2 transition-all ${
      active
        ? 'border-[#0F766E] bg-teal-50 text-[#0F766E]'
        : 'border-slate-200 text-slate-600 bg-white hover:bg-[#F8FAFC]'
    }`;

  return (
    <div className="px-3 py-4 sm:p-6 space-y-5 max-w-3xl mx-auto min-w-0">
      <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">{t.tabProfile}</h1>

      {/* Profile Card */}
      <section className={`${cardCls} flex items-center gap-3 sm:gap-4`}>
        <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[#0F766E] text-white text-xl font-extrabold flex items-center justify-center shrink-0">
          {(patientProfile.name || 'P')
            .split(' ')
            .map((n) => n[0])
            .join('')
            .slice(0, 2)}
        </div>
        <div className="min-w-0 space-y-0.5">
          <div className="text-lg font-extrabold text-slate-900 truncate">{patientProfile.name}</div>
          <div className="text-sm text-slate-500 flex items-center gap-1.5">
            <Phone className="w-4 h-4 text-[#0F766E] shrink-0" />
            <span className="font-bold text-slate-700 break-words">{patientProfile.phone}</span>
          </div>
          <div className="text-sm text-slate-500 flex items-center gap-1.5">
            <IdCard className="w-4 h-4 text-[#0F766E] shrink-0" />
            <span>Patient ID: <span className="font-bold text-slate-700">{patientId}</span></span>
          </div>
          {(patientProfile.age || patientProfile.gender || patientProfile.bloodGroup) && (
            <div className="text-sm text-slate-400">
              {patientProfile.age ? `${patientProfile.age} yrs` : ''}
              {patientProfile.age && patientProfile.gender ? ' · ' : ''}
              {patientProfile.gender || ''}
              {patientProfile.bloodGroup ? ` · Blood ${patientProfile.bloodGroup}` : ''}
            </div>
          )}
        </div>
      </section>

      {/* Registered details (from registration), if present */}
      {(patientProfile.isRegistered || patientProfile.whatsappPhone || patientProfile.email) && (
        <section className={`${cardCls} space-y-2 text-base text-slate-600 break-words`}>
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#0F766E]">My Details</h2>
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
        </section>
      )}

      {/* Language */}
      <section className={`${cardCls} space-y-3`}>
        <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-500">
          <Globe className="w-5 h-5 text-[#0F766E]" />
          {t.language}: {patientProfile.language === 'ta' ? 'தமிழ்' : 'English'}
        </div>
        <div className="grid grid-cols-2 gap-3">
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
      </section>

      {/* Notifications */}
      <section className={`${cardCls} space-y-3`}>
        <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-500">
          <Bell className="w-5 h-5 text-[#0F766E]" />
          {t.notifications}: {patientProfile.notificationChannel}
        </div>
        <div className="grid grid-cols-2 gap-3">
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
      </section>

      {/* Recently Visited Clinics */}
      <section className={`${cardCls} space-y-3`}>
        <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-500">
          <History className="w-5 h-5 text-[#0F766E]" />
          {t.recentClinics}
        </div>
        {patientProfile.recentClinics.length === 0 ? (
          <div className="text-base text-slate-400">No recent clinic visits.</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {patientProfile.recentClinics.map((c, idx) => (
              <div key={idx} className="py-3 flex flex-col min-[480px]:flex-row min-[480px]:items-center justify-between gap-2.5 min-[480px]:gap-3">
                <div className="min-w-0">
                  <div className="text-base font-bold text-slate-900 break-words">{c.name}</div>
                  <div className="text-sm text-slate-500 mt-0.5 break-words">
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
                  className="inline-flex items-center justify-center gap-1.5 min-h-[48px] w-full min-[480px]:w-auto text-sm font-extrabold text-white bg-[#0F766E] hover:bg-[#115E59] px-4 rounded-2xl shrink-0"
                >
                  <RotateCw className="w-4 h-4" />
                  {t.rebook}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Doctor-set Next Visit (from the last completed consultation),
          below Recently Visited Clinics */}
      <FollowUpReminder
        t={t}
        onRebook={onRebookClinic}
        title={t.nextRevisitUpdate || 'Next Revisit Update'}
        showEmpty
      />

      {/* DPDP Privacy & Consent */}
      <section className={cardCls}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="w-6 h-6 text-[#0F766E] shrink-0 mt-0.5" />
            <div>
              <div className="text-base font-extrabold text-slate-900">{t.dpdpTitle}</div>
              <p className="text-sm text-slate-600 mt-0.5 leading-relaxed">{t.dpdpDesc}</p>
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
                patientProfile.dpdpConsent ? 'bg-[#0F766E]' : 'bg-slate-300'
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
        className="w-full min-h-[48px] py-3.5 px-4 rounded-2xl border-2 border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-base font-extrabold flex items-center justify-center gap-2 transition-colors"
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
