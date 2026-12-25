import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ShieldCheck,
  ArrowRight,
  UserPlus,
  LogIn,
  MapPin,
  HeartPulse,
  Zap,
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
const labelCls =
  'block text-sm [@media(max-height:820px)]:text-[13px] font-bold text-slate-800 mb-1 sm:mb-1.5 [@media(max-height:820px)]:mb-1';
const sectionCls = 'space-y-4 min-w-0 bg-[#F8FAFC] border border-slate-100 rounded-2xl p-4 sm:p-5';
const legendCls = 'text-xs font-extrabold uppercase tracking-wider text-[#0F766E]';

// Single-language UI strings — only the selected language renders.
// (+91, OTP, ORDINENS TECH and digits stay in English in both.)
const STRINGS = {
  en: {
    clinicTitle: 'Cauvery Care — Cauvery Clinic',
    clinicLocation: 'Saravanampatti, Coimbatore • Live Queue & Care',
    bannerTitle: 'Skip the waiting room.',
    bannerSub: 'Know exactly when to leave home.',
    newTab: 'New Patient',
    existingTab: 'Existing Patient',
    newTitle: 'New Patient Sign-In',
    newDesc: 'First time here? Verify with an OTP, then complete a short registration.',
    existingTitle: 'Existing Patient Login',
    existingDesc: 'Sign in with your registered phone number — your profile loads automatically, no registration needed.',
    mobileLabel: 'Mobile Number',
    mobilePh: '[Enter 10-digit mobile number]',
    mobileHelper: 'Starts with 6, 7, 8, or 9 • 10 digits only',
    phoneError: 'Please enter a valid 10-digit mobile number starting with 6, 7, 8, or 9.',
    sendOtpNote: 'After OTP verification you will complete the registration form.',
    continueWithOtp: 'Continue with OTP →',
    otpSentTo: 'OTP sent to',
    edit: 'Edit',
    enterOtp: 'Enter 4-digit OTP',
    verifyContinue: 'Verify & Continue →',
    resendOtp: 'Resend OTP',
    demoAccess: 'Demo Patient Access',
    footerConsent: 'By signing in, you agree to basic care guidelines.',
    footerPrivacy: 'Protected under India DPDP Act, 2023 • Minimal & Secure Patient Privacy',
    registerTitle: 'Patient Registration',
    personal: 'Personal',
    contact: 'Contact',
    location: 'Location',
    medicalBasics: 'Medical Basics',
    fullName: 'Full Name *',
    fullNamePh: 'Enter your full name',
    dob: 'Date of Birth *',
    age: 'Age',
    agePh: 'Auto-calculated',
    gender: 'Gender',
    male: 'Male',
    female: 'Female',
    whatsapp: 'Phone Number for WhatsApp',
    sms: 'Phone Number for SMS',
    phonePh: '+91 98422 XXXXX',
    sameAsWhatsApp: 'Same as WhatsApp',
    email: 'Email Address',
    emailPh: 'you@email.com',
    currentLocation: 'Current Location',
    currentLocationPh: 'e.g. Saravanampatti',
    area: 'City / Area',
    areaPh: 'e.g. Coimbatore',
    preferredHospital: 'Preferred Hospital Location',
    preferredHospitalPh: 'Preferred clinic / hospital',
    bloodGroup: 'Blood Group',
    bloodGroupPh: 'Select blood group',
    diabetes: 'Do you have Diabetes (Sugar)?',
    diabetesPh: 'Medicine / details (optional)',
    highBp: 'Do you have High Blood Pressure (BP)?',
    bpPh: 'Medicine / details (optional)',
    genetic: 'Any genetic or hereditary diseases?',
    geneticPh: 'Please specify',
    otherConditions: 'Any other existing medical conditions?',
    otherPh: 'Allergies, asthma, etc. (optional)',
    completeRegistration: 'Complete Registration & Continue',
    yes: 'Yes',
    no: 'No',
  },
  ta: {
    clinicTitle: 'காவேரி கேர் — காவேரி கிளினிக்',
    clinicLocation: 'சரவணம்பட்டி, கோயம்புத்தூர் • நேரடி வரிசை & பராமரிப்பு',
    bannerTitle: 'காத்திருப்பதைத் தவிர்க்கவும்.',
    bannerSub: 'வீட்டிலிருந்து கிளம்ப வேண்டிய நேரத்தை அறியுங்கள்.',
    newTab: 'புதிய நோயாளி',
    existingTab: 'ஏற்கனவே வந்தவர்',
    newTitle: 'புதிய நோயாளி உள்நுழைவு',
    newDesc: 'முதல் முறையா? OTP மூலம் சரிபார்த்து, சிறிய பதிவை நிரப்பவும்.',
    existingTitle: 'ஏற்கனவே வந்தவர் உள்நுழைவு',
    existingDesc: 'பதிவு செய்த மொபைல் எண்ணுடன் உள்நுழையவும் — உங்கள் சுயவிவரம் தானாக ஏற்றப்படும், பதிவு தேவையில்லை.',
    mobileLabel: 'மொபைல் எண்',
    mobilePh: '[10-இலக்க மொபைல் எண்ணை உள்ளிடவும்]',
    mobileHelper: '6, 7, 8 அல்லது 9 இல் தொடங்க வேண்டும் • 10 இலக்கங்கள் மட்டும்',
    phoneError: '6, 7, 8 அல்லது 9 இல் தொடங்கும் சரியான 10 இலக்க மொபைல் எண்ணை உள்ளிடவும்.',
    sendOtpNote: 'OTP சரிபார்ப்பிற்குப் பிறகு, பதிவுப் படிவத்தை நிரப்பவும்.',
    continueWithOtp: 'OTP மூலம் தொடரவும் →',
    otpSentTo: 'OTP அனுப்பப்பட்டது:',
    edit: 'மாற்றுக',
    enterOtp: '4 இலக்க OTP ஐ உள்ளிடவும்',
    verifyContinue: 'சரிபார்த்து தொடரவும் →',
    resendOtp: 'OTP மீண்டும் அனுப்புக',
    demoAccess: 'டெமோ நோயாளி அணுகல்',
    footerConsent: 'உள்நுழைவதன் மூலம், அடிப்படை பராமரிப்பு வழிகாட்டுதல்களுக்கு நீங்கள் ஒப்புக்கொள்கிறீர்கள்.',
    footerPrivacy: 'இந்திய DPDP சட்டம், 2023 இன் கீழ் பாதுகாக்கப்படுகிறது • குறைந்தபட்ச & பாதுகாப்பான நோயாளி தனியுரிமை',
    registerTitle: 'நோயாளி பதிவு',
    personal: 'தனிப்பட்ட விவரங்கள்',
    contact: 'தொடர்பு',
    location: 'இருப்பிடம்',
    medicalBasics: 'மருத்துவ அடிப்படைகள்',
    fullName: 'முழு பெயர் *',
    fullNamePh: 'உங்கள் முழு பெயரை உள்ளிடவும்',
    dob: 'பிறந்த தேதி *',
    age: 'வயது',
    agePh: 'தானாகக் கணக்கிடப்படும்',
    gender: 'பாலினம்',
    male: 'ஆண்',
    female: 'பெண்',
    whatsapp: 'வாட்ஸ்அப் எண்',
    sms: 'SMS எண்',
    phonePh: '+91 98422 XXXXX',
    sameAsWhatsApp: 'வாட்ஸ்அப் எண்ணே',
    email: 'மின்னஞ்சல் முகவரி',
    emailPh: 'you@email.com',
    currentLocation: 'தற்போதைய இருப்பிடம்',
    currentLocationPh: 'எ.கா. சரவணம்பட்டி',
    area: 'நகரம் / பகுதி',
    areaPh: 'எ.கா. கோயம்புத்தூர்',
    preferredHospital: 'விரும்பும் மருத்துவமனை இருப்பிடம்',
    preferredHospitalPh: 'விரும்பும் கிளினிக் / மருத்துவமனை',
    bloodGroup: 'இரத்த வகை',
    bloodGroupPh: 'இரத்த வகையைத் தேர்ந்தெடுக்கவும்',
    diabetes: 'நீரிழிவு (சர்க்கரை) உள்ளதா?',
    diabetesPh: 'மருந்து / விவரங்கள் (விருப்பம்)',
    highBp: 'உயர் இரத்த அழுத்தம் (BP) உள்ளதா?',
    bpPh: 'மருந்து / விவரங்கள் (விருப்பம்)',
    genetic: 'மரபணு / பரம்பரை நோய்கள் உள்ளதா?',
    geneticPh: 'குறிப்பிடவும்',
    otherConditions: 'வேறு மருத்துவ நிலைமைகள் உள்ளதா?',
    otherPh: 'ஒவ்வாமை, ஆஸ்துமா போன்றவை (விருப்பம்)',
    completeRegistration: 'பதிவை முடித்து தொடரவும்',
    yes: 'ஆம்',
    no: 'இல்லை',
  },
};

