import React, { useMemo, useState } from 'react';
import {
  ShieldCheck,
  Phone,
  Mail,
  ArrowRight,
  CheckCircle2,
  UserPlus,
  LogIn,
  Stethoscope,
} from 'lucide-react';
import { useClinic } from './ClinicContext';

// Demo mode only: OTPs are generated per attempt and shown in a toast
// (there is no SMS/email provider yet). Set VITE_SHOW_DEMO=false in
// patient/.env to hide demo access in a real deployment.
const SHOW_DEMO = import.meta.env.VITE_SHOW_DEMO !== 'false';
const genOtp = () => String(Math.floor(1000 + Math.random() * 9000));

const inputCls =
  'w-full px-4 py-3 text-base font-medium border border-emerald-200 rounded-2xl bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900';
const labelCls = 'block text-sm font-bold text-slate-800 mb-1.5';

function YesNo({ label, value, onChange, detail, onDetail, detailPlaceholder }) {
  return (
    <div>
      <label className={labelCls}>{label}</label>
      <div className="flex gap-2">
        {['Yes', 'No'].map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => onChange(opt === 'Yes')}
            className={`flex-1 py-2.5 rounded-xl text-sm font-bold border-2 transition-all ${
              value === (opt === 'Yes')
                ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                : 'border-slate-200 text-slate-500 bg-white'
            }`}
          >
            {opt}
          </button>
        ))}
      </div>
      {value && (
        <input
          value={detail}
          onChange={(e) => onDetail(e.target.value)}
          placeholder={detailPlaceholder}
          className={`${inputCls} mt-2`}
        />
      )}
    </div>
  );
}

