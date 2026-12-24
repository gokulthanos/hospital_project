import React, { useMemo, useState } from 'react';
import {
  ShieldCheck,
  ArrowRight,
  UserPlus,
  LogIn,
} from 'lucide-react';
import { useClinic } from './ClinicContext';
import { formatIndianPhone, isValidIndianMobile, isValidEmail, digitsOnly, phoneDigits } from './phone';

// Demo mode only: OTPs are generated per attempt and shown in a toast
// (there is no SMS/email provider yet). Set VITE_SHOW_DEMO=false in
// patient/.env to hide demo access in a real deployment.
const SHOW_DEMO = import.meta.env.VITE_SHOW_DEMO !== 'false';
const genOtp = () => String(Math.floor(1000 + Math.random() * 9000));

const inputCls =
  'w-full min-h-[48px] px-4 py-3 text-base font-medium border border-slate-200 rounded-2xl bg-white focus:outline-none focus:ring-2 focus:ring-[#0F766E] text-slate-900';
const labelCls = 'block text-sm font-bold text-slate-800 mb-1.5';
const sectionCls = 'space-y-4 min-w-0 bg-[#F8FAFC] border border-slate-100 rounded-2xl p-4 sm:p-5';
const legendCls = 'text-xs font-extrabold uppercase tracking-wider text-[#0F766E]';

