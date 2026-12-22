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
  MapPin,
  Clock,
  Languages,
  Star,
} from 'lucide-react';
import { useClinic } from './ClinicContext';
import { formatIndianPhone, isValidIndianMobile, isValidEmail, digitsOnly } from './phone';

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
  const { patientProfile, updatePatientProfile, showToast, clinics } = useClinic();
  const [view, setView] = useState('home'); // home | register
  const [homeMode, setHomeMode] = useState('new'); // 'new' | 'existing' (segmented toggle)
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
    if (contact.includes('@')) {
      if (!isValidEmail(contact)) {
        showToast('Please enter a valid email address.', 'warning');
        return;
      }
    } else if (!isValidIndianMobile(contact)) {
      showToast('Please enter a valid 10-digit mobile number (starting 6–9).', 'warning');
      return;
    }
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
    if (homeMode === 'new') {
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
    if ((whatsapp && !isValidIndianMobile(whatsapp)) || (sms && !isValidIndianMobile(sms))) {
      showToast('Please enter a valid 10-digit mobile number with +91 (starting 6–9).', 'warning');
      return;
    }
    if (form.email.trim() && !isValidEmail(form.email)) {
      showToast('Please enter a valid email address.', 'warning');
      return;
    }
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

  const pilotClinic = clinics?.find((c) => c.isPilot) || clinics?.[0];

  return (
    <div className="flex-1 flex items-center justify-center p-4 sm:p-6 bg-[#f3faf5]">
      <div className={`animate-page w-full ${view === 'register' ? 'max-w-3xl' : 'max-w-4xl'} grid grid-cols-1 md:grid-cols-12 bg-white rounded-3xl shadow-xl border border-emerald-100 overflow-hidden`}>
        {/* Branding side (Option A split-screen panel) */}
        {view !== 'register' && (
        <div className="relative overflow-hidden md:col-span-5 bg-gradient-to-br from-emerald-400 via-emerald-500 to-teal-600 text-white p-6 sm:p-8 flex flex-col justify-between">
          <Stethoscope className="absolute -right-10 -bottom-10 w-52 h-52 text-white/10 rotate-12 pointer-events-none" />
          <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-white/10 pointer-events-none" />
          <div className="absolute top-24 -left-20 w-40 h-40 rounded-full bg-white/10 pointer-events-none" />
          <div className="relative space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white text-emerald-700 font-extrabold text-lg flex items-center justify-center shadow-sm">O</div>
              <div>
                <div className="font-extrabold leading-none">Cauvery Care</div>
                <div className="text-[11px] text-emerald-100 mt-0.5">ORDINENS TECH · Coimbatore</div>
              </div>
            </div>
            <h1 className="text-2xl sm:text-[28px] font-extrabold leading-tight">
              Your clinic visit, without the waiting-room chaos.
            </h1>
            <p className="hidden sm:block text-sm text-emerald-50 leading-relaxed">
              Register in a minute, find nearby clinics, join the live queue from home, and track every step till you collect your medicines.
            </p>
            <div className="hidden sm:block space-y-2.5 pt-1">
              {[
                { icon: MapPin, text: 'Registered clinics near you on a live map' },
                { icon: Clock, text: 'Live queue position & travel-aware leave-by alert' },
                { icon: CheckCircle2, text: 'Visit milestones synced with clinic, doctor & pharmacy' },
                { icon: Languages, text: 'English & தமிழ் on every page' },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-3 bg-white/10 border border-white/15 rounded-xl px-3.5 py-2.5">
                  <Icon className="w-4 h-4 shrink-0 text-emerald-100" />
                  <span className="text-xs font-semibold text-emerald-50">{text}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="relative mt-6 sm:mt-8 space-y-3">
            {pilotClinic && (
              <div className="flex items-center gap-2.5 bg-white text-slate-800 rounded-2xl px-3.5 py-2.5 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                <span className="text-xs font-bold truncate">Live now · {pilotClinic.name} · ~{pilotClinic.waitRange} wait</span>
              </div>
            )}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] font-semibold text-emerald-50">
              <span className="inline-flex items-center gap-1"><Star className="w-3.5 h-3.5 fill-amber-300 text-amber-300" /> 4.8 patient rating</span>
              <span>No app download</span>
              <span className="inline-flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5" /> DPDP protected</span>
            </div>
          </div>
        </div>
        )}

        <div className={view === 'register' ? 'md:col-span-12 p-6 sm:p-8' : 'md:col-span-7 p-6 sm:p-8'}>
          {view === 'home' && (
            <div className="space-y-5">
              <div>
                <h2 className="text-2xl font-extrabold text-slate-900">{homeMode === 'new' ? 'New Patient – Sign In' : 'Already have access? Login'}</h2>
                <p className="text-sm text-slate-500 mt-1">{homeMode === 'new' ? 'First time here? Verify with an OTP, then complete a short registration.' : 'Sign in with your registered phone or email — your profile loads automatically, no registration needed.'}</p>
              </div>

              <div className="flex bg-emerald-50 border border-emerald-100 p-1 rounded-2xl" role="tablist" aria-label="Login type">
                <button
                  type="button" role="tab" aria-selected={homeMode === 'new'}
                  onClick={() => { setHomeMode('new'); setOtpSent(false); }}
                  className={`flex-1 inline-flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-all ${homeMode === 'new' ? 'bg-emerald-600 text-white shadow-sm' : 'text-emerald-800 hover:bg-white'}`}
                >
                  <UserPlus className="w-4 h-4" /> New Patient
                </button>
                <button
                  type="button" role="tab" aria-selected={homeMode === 'existing'}
                  onClick={() => { setHomeMode('existing'); setOtpSent(false); }}
                  className={`flex-1 inline-flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-all ${homeMode === 'existing' ? 'bg-emerald-600 text-white shadow-sm' : 'text-emerald-800 hover:bg-white'}`}
                >
                  <LogIn className="w-4 h-4" /> Existing Login
                </button>
              </div>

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
                      <input required inputMode={contact.includes('@') ? 'email' : 'tel'} value={contact} onChange={(e) => { const v = e.target.value; setContact(v.includes('@') || contact.includes('@') ? v : formatIndianPhone(v)); }} placeholder="+91 98422 XXXXX or you@email.com" className={`${inputCls} pl-10`} />
                    </div>
                  </div>
                  <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-3.5 rounded-2xl shadow-sm transition-colors">
                    Send OTP
                  </button>
                  {homeMode === 'new' && <p className="text-xs text-slate-400 text-center">After OTP verification you will complete the registration form.</p>}
                </form>
              ) : (
                <form onSubmit={verifyOtp} className="space-y-4">
                  <p className="text-sm text-slate-600">
                    OTP sent to <strong className="text-slate-900">{contact}</strong>{' ' }
                    <button type="button" onClick={() => setOtpSent(false)} className="text-emerald-700 font-bold underline">Edit</button>
                  </p>
                  <div>
                    <label className={labelCls}>Enter 4-digit OTP</label>
                    <input required inputMode="numeric" autoComplete="one-time-code" maxLength={4} value={otp} onChange={(e) => setOtp(digitsOnly(e.target.value, 4))} placeholder="Enter OTP" className={`${inputCls} text-center text-2xl font-mono tracking-[0.5em] font-extrabold`} />
                  </div>
                  <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-3.5 rounded-2xl shadow-sm flex items-center justify-center gap-2 transition-colors">
                    Verify &amp; Continue <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              )}

              {SHOW_DEMO && (
                <div className="text-center text-sm text-slate-500 pt-1">
                  Demo access:
                  <button type="button" onClick={enterDemo} className="text-emerald-700 font-bold hover:underline ml-1.5">Demo Patient</button>
                  {' · '}
                  <button type="button" onClick={enterDemo} className="text-emerald-700 font-bold hover:underline">Demo Patient (Vignesh K.)</button>
                </div>
              )}

              <div className="flex items-start gap-2 text-[11px] text-slate-400">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0 mt-0.5 text-emerald-500" />
                <span>Protected under India DPDP Act. We only store essential queue &amp; visit data with your consent.</span>
              </div>
            </div>
          )}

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
                    <input required type="date" max={new Date().toISOString().slice(0, 10)} value={form.dob} onChange={(e) => set({ dob: e.target.value })} className={inputCls} />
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
                    <input type="tel" inputMode="tel" autoComplete="tel" value={form.whatsappPhone} onChange={(e) => { const v = formatIndianPhone(e.target.value); set({ whatsappPhone: v, ...(form.samePhone ? { smsPhone: v } : {}) }); }} placeholder="+91 98422 XXXXX" className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls}>Phone Number for SMS</label>
                    <input type="tel" inputMode="tel" autoComplete="tel" value={form.smsPhone} disabled={form.samePhone} onChange={(e) => set({ smsPhone: formatIndianPhone(e.target.value) })} placeholder="+91 98422 XXXXX" className={`${inputCls} ${form.samePhone ? 'bg-slate-50 text-slate-500' : ''}`} />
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