export default function PatientLogin({ onEntered }) {
  const { patientProfile, updatePatientProfile, showToast } = useClinic();
  const [view, setView] = useState('home'); // home | newOtp | existingOtp | register
  const [contact, setContact] = useState('');
  const [otp, setOtp] = useState('');
  const [expectedOtp, setExpectedOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);

  // Registration form
  const [form, setForm] = useState({
    name: '',
    dob: '',
    gender: 'Male',
    whatsappPhone: '',
    smsPhone: '',
    samePhone: true,
    email: '',
    currentLocation: '',
    area: '',
    preferredHospitalLocation: '',
    bloodGroup: '',
    hasDiabetes: false,
    diabetesDetails: '',
    hasHighBP: false,
    bpDetails: '',
    hasGenetic: false,
    geneticDetails: '',
    otherConditions: '',
  });
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  const age = useMemo(() => {
    if (!form.dob) return '';
    const dob = new Date(form.dob);
    if (Number.isNaN(dob.getTime())) return '';
    const today = new Date();
    let a = today.getFullYear() - dob.getFullYear();
    const m = today.getMonth() - dob.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) a -= 1;
    return a >= 0 ? a : '';
  }, [form.dob]);

  const sendOtp = (e) => {
    e.preventDefault();
    if (!contact.trim()) return;
    const code = genOtp();
    setExpectedOtp(code);
    setOtpSent(true);
    setOtp('');
    showToast(`Demo OTP sent to ${contact.trim()}: ${code}`);
  };

  const verifyOtp = (e) => {
    e.preventDefault();
    if (otp.trim() !== expectedOtp) {
      showToast('Invalid OTP. Please try again.', 'warning');
      return;
    }
    if (view === 'newOtp') {
      // Pre-fill contact-derived fields, then open registration
      const isEmail = contact.includes('@');
      setForm((f) => ({
        ...f,
        ...(isEmail ? { email: contact.trim() } : { whatsappPhone: contact.trim(), smsPhone: contact.trim() }),
      }));
      setView('register');
    } else {
      // Existing patient: retrieve saved profile, do not re-register.
      // Only update the phone/email used for login; keep stored profile intact.
      const isEmail = contact.includes('@');
      updatePatientProfile(
        isEmail ? { email: contact.trim() } : { phone: contact.trim() }
      );
      showToast('Signed in to Patient Portal');
      onEntered();
    }
  };

  const enterDemo = () => {
    showToast('Signed in as Demo Patient (Vignesh K.)');
    onEntered();
  };

  const submitRegistration = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.dob) {
      showToast('Please enter your full name and date of birth.', 'warning');
      return;
    }
    const whatsapp = form.whatsappPhone.trim();
    const sms = form.samePhone ? whatsapp : form.smsPhone.trim();
    updatePatientProfile({
      name: form.name.trim(),
      dob: form.dob,
      age: Number(age) || patientProfile.age || '',
      gender: form.gender,
      phone: whatsapp || sms || patientProfile.phone,
      whatsappPhone: whatsapp,
      smsPhone: sms,
      email: form.email.trim(),
      currentLocation: form.currentLocation.trim(),
      area: form.area.trim() || patientProfile.area,
      city: form.area.trim() || patientProfile.city,
      preferredHospitalLocation: form.preferredHospitalLocation.trim(),
      bloodGroup: form.bloodGroup.trim(),
      hasDiabetes: form.hasDiabetes,
      diabetesDetails: form.hasDiabetes ? form.diabetesDetails.trim() : '',
      hasHighBP: form.hasHighBP,
      bpDetails: form.hasHighBP ? form.bpDetails.trim() : '',
      hasGeneticDiseases: form.hasGenetic,
      geneticDiseaseDetails: form.hasGenetic ? form.geneticDetails.trim() : '',
      otherConditions: form.otherConditions.trim(),
      isRegistered: true,
    });
    showToast('Registration successful. Welcome to Cauvery Care.');
    onEntered();
  };

  const otpForm = (title, isNew) => (
    <div className="space-y-4">
      <h2 className="text-xl font-extrabold text-slate-900">{title}</h2>
      {!otpSent ? (
        <form onSubmit={sendOtp} className="space-y-4">
          <div>
            <label className={labelCls}>Phone number or email address</label>
            <div className="relative">
              {contact.includes('@') ? (
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              ) : (
                <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              )}
              <input
                required
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="+91 98422 XXXXX or you@email.com"
                className={`${inputCls} pl-10`}
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-3.5 rounded-2xl shadow-sm transition-colors"
          >
            Send OTP
          </button>
        </form>
      ) : (
        <form onSubmit={verifyOtp} className="space-y-4">
          <p className="text-sm text-slate-600">
            OTP sent to <strong className="text-slate-900">{contact}</strong>{' '}
            <button type="button" onClick={() => setOtpSent(false)} className="text-emerald-700 font-bold underline">
              Edit
            </button>
          </p>
          <div>
            <label className={labelCls}>Enter 4-digit OTP</label>
            <input
              required
              maxLength={4}
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder="Enter OTP"
              className={`${inputCls} text-center text-2xl font-mono tracking-[0.5em] font-extrabold`}
            />
          </div>
          <button
            type="submit"
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-3.5 rounded-2xl shadow-sm flex items-center justify-center gap-2 transition-colors"
          >
            Verify &amp; Continue <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      )}
      <button type="button" onClick={() => { setView('home'); setOtpSent(false); }} className="text-sm font-bold text-emerald-700 hover:underline">
        ← Back
      </button>
      {isNew && (
        <p className="text-xs text-slate-500">
          After OTP verification you will complete a short registration form.
        </p>
      )}
    </div>
  );

  return (
    <div className="flex-1 flex items-center justify-center p-4 sm:p-6 bg-[#f3faf5]">
      <div className="animate-page w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 bg-white rounded-3xl shadow-xl border border-emerald-100 overflow-hidden">
        {/* Branding side */}
        <div className="md:col-span-5 bg-emerald-50 text-slate-900 p-8 flex flex-col justify-between border-b md:border-b-0 md:border-r border-emerald-100">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-1.5 bg-white border border-emerald-200 text-emerald-700 text-xs font-extrabold px-3 py-1 rounded-full">
              Cauvery Clinic · Saravanampatti
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight">
              Cauvery Care Patient Portal
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Register, find nearby clinics, join a live queue, and track your visit.
            </p>
          </div>
          <div className="mt-8 space-y-2.5 text-xs text-slate-600 border-t border-emerald-100 pt-5">
            {['Live wait-time map across registered Coimbatore clinics', 'Zero-install token tracking & travel-aware ETA', 'Visit milestones synced with clinic, doctor & pharmacy'].map((line) => (
              <div key={line} className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{line}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="md:col-span-7 p-6 sm:p-8">
          {view === 'home' && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5">
                <div className="flex items-start gap-3">
                  <UserPlus className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <h2 className="font-extrabold text-slate-900">New Patient – Sign In</h2>
                    <p className="text-sm text-slate-600 mt-1">
                      First time here? Verify your phone or email with an OTP, then complete registration.
                    </p>
                    <button
                      onClick={() => setView('newOtp')}
                      className="mt-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-5 py-2.5 rounded-xl text-sm transition-colors"
                    >
                      Sign In
                    </button>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex items-start gap-3">
                  <LogIn className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <h2 className="font-extrabold text-slate-900">Already have access? Login</h2>
                    <p className="text-sm text-slate-600 mt-1">
                      Existing patients: sign in with your registered phone or email to continue — no registration needed.
                    </p>
                    <button
                      onClick={() => setView('existingOtp')}
                      className="mt-3 bg-white border-2 border-emerald-600 text-emerald-700 hover:bg-emerald-50 font-bold px-5 py-2.5 rounded-xl text-sm transition-colors"
                    >
                      Login
                    </button>
                  </div>
                </div>
              </div>

              {SHOW_DEMO && (
              <div className="rounded-2xl border border-dashed border-emerald-300 bg-white p-5">
                <div className="flex items-center gap-2 mb-1">
                  <Stethoscope className="w-4 h-4 text-emerald-600" />
                  <h3 className="font-bold text-slate-800 text-sm">Temporary Demo Access</h3>
                </div>
                <p className="text-xs text-slate-500 mb-3">Development/demo only.</p>
                <div className="flex flex-wrap gap-2">
                  <button onClick={enterDemo} className="bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 font-bold px-4 py-2.5 rounded-xl text-sm">
                    Demo Patient
                  </button>
                  <button onClick={enterDemo} className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2.5 rounded-xl text-sm">
                    Demo Patient (Vignesh K.)
                  </button>
                </div>
              </div>
              )}

              <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-3 flex items-start gap-2.5 text-xs text-emerald-900">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Protected under India DPDP Act. We only store essential queue &amp; visit data with your consent.</span>
              </div>
            </div>
          )}

          {view === 'newOtp' && otpForm('New Patient – Sign In', true)}
          {view === 'existingOtp' && otpForm('Existing Patient Login', false)}

          {view === 'register' && (
            <form onSubmit={submitRegistration} className="space-y-6">
              <h2 className="text-xl font-extrabold text-slate-900">Patient Registration</h2>

              <fieldset className="space-y-3">
                <legend className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">Personal Information</legend>
                <div>
                  <label className={labelCls}>Full Name *</label>
                  <input required value={form.name} onChange={(e) => set({ name: e.target.value })} placeholder="Enter your full name" className={inputCls} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className={labelCls}>Date of Birth *</label>
                    <input required type="date" value={form.dob} onChange={(e) => set({ dob: e.target.value })} className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls}>Age</label>
                    <input readOnly value={age} placeholder="Auto-calculated" className={`${inputCls} bg-emerald-50`} />
                  </div>
                  <div>
                    <label className={labelCls}>Gender</label>
                    <select value={form.gender} onChange={(e) => set({ gender: e.target.value })} className={inputCls}>
                      <option>Male</option>
                      <option>Female</option>
                    </select>
                  </div>
                </div>
              </fieldset>

              <fieldset className="space-y-3">
                <legend className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">Contact Information</legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className={labelCls}>Phone Number for WhatsApp</label>
                    <input type="tel" value={form.whatsappPhone} onChange={(e) => set({ whatsappPhone: e.target.value, ...(form.samePhone ? { smsPhone: e.target.value } : {}) })} placeholder="+91 98422 XXXXX" className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls}>Phone Number for SMS</label>
                    <input type="tel" value={form.smsPhone} disabled={form.samePhone} onChange={(e) => set({ smsPhone: e.target.value })} placeholder="+91 98422 XXXXX" className={`${inputCls} ${form.samePhone ? 'bg-slate-50 text-slate-500' : ''}`} />
                  </div>
                </div>
                <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                  <input type="checkbox" checked={form.samePhone} onChange={(e) => set({ samePhone: e.target.checked, ...(e.target.checked ? { smsPhone: form.whatsappPhone } : {}) })} className="rounded border-emerald-300 text-emerald-600" />
                  Use the same number for WhatsApp and SMS
                </label>
                <div>
                  <label className={labelCls}>Email Address</label>
                  <input type="email" value={form.email} onChange={(e) => set({ email: e.target.value })} placeholder="you@email.com" className={inputCls} />
                </div>
              </fieldset>

              <fieldset className="space-y-3">
                <legend className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">Location Information</legend>
                <div>
                  <label className={labelCls}>Current Location</label>
                  <input value={form.currentLocation} onChange={(e) => set({ currentLocation: e.target.value })} placeholder="e.g. Saravanampatti" className={inputCls} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className={labelCls}>City / Area</label>
                    <input value={form.area} onChange={(e) => set({ area: e.target.value })} placeholder="e.g. Coimbatore" className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls}>Preferred Hospital Location</label>
                    <input value={form.preferredHospitalLocation} onChange={(e) => set({ preferredHospitalLocation: e.target.value })} placeholder="Preferred clinic / hospital" className={inputCls} />
                  </div>
                </div>
              </fieldset>

              <fieldset className="space-y-3">
                <legend className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">Medical Information</legend>
                <div>
                  <label className={labelCls}>Blood Group</label>
                  <select value={form.bloodGroup} onChange={(e) => set({ bloodGroup: e.target.value })} className={inputCls}>
                    <option value="">Select blood group</option>
                    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((g) => <option key={g}>{g}</option>)}
                  </select>
                </div>
                <YesNo label="Do you have Diabetes (Sugar)?" value={form.hasDiabetes} onChange={(v) => set({ hasDiabetes: v })} detail={form.diabetesDetails} onDetail={(v) => set({ diabetesDetails: v })} detailPlaceholder="Medicine / details (optional)" />
                <YesNo label="Do you have High Blood Pressure (BP)?" value={form.hasHighBP} onChange={(v) => set({ hasHighBP: v })} detail={form.bpDetails} onDetail={(v) => set({ bpDetails: v })} detailPlaceholder="Medicine / details (optional)" />
                <YesNo label="Any genetic or hereditary diseases?" value={form.hasGenetic} onChange={(v) => set({ hasGenetic: v })} detail={form.geneticDetails} onDetail={(v) => set({ geneticDetails: v })} detailPlaceholder="Please specify" />
                <div>
                  <label className={labelCls}>Any other existing medical conditions?</label>
                  <textarea value={form.otherConditions} onChange={(e) => set({ otherConditions: e.target.value })} placeholder="Allergies, asthma, etc. (optional)" rows={2} className={inputCls} />
                </div>
              </fieldset>

              <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-3.5 rounded-2xl shadow-sm transition-colors">
                Complete Registration &amp; Continue
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