function YesNo({ label, value, onChange, detail, onDetail, detailPlaceholder, yesLabel = 'Yes', noLabel = 'No' }) {
  return (
    <div>
      <label className={labelCls}>{label}</label>
      <div className="flex gap-2">
        {[
          { opt: 'Yes', text: yesLabel },
          { opt: 'No', text: noLabel },
        ].map(({ opt, text }) => (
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
            {text}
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
  const [phoneError, setPhoneError] = useState(false);
  const [otp, setOtp] = useState('');
  const [expectedOtp, setExpectedOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [resendIn, setResendIn] = useState(0);
  const otpRefs = useRef([]);

  const lang = patientProfile.language === 'ta' ? 'ta' : 'en';
  const L = STRINGS[lang];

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

  // Resend countdown (demo OTP)
  useEffect(() => {
    if (!otpSent || resendIn <= 0) return undefined;
    const id = setInterval(() => setResendIn((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [otpSent, resendIn]);

  // Autofocus the first OTP box when the OTP step appears
  useEffect(() => {
    if (!otpSent) return undefined;
    const id = setTimeout(() => otpRefs.current[0]?.focus(), 60);
    return () => clearTimeout(id);
  }, [otpSent]);

  const dispatchOtp = () => {
    const code = genOtp();
    setExpectedOtp(code);
    setOtpSent(true);
    setOtp('');
    setResendIn(25);
    showToast(`Demo OTP sent to ${formatIndianPhone(contact)}: ${code}`);
  };

  const sendOtp = (e) => {
    if (e) e.preventDefault();
    if (!contact.trim()) return;
    if (!isValidIndianMobile(contact)) {
      setPhoneError(true);
      showToast('Please enter a valid 10-digit mobile number (starting 6–9).', 'warning');
      return;
    }
    setPhoneError(false);
    dispatchOtp();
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
      updatePatientProfile({ phone: formatIndianPhone(contact), dpdpConsent: true });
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
      dpdpConsent: true,
    });
    showToast('Registration successful. Welcome to Cauvery Care.');
    onEntered();
  };

  const handleOtpChange = (idx, raw) => {
    const digits = String(raw || '').replace(/\D/g, '');
    if (!digits) {
      setOtp((prev) => prev.slice(0, idx) + prev.slice(idx + 1));
      return;
    }
    setOtp((prev) => (prev.slice(0, idx) + digits + prev.slice(idx + 1)).slice(0, 4));
    const focusIdx = Math.min(3, idx + digits.length);
    if (focusIdx > idx) {
      requestAnimationFrame(() => otpRefs.current[focusIdx]?.focus());
    }
  };

  const handleOtpKeyDown = (idx, e) => {
    if (e.key === 'Backspace' && !otp[idx] && idx > 0) {
      otpRefs.current[idx - 1]?.focus();
    }
  };

  const handleOtpPaste = (idx, e) => {
    e.preventDefault();
    const digits = String(e.clipboardData?.getData('text') || '').replace(/\D/g, '').slice(0, 4);
    if (!digits) return;
    setOtp((prev) => (prev.slice(0, idx) + digits + prev.slice(idx + 1)).slice(0, 4));
    const focusIdx = Math.min(3, idx + digits.length);
    requestAnimationFrame(() => otpRefs.current[focusIdx]?.focus());
  };

  const langButtonCls = (active) =>
    `min-h-[36px] lg:min-h-[32px] px-3.5 rounded-[10px] text-sm font-extrabold transition-all ${
      active ? 'bg-[#0F766E] text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'
    }`;

  const modeButtonCls = (active) =>
    `flex-1 min-h-[44px] sm:min-h-[48px] lg:min-h-[44px] [@media(max-height:820px)]:min-h-[38px] inline-flex items-center justify-center gap-2 px-2 py-2 rounded-xl text-sm leading-tight text-center font-bold transition-all ${
      active ? 'bg-[#0F766E] text-white shadow-sm' : 'text-slate-600 hover:bg-white'
    }`;

  return (
    <div
      className={`flex-1 w-full min-w-0 bg-[#F5F9F8] lg:h-[calc(100dvh-3.5rem)] ${
        view === 'register' ? 'lg:overflow-y-auto' : 'lg:overflow-hidden'
      }`}
    >
      <div
        className={`w-full max-w-md mx-auto min-h-screen lg:min-h-0 lg:h-full px-3.5 py-3.5 sm:px-5 sm:py-5 lg:py-3 [@media(max-height:820px)]:py-2.5 flex flex-col ${
          view === 'register' ? 'justify-start' : 'lg:justify-center'
        }`}
      >
        {/* Top bar: single-active-language pill */}
        <div className="flex justify-end">
          <div className="flex items-center bg-white border border-slate-300 rounded-2xl p-1 shadow-sm" role="group" aria-label="Language">
            <button
              type="button"
              onClick={() => updatePatientProfile({ language: 'en' })}
              aria-pressed={lang === 'en'}
              className={langButtonCls(lang === 'en')}
            >
              EN
            </button>
            <span className="w-px h-5 bg-slate-200 mx-0.5 shrink-0" aria-hidden="true" />
            <button
              type="button"
              onClick={() => updatePatientProfile({ language: 'ta' })}
              aria-pressed={lang === 'ta'}
              className={langButtonCls(lang === 'ta')}
            >
              தமிழ்
            </button>
          </div>
        </div>

        {/* Brand block */}
        <div className="mt-2 sm:mt-3 lg:mt-2 [@media(max-height:820px)]:mt-1">
          <div className="flex items-center gap-2">
            <HeartPulse className="w-5 h-5 sm:w-6 sm:h-6 lg:w-5 lg:h-5 text-[#0F766E] shrink-0" strokeWidth={2.2} />
            <span className="text-xs sm:text-sm lg:text-xs font-extrabold tracking-[0.18em] text-[#0F766E]">ORDINENS TECH</span>
          </div>
          <h1 className="mt-1.5 sm:mt-2 lg:mt-1.5 [@media(max-height:820px)]:mt-1 text-[21px] sm:text-[25px] lg:text-[21px] [@media(max-height:820px)]:text-[19px] leading-snug [@media(max-height:820px)]:leading-tight font-extrabold text-slate-900 break-words">
            {L.clinicTitle}
          </h1>
          <p className="mt-0.5 sm:mt-1 lg:mt-0.5 flex items-center gap-1.5 text-xs sm:text-[13px] lg:text-xs font-semibold text-slate-500 break-words">
            <MapPin className="w-4 h-4 text-[#0F766E] shrink-0" />
            <span className="break-words">{L.clinicLocation}</span>
          </p>
        </div>

        {view === 'home' && (
          <>
            {/* Value-prop banner */}
            <div className="mt-3 sm:mt-4 lg:mt-3 [@media(max-height:820px)]:mt-2 bg-emerald-50/70 border border-emerald-100 rounded-2xl p-3 lg:p-3 [@media(max-height:820px)]:p-2.5 flex items-center gap-3">
              <img
                src="/doctor-banner.png"
                alt=""
                className="w-12 h-12 sm:w-14 sm:h-14 lg:w-12 lg:h-12 [@media(max-height:820px)]:w-9 [@media(max-height:820px)]:h-9 rounded-full object-cover object-top shrink-0 border-2 border-white shadow-sm"
              />
              <div className="min-w-0">
                <div className="font-extrabold text-[15px] sm:text-[17px] lg:text-[15px] [@media(max-height:820px)]:text-sm leading-snug text-slate-900 break-words">{L.bannerTitle}</div>
                <div className="text-xs sm:text-[13px] lg:text-xs [@media(max-height:820px)]:text-[11px] leading-snug text-slate-600 break-words mt-0.5">{L.bannerSub}</div>
              </div>
            </div>

            {/* Main login card */}
            <div className="mt-2.5 sm:mt-3 [@media(max-height:820px)]:mt-2 bg-white rounded-2xl border border-slate-200 p-3.5 sm:p-4 lg:p-4 shadow-sm [@media(max-height:820px)]:p-3">
              <div className="space-y-2.5 sm:space-y-4 lg:space-y-3 [@media(max-height:820px)]:space-y-2">
                <div
                  className="flex flex-row bg-slate-100/80 p-1.5 rounded-2xl"
                  role="tablist"
                  aria-label="Login type"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={homeMode === 'new'}
                    onClick={() => {
                      setHomeMode('new');
                      setOtpSent(false);
                      setResendIn(0);
                    }}
                    className={modeButtonCls(homeMode === 'new')}
                  >
                    <UserPlus className="w-4 h-4 shrink-0" /> <span>{L.newTab}</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={homeMode === 'existing'}
                    onClick={() => {
                      setHomeMode('existing');
                      setOtpSent(false);
                      setResendIn(0);
                    }}
                    className={modeButtonCls(homeMode === 'existing')}
                  >
                    <LogIn className="w-4 h-4 shrink-0" /> <span>{L.existingTab}</span>
                  </button>
                </div>

                <form onSubmit={otpSent ? verifyOtp : sendOtp} className="space-y-4" noValidate>
                    <div>
                      <label className={labelCls} htmlFor="login-phone">
                        {L.mobileLabel}
                      </label>
                      <div
                        className={`flex min-h-[46px] sm:min-h-[52px] lg:min-h-[46px] [@media(max-height:820px)]:min-h-[40px] w-full border-2 rounded-2xl bg-white overflow-hidden transition-colors ${
                          phoneError
                            ? 'border-red-400 ring-2 ring-red-100'
                            : 'border-slate-200 focus-within:ring-2 focus-within:ring-[#0F766E] focus-within:border-transparent'
                        }`}
                      >
                        <span
                          className="flex items-center gap-1.5 px-3 bg-[#F8FAFC] border-r border-slate-200 text-base font-extrabold text-slate-700 shrink-0"
                          aria-hidden="true"
                        >
                          <span className="text-base leading-none">🇮🇳</span>
                          <span>+91</span>
                        </span>
                        <input
                          id="login-phone"
                          required
                          type="tel"
                          inputMode="numeric"
                          autoComplete="tel-national"
                          maxLength={12}
                          value={contact}
                          onChange={(e) => {
                            setContact(phoneDigits(e.target.value));
                            if (phoneError) setPhoneError(false);
                            if (otpSent) {
                              setOtpSent(false);
                              setResendIn(0);
                              setOtp('');
                            }
                          }}
                          placeholder={L.mobilePh}
                          aria-invalid={phoneError}
                          className="flex-1 min-w-0 min-h-[46px] sm:min-h-[52px] lg:min-h-[46px] [@media(max-height:820px)]:min-h-[40px] px-4 text-sm sm:text-lg lg:text-base font-semibold tracking-wide focus:outline-none text-slate-900"
                        />
                      </div>
                      {phoneError ? (
                        <p className="text-xs sm:text-sm [@media(max-height:820px)]:text-xs font-semibold text-red-600 mt-1 sm:mt-1.5 [@media(max-height:820px)]:mt-1 break-words">{L.phoneError}</p>
                      ) : (
                        <p className="text-xs sm:text-sm [@media(max-height:820px)]:text-xs text-slate-400 mt-1 sm:mt-1.5 [@media(max-height:820px)]:mt-1 break-words">{L.mobileHelper}</p>
                      )}
                    </div>
                    {otpSent && (
                      <p className="text-sm text-slate-600 break-words">
                        {L.otpSentTo} <strong className="text-slate-900">{formatIndianPhone(contact)}</strong>{' '}
                        <button
                          type="button"
                          onClick={() => {
                            setOtpSent(false);
                            setResendIn(0);
                            setOtp('');
                          }}
                          className="text-[#0F766E] font-bold underline"
                        >
                          {L.edit}
                        </button>
                      </p>
                    )}
                    <div>
                      <label className={labelCls} htmlFor="login-otp-0">
                        {L.enterOtp}
                      </label>
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2.5 shrink-0" role="group" aria-label={L.enterOtp}>
                          {[0, 1, 2, 3].map((i) => (
                            <input
                              key={i}
                              id={i === 0 ? 'login-otp-0' : undefined}
                              ref={(el) => {
                                otpRefs.current[i] = el;
                              }}
                              type="text"
                              inputMode="numeric"
                              autoComplete={i === 0 ? 'one-time-code' : 'off'}
                              maxLength={4}
                              value={otp[i] || ''}
                              aria-label={`Digit ${i + 1}`}
                              disabled={!otpSent}
                              onChange={(e) => handleOtpChange(i, e.target.value)}
                              onKeyDown={(e) => handleOtpKeyDown(i, e)}
                              onPaste={(e) => handleOtpPaste(i, e)}
                              onFocus={(e) => e.target.select()}
                              className="w-11 h-11 sm:w-14 sm:h-14 lg:w-11 lg:h-11 [@media(max-height:820px)]:w-9 [@media(max-height:820px)]:h-9 shrink-0 text-center text-xl sm:text-2xl lg:text-xl font-extrabold font-mono text-slate-900 bg-white border border-slate-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#0F766E] disabled:opacity-40 disabled:bg-slate-50"
                            />
                          ))}
                        </div>
                        <div className="flex-1 min-w-0 text-right">
                          {!otpSent ? (
                            <span className="text-[11px] sm:text-[13px] whitespace-nowrap text-slate-300">{L.resendOtp} (25s)</span>
                          ) : resendIn > 0 ? (
                            <span className="text-[11px] sm:text-[13px] whitespace-nowrap font-semibold text-slate-400">
                              {L.resendOtp} ({resendIn}s)
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => sendOtp()}
                              className="text-[11px] sm:text-[13px] whitespace-nowrap font-bold text-[#0F766E] hover:underline"
                            >
                              {L.resendOtp}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                    <button
                      type="submit"
                      className="w-full min-h-[50px] sm:min-h-[56px] lg:min-h-[48px] [@media(max-height:820px)]:min-h-[40px] bg-[#0F766E] hover:bg-[#115E59] text-white text-base sm:text-[17px] lg:text-[15px] font-extrabold px-4 py-3 rounded-2xl shadow-sm transition-colors"
                    >
                      <span className="min-w-0 break-words">{otpSent ? L.verifyContinue : L.continueWithOtp}</span>
                    </button>
                    {homeMode === 'new' && !otpSent && (
                      <p className="text-xs sm:text-sm text-slate-400 text-center break-words">{L.sendOtpNote}</p>
                    )}
                  </form>

                {SHOW_DEMO && (
                  <button
                    type="button"
                    onClick={enterDemo}
                    className="w-full min-h-[46px] sm:min-h-[54px] lg:min-h-[46px] [@media(max-height:820px)]:min-h-[40px] inline-flex items-center justify-center gap-2 px-4 rounded-2xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm sm:text-[15px] lg:text-sm font-extrabold"
                  >
                    <Zap className="w-4 h-4 shrink-0 text-slate-800" />
                    <span className="min-w-0 break-words">{L.demoAccess}</span>
                  </button>
                )}

                {/* Consent + DPDP note inside the card (Temp2 layout) */}
                <div>
                  <p className="text-center text-xs sm:text-[13px] lg:text-xs [@media(max-height:820px)]:text-[11px] leading-relaxed text-slate-600 break-words">
                    {L.footerConsent}
                  </p>
                  <div className="mt-2.5 sm:mt-3.5 lg:mt-2.5 [@media(max-height:820px)]:mt-2 pt-2.5 sm:pt-3.5 lg:pt-2.5 [@media(max-height:820px)]:pt-2 border-t border-slate-100 flex items-start justify-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 shrink-0 text-slate-500 mt-0.5" />
                    <span className="text-[11px] font-semibold leading-relaxed text-slate-500 break-words">
                      {L.footerPrivacy}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {view === 'register' && (
          <div className="mt-4 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <form onSubmit={submitRegistration} className="space-y-6">
              <h2 className="text-xl font-extrabold text-slate-900 break-words">{L.registerTitle}</h2>

              <fieldset className={sectionCls}>
                <legend className={legendCls}>{L.personal}</legend>
                <div>
                  <label className={labelCls}>{L.fullName}</label>
                  <input required value={form.name} onChange={(e) => set({ name: e.target.value })} placeholder={L.fullNamePh} className={inputCls} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className={labelCls}>{L.dob}</label>
                    <input required type="date" max={new Date().toISOString().slice(0, 10)} value={form.dob} onChange={(e) => set({ dob: e.target.value })} className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls}>{L.age}</label>
                    <input readOnly value={age} placeholder={L.agePh} className={`${inputCls} bg-teal-50`} />
                  </div>
                  <div>
                    <label className={labelCls}>{L.gender}</label>
                    <select value={form.gender} onChange={(e) => set({ gender: e.target.value })} className={inputCls}>
                      <option value="Male">{L.male}</option>
                      <option value="Female">{L.female}</option>
                    </select>
                  </div>
                </div>
              </fieldset>

              <fieldset className={sectionCls}>
                <legend className={legendCls}>{L.contact}</legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className={labelCls}>{L.whatsapp}</label>
                    <input type="tel" inputMode="tel" autoComplete="tel" value={form.whatsappPhone} onChange={(e) => { const v = formatIndianPhone(e.target.value); set({ whatsappPhone: v, ...(form.samePhone ? { smsPhone: v } : {}) }); }} placeholder={L.phonePh} className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls}>{L.sms}</label>
                    <input type="tel" inputMode="tel" autoComplete="tel" value={form.smsPhone} disabled={form.samePhone} onChange={(e) => set({ smsPhone: formatIndianPhone(e.target.value) })} placeholder={L.phonePh} className={`${inputCls} ${form.samePhone ? 'bg-slate-50 text-slate-500' : ''}`} />
                  </div>
                </div>
                <label className="flex items-start sm:items-center gap-2.5 min-h-[48px] py-2 text-sm sm:text-base leading-snug text-slate-700 cursor-pointer">
                  <input type="checkbox" checked={form.samePhone} onChange={(e) => set({ samePhone: e.target.checked, ...(e.target.checked ? { smsPhone: form.whatsappPhone } : {}) })} className="w-5 h-5 shrink-0 mt-0.5 sm:mt-0 rounded border-slate-300 text-[#0F766E]" />
                  <span>{L.sameAsWhatsApp}</span>
                </label>
                <div>
                  <label className={labelCls}>{L.email}</label>
                  <input type="email" value={form.email} onChange={(e) => set({ email: e.target.value })} placeholder={L.emailPh} className={inputCls} />
                </div>
              </fieldset>

              <fieldset className={sectionCls}>
                <legend className={legendCls}>{L.location}</legend>
                <div>
                  <label className={labelCls}>{L.currentLocation}</label>
                  <input value={form.currentLocation} onChange={(e) => set({ currentLocation: e.target.value })} placeholder={L.currentLocationPh} className={inputCls} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className={labelCls}>{L.area}</label>
                    <input value={form.area} onChange={(e) => set({ area: e.target.value })} placeholder={L.areaPh} className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls}>{L.preferredHospital}</label>
                    <input value={form.preferredHospitalLocation} onChange={(e) => set({ preferredHospitalLocation: e.target.value })} placeholder={L.preferredHospitalPh} className={inputCls} />
                  </div>
                </div>
              </fieldset>

              <fieldset className={sectionCls}>
                <legend className={legendCls}>{L.medicalBasics}</legend>
                <div>
                  <label className={labelCls}>{L.bloodGroup}</label>
                  <select value={form.bloodGroup} onChange={(e) => set({ bloodGroup: e.target.value })} className={inputCls}>
                    <option value="">{L.bloodGroupPh}</option>
                    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((g) => (
                      <option key={g}>{g}</option>
                    ))}
                  </select>
                </div>
                <YesNo label={L.diabetes} value={form.hasDiabetes} onChange={(v) => set({ hasDiabetes: v })} detail={form.diabetesDetails} onDetail={(v) => set({ diabetesDetails: v })} detailPlaceholder={L.diabetesPh} yesLabel={L.yes} noLabel={L.no} />
                <YesNo label={L.highBp} value={form.hasHighBP} onChange={(v) => set({ hasHighBP: v })} detail={form.bpDetails} onDetail={(v) => set({ bpDetails: v })} detailPlaceholder={L.bpPh} yesLabel={L.yes} noLabel={L.no} />
                <YesNo label={L.genetic} value={form.hasGenetic} onChange={(v) => set({ hasGenetic: v })} detail={form.geneticDetails} onDetail={(v) => set({ geneticDetails: v })} detailPlaceholder={L.geneticPh} yesLabel={L.yes} noLabel={L.no} />
                <div>
                  <label className={labelCls}>{L.otherConditions}</label>
                  <textarea value={form.otherConditions} onChange={(e) => set({ otherConditions: e.target.value })} placeholder={L.otherPh} rows={2} className={inputCls} />
                </div>
              </fieldset>

              <button type="submit" className="w-full min-h-[54px] bg-[#0F766E] hover:bg-[#115E59] text-white text-base font-extrabold px-4 py-3.5 rounded-2xl shadow-sm transition-colors break-words">
                {L.completeRegistration}
              </button>
            </form>
          </div>
        )}

        {/* Clean DPDP footer (registration view — home view carries it inside the card) */}
        {view === 'register' && (
          <footer className="mt-5 pb-2 space-y-2">
            <p className="text-center text-[13px] text-slate-500 break-words">{L.footerConsent}</p>
            <div className="flex items-center justify-center gap-1.5 text-center">
              <ShieldCheck className="w-4 h-4 shrink-0 text-[#0F766E]" />
              <span className="text-[11px] font-semibold text-slate-400 break-words">{L.footerPrivacy}</span>
            </div>
          </footer>
        )}
      </div>
    </div>
  );
}