function YesNo({ label, value, onChange, detail, onDetail, detailPlaceholder }) {
  return (
    <div>
      <label className={labelCls}>{label}</label>
      <div className="flex gap-2">
        {['Yes', 'No'].map((opt) => (
          <button
            key={opt}
            type="button"
            aria-pressed={value === (opt === 'Yes')}
            onClick={() => onChange(opt === 'Yes')}
            className={`flex-1 min-h-[48px] py-2.5 rounded-xl text-base font-bold border-2 transition-all ${
              value === (opt === 'Yes')
                ? 'border-[#0F766E] bg-teal-50 text-[#0F766E]'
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
  const [view, setView] = useState('home'); // home | register
  const [homeMode, setHomeMode] = useState('new'); // 'new' | 'existing' (segmented toggle)
  const [contact, setContact] = useState(''); // 10 national digits; +91 is fixed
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
    if (!isValidIndianMobile(contact)) {
      showToast('Please enter a valid 10-digit mobile number (starting 6–9).', 'warning');
      return;
    }
    const code = genOtp();
    setExpectedOtp(code);
    setOtpSent(true);
    setOtp('');
    showToast(`Demo OTP sent to ${formatIndianPhone(contact)}: ${code}`);
  };

  const verifyOtp = (e) => {
    e.preventDefault();
    if (otp.trim() !== expectedOtp) {
      showToast('Invalid OTP. Please try again.', 'warning');
      return;
    }
    if (homeMode === 'new') {
      // Pre-fill phone fields, then open registration
      const phone = formatIndianPhone(contact);
      setForm((f) => ({
        ...f,
        whatsappPhone: phone,
        smsPhone: phone,
      }));
      setView('register');
    } else {
      // Existing patient: retrieve saved profile, do not re-register.
      // Only update the phone used for login; keep stored profile intact.
      updatePatientProfile({ phone: formatIndianPhone(contact) });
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

  return (
    <div className="flex-1 flex items-start justify-center p-3 sm:p-6 bg-[#F8FAFC] min-w-0">
      <div className={`animate-page w-full min-w-0 ${view === 'register' ? 'max-w-3xl' : 'max-w-lg'} bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden`}>
        <div className="bg-[#0F766E] text-white px-4 sm:px-6 py-4 flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-white text-[#0F766E] font-extrabold text-lg flex items-center justify-center shrink-0">O</div>
          <div>
            <div className="font-extrabold leading-none">Cauvery Care</div>
            <div className="text-xs text-teal-50 mt-0.5">ORDINENS TECH · Coimbatore</div>
          </div>
        </div>

        <div className="p-4 min-[420px]:p-6 sm:p-8 min-w-0">
          {view === 'home' && (
            <div className="space-y-5">
              <div>
                <h1 className="text-[22px] sm:text-2xl font-extrabold text-slate-900 break-words">{homeMode === 'new' ? 'New Patient Sign-In' : 'Existing Patient Login'}</h1>
                <p className="text-base text-slate-500 mt-1">{homeMode === 'new' ? 'First time here? Verify with an OTP, then complete a short registration.' : 'Sign in with your registered phone number — your profile loads automatically, no registration needed.'}</p>
              </div>

              <div className="flex flex-col min-[420px]:flex-row bg-[#F8FAFC] border border-slate-200 p-1 rounded-2xl" role="tablist" aria-label="Login type">
                <button
                  type="button" role="tab" aria-selected={homeMode === 'new'}
                  onClick={() => { setHomeMode('new'); setOtpSent(false); }}
                  className={`flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 px-2 py-2.5 rounded-xl text-sm leading-tight text-center font-bold transition-all ${homeMode === 'new' ? 'bg-[#0F766E] text-white shadow-sm' : 'text-slate-600 hover:bg-white'}`}
                >
                  <UserPlus className="w-4 h-4 shrink-0" /> <span>New Patient Sign-In</span>
                </button>
                <button
                  type="button" role="tab" aria-selected={homeMode === 'existing'}
                  onClick={() => { setHomeMode('existing'); setOtpSent(false); }}
                  className={`flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 px-2 py-2.5 rounded-xl text-sm leading-tight text-center font-bold transition-all ${homeMode === 'existing' ? 'bg-[#0F766E] text-white shadow-sm' : 'text-slate-600 hover:bg-white'}`}
                >
                  <LogIn className="w-4 h-4 shrink-0" /> <span>Existing Patient Login</span>
                </button>
              </div>

              {!otpSent ? (
                <form onSubmit={sendOtp} className="space-y-4">
                  <div>
                    <label className={labelCls} htmlFor="login-phone">Mobile Number</label>
                    <div className="flex min-h-[48px] w-full border border-slate-200 rounded-2xl bg-white overflow-hidden focus-within:ring-2 focus-within:ring-[#0F766E]">
                      <span className="flex items-center px-4 bg-[#F8FAFC] border-r border-slate-200 text-base font-extrabold text-slate-700 shrink-0" aria-hidden="true">+91</span>
                      <input
                        id="login-phone"
                        required
                        type="tel"
                        inputMode="numeric"
                        autoComplete="tel-national"
                        maxLength={10}
                        value={contact}
                        onChange={(e) => setContact(phoneDigits(e.target.value))}
                        placeholder="98422 XXXXX"
                        className="flex-1 min-w-0 min-h-[48px] px-4 text-base font-medium focus:outline-none text-slate-900"
                      />
                    </div>
                    <p className="text-sm text-slate-400 mt-1.5">Enter your 10-digit mobile number.</p>
                  </div>
                  <button type="submit" className="w-full min-h-[48px] bg-[#0F766E] hover:bg-[#115E59] text-white text-base font-extrabold px-4 py-3.5 rounded-2xl shadow-sm transition-colors">
                    Send OTP
                  </button>
                  {homeMode === 'new' && <p className="text-sm text-slate-400 text-center">After OTP verification you will complete the registration form.</p>}
                </form>
              ) : (
                <form onSubmit={verifyOtp} className="space-y-4">
                  <p className="text-base text-slate-600">
                    OTP sent to <strong className="text-slate-900">{formatIndianPhone(contact)}</strong>{' '}
                    <button type="button" onClick={() => setOtpSent(false)} className="text-[#0F766E] font-bold underline">Edit</button>
                  </p>
                  <div>
                    <label className={labelCls} htmlFor="login-otp">Enter 4-digit OTP</label>
                    <input id="login-otp" required inputMode="numeric" autoComplete="one-time-code" maxLength={4} value={otp} onChange={(e) => setOtp(digitsOnly(e.target.value, 4))} placeholder="Enter OTP" className={`${inputCls} text-center text-xl sm:text-2xl font-mono tracking-[0.3em] sm:tracking-[0.5em] font-extrabold`} />
                  </div>
                  <button type="submit" className="w-full min-h-[48px] bg-[#0F766E] hover:bg-[#115E59] text-white text-base font-extrabold px-4 py-3.5 rounded-2xl shadow-sm flex items-center justify-center gap-2 transition-colors">
                    Verify &amp; Continue <ArrowRight className="w-5 h-5" />
                  </button>
                </form>
              )}

              {SHOW_DEMO && (
                <button
                  type="button"
                  onClick={enterDemo}
                  className="w-full min-h-[48px] px-4 rounded-2xl border border-slate-200 bg-white hover:bg-[#F8FAFC] text-slate-600 text-sm font-bold"
                >
                  Demo Patient
                </button>
              )}

              <div className="flex items-start gap-2 text-sm text-slate-400">
                <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-[#0F766E]" />
                <span>Protected under India DPDP Act. We only store essential queue &amp; visit data with your consent.</span>
              </div>
            </div>
          )}

          {view === 'register' && (
            <form onSubmit={submitRegistration} className="space-y-6">
              <h2 className="text-xl font-extrabold text-slate-900">Patient Registration</h2>

              <fieldset className={sectionCls}>
                <legend className={legendCls}>Personal</legend>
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
                    <input readOnly value={age} placeholder="Auto-calculated" className={`${inputCls} bg-teal-50`} />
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

              <fieldset className={sectionCls}>
                <legend className={legendCls}>Contact</legend>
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
                <label className="flex items-start sm:items-center gap-2.5 min-h-[48px] py-2 text-sm sm:text-base leading-snug text-slate-700 cursor-pointer">
                  <input type="checkbox" checked={form.samePhone} onChange={(e) => set({ samePhone: e.target.checked, ...(e.target.checked ? { smsPhone: form.whatsappPhone } : {}) })} className="w-5 h-5 shrink-0 mt-0.5 sm:mt-0 rounded border-slate-300 text-[#0F766E]" />
                  <span>Use the same number for WhatsApp and SMS</span>
                </label>
                <div>
                  <label className={labelCls}>Email Address</label>
                  <input type="email" value={form.email} onChange={(e) => set({ email: e.target.value })} placeholder="you@email.com" className={inputCls} />
                </div>
              </fieldset>

              <fieldset className={sectionCls}>
                <legend className={legendCls}>Location</legend>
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

              <fieldset className={sectionCls}>
                <legend className={legendCls}>Medical Basics</legend>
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

              <button type="submit" className="w-full min-h-[48px] bg-[#0F766E] hover:bg-[#115E59] text-white text-base font-extrabold px-4 py-3.5 rounded-2xl shadow-sm transition-colors">
                Complete Registration &amp; Continue
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
