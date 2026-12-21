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
} from 'lucide-react';
import { useClinic } from '../ClinicContext';

export default function ProfileTab({ t, onRebookClinic }) {
  const { patientProfile, updatePatientProfile, wipePatientData } = useClinic();
  const [showWipeModal, setShowWipeModal] = useState(false);

  const handleConfirmWipe = () => {
    wipePatientData();
    setShowWipeModal(false);
  };

  return (
    <div className="p-4 sm:p-6 space-y-5">
      <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">{t.tabProfile}</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        <div className="space-y-4">
          {/* Patient Info Card */}
          <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#0F766E] text-white text-xl font-extrabold flex items-center justify-center shrink-0">
              {patientProfile.name
                .split(' ')
                .map((n) => n[0])
                .join('')
                .slice(0, 2)}
            </div>
            <div className="min-w-0">
              <div className="text-lg font-extrabold text-slate-900 truncate">
                {patientProfile.name}
              </div>
              <div className="text-xs text-slate-600 mt-0.5">
                {patientProfile.age} yrs · {patientProfile.gender} · Blood {patientProfile.bloodGroup}
              </div>
              <div className="text-sm font-bold text-[#0F766E] mt-0.5">
                {patientProfile.phone}
              </div>
            </div>
          </div>

          {/* Language Switch */}
          <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-3">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-500">
              <Globe className="w-4 h-4 text-[#0F766E]" />
              {t.language}
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { id: 'en', label: 'English' },
                { id: 'ta', label: 'தமிழ் (Tamil)' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => updatePatientProfile({ language: opt.id })}
                  className={`py-3 rounded-2xl text-sm font-extrabold border-2 transition-all ${
                    patientProfile.language === opt.id
                      ? 'border-[#0F766E] bg-teal-50 text-[#0F766E]'
                      : 'border-slate-200 text-slate-600'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Notification Preference */}
          <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-3">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-500">
              <Bell className="w-4 h-4 text-[#0F766E]" />
              {t.notifications}
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {['WhatsApp', 'SMS'].map((ch) => (
                <button
                  key={ch}
                  onClick={() => updatePatientProfile({ notificationChannel: ch })}
                  className={`py-3 rounded-2xl text-sm font-extrabold border-2 transition-all ${
                    patientProfile.notificationChannel === ch
                      ? 'border-[#0F766E] bg-teal-50 text-[#0F766E]'
                      : 'border-slate-200 text-slate-600'
                  }`}
                >
                  {ch}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {/* Recently Visited Clinics with Rebook Button */}
          <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-3">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-500">
              <History className="w-4 h-4 text-[#0F766E]" />
              {t.recentClinics}
            </div>
            {patientProfile.recentClinics.length === 0 ? (
              <div className="text-sm text-slate-400">No recent clinic visits.</div>
            ) : (
              <div className="divide-y divide-slate-100">
                {patientProfile.recentClinics.map((c, idx) => (
                  <div key={idx} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900 truncate">{c.name}</div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {c.doctor} · {c.lastVisit}
                      </div>
                    </div>
                    <button
                      onClick={() => onRebookClinic(c.clinicId || 'cauvery-clinic')}
                      className="inline-flex items-center gap-1 text-xs font-extrabold text-[#0F766E] bg-teal-50 hover:bg-teal-100 border border-teal-200 px-3 py-2 rounded-xl shrink-0"
                    >
                      <RotateCw className="w-3.5 h-3.5" />
                      {t.rebook}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* DPDP Privacy & Consent Toggle */}
          <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-5 h-5 text-[#0F766E] shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-extrabold text-slate-900">{t.dpdpTitle}</div>
                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{t.dpdpDesc}</p>
                </div>
              </div>
              <button
                onClick={() =>
                  updatePatientProfile({ dpdpConsent: !patientProfile.dpdpConsent })
                }
                className={`w-12 h-7 rounded-full transition-colors relative shrink-0 ${
                  patientProfile.dpdpConsent ? 'bg-[#0F766E]' : 'bg-slate-300'
                }`}
                aria-label="Toggle DPDP consent"
              >
                <span
                  className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow transition-transform ${
                    patientProfile.dpdpConsent ? 'left-6' : 'left-1'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Delete My Data (Instant Wipe) */}
          <button
            onClick={() => setShowWipeModal(true)}
            className="w-full py-3.5 rounded-2xl border-2 border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-sm font-extrabold flex items-center justify-center gap-2 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            {t.deleteData}
          </button>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showWipeModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden">
            <div className="bg-rose-600 text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold">
                <AlertTriangle className="w-4 h-4" />
                {t.deleteData}
              </div>
              <button onClick={() => setShowWipeModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <p className="text-sm text-slate-600 leading-relaxed">{t.deleteWarning}</p>
              <div className="flex gap-2 justify-end">
                <button
                  onClick={() => setShowWipeModal(false)}
                  className="px-4 py-2.5 text-xs font-semibold rounded-xl border border-slate-200 text-slate-700"
                >
                  {t.cancel}
                </button>
                <button
                  onClick={handleConfirmWipe}
                  className="px-4 py-2.5 text-xs font-bold rounded-xl bg-rose-600 hover:bg-rose-700 text-white"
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
