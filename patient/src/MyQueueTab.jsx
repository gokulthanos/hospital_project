import React, { useEffect, useState } from 'react';
import {
  Navigation,
  Users,
  CheckCircle2,
  Car,
  ExternalLink,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  X,
  Pill,
  FlaskConical,
  CreditCard,
  Stethoscope,
  ClipboardList,
} from 'lucide-react';
import { useClinic } from './ClinicContext';
import { MilestoneTimeline } from './MilestonesTab';
import { deriveMilestones, previousVisitsForPatient } from './milestones';

const cardCls = 'bg-white rounded-2xl shadow-sm border border-slate-100 p-3.5 sm:p-5';

function doctorInitials(name) {
  return (name || 'D')
    .replace(/^Dr\.\s*/, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
}

// Collapse the 6 real milestones into the horizontal 4-step summary
// (Queued / On My Way / With Doctor / Prescribed & Lab, per reference).
// Each summary step is done when any of its underlying stages is done;
// it is active when it is the first not-done step.
function summarizeSteps(stages, labels) {
  const groups = [[0], [1], [2], [3, 4, 5]];
  let activeAssigned = false;
  return groups.map((idxs, i) => {
    const done = idxs.some((j) => stages[j]?.state === 'done');
    let state = 'upcoming';
    if (done) state = 'done';
    else if (!activeAssigned) {
      state = 'active';
      activeAssigned = true;
    }
    return { label: labels[i] || `Step ${i + 1}`, state };
  });
}

export default function MyQueueTab({ t, lang }) {
  const {
    clinics,
    queue,
    prescriptions,
    labOrders,
    activePatientToken,
    patientClinicId,
    patientMarkOnMyWay,
    patientMarkImHere,
    setTravelMinutes,
    patientProfile,
    getDoctorQueueWithEta,
  } = useClinic();
  const [showFullTimeline, setShowFullTimeline] = useState(false);
  const [showPrevious, setShowPrevious] = useState(true);
  const [selectedVisit, setSelectedVisit] = useState(null);

  const visitModal = selectedVisit && (
    <VisitDetailsModal
      visit={selectedVisit}
      clinics={clinics}
      prescriptions={prescriptions}
      labOrders={labOrders}
      patientProfile={patientProfile}
      t={t}
      lang={lang}
      onClose={() => setSelectedVisit(null)}
    />
  );

  const clinic =
    clinics.find((c) => c.id === patientClinicId) ||
    clinics.find((c) => c.doctors?.some((d) => d.id === queue.find((q) => q.token === activePatientToken)?.doctorId)) ||
    clinics[0];
  const myEntry = queue.find((q) => q.token === activePatientToken);
  const previous = previousVisitsForPatient(queue, patientProfile, activePatientToken);

  if (!activePatientToken) {
    return (
      <div className="px-3 py-3 sm:p-6 space-y-3.5 sm:space-y-4 max-w-xl mx-auto min-w-0">
        <section className={`${cardCls} text-center space-y-3 mt-2`}>
          <AlertCircle className="w-10 h-10 text-slate-300 mx-auto" />
          <h1 className="text-lg font-extrabold text-slate-800">No Active Token</h1>
          <p className="text-sm text-slate-500">
            Open Search and tap <strong>{t.joinLiveQueue}</strong> to start tracking your live turn.
          </p>
        </section>
        <PreviousTokens previous={previous} clinics={clinics} t={t} lang={lang} open={showPrevious} onToggle={() => setShowPrevious((s) => !s)} onSelectVisit={setSelectedVisit} />
        {visitModal}
      </div>
    );
  }

  const ordered = myEntry ? getDoctorQueueWithEta(myEntry.doctorId) : getDoctorQueueWithEta('doc-1');
  const liveItem = ordered.find((x) => x.token === activePatientToken);
  const peopleAhead = liveItem ? liveItem.position : 0;
  const etaRange = liveItem ? liveItem.etaRange : '—';
  const isNear = !!myEntry?.is_near;
  const deskArrived = !!myEntry?.desk_arrived;

  // Travel-aware leave-by: patient-confirmed travel estimate stored on
  // the token (no Maps API). leaveBy = now + max(0, ETA - travel).
  const etaMinutes =
    liveItem?.etaMins != null
      ? liveItem.etaMins
      : (() => {
          const m = String(etaRange).match(/\d+/);
          return m ? Number(m[0]) : 0;
        })();
  const travelMinutes = myEntry?.travelMinutes ?? clinic.travelMins ?? 15;
  const leaveBy = new Date(Date.now() + Math.max(0, etaMinutes - travelMinutes) * 60000);
  const leaveByLabel = leaveBy.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  const stages = deriveMilestones(myEntry, prescriptions, labOrders);
  const summarySteps = summarizeSteps(stages, t.queueSteps4 || t.steps || []);
  const doctorObj =
    clinic.doctors?.find((d) => d.id === myEntry?.doctorId) ||
    clinic.doctors?.find((d) => d.name === myEntry?.doctorName) ||
    null;
  const tokenLabel = String(activePatientToken).startsWith('#')
    ? `TOKEN ${activePatientToken}`
    : `TOKEN #${activePatientToken}`;

  return (
    <div className="px-3 py-3 sm:p-6 space-y-3.5 sm:space-y-4 max-w-xl mx-auto min-w-0">
      {/* Token card (Screen 3) — compact */}
      <section className="bg-white rounded-2xl shadow-sm border border-slate-100 p-2.5 sm:p-3">
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-full bg-teal-50 text-[#0B6B5E] text-[10px] font-extrabold flex items-center justify-center shrink-0">
            {doctorInitials(myEntry?.doctorName)}
          </span>
          <div className="min-w-0 flex-1">
            <div className="font-extrabold text-[13px] text-slate-900 truncate">
              {myEntry?.doctorName || 'Doctor'}
            </div>
            <div className="text-[11px] text-slate-500 truncate">
              {doctorObj
                ? lang === 'ta'
                  ? doctorObj.specialtyTa
                  : doctorObj.specialty
                : lang === 'ta'
                  ? clinic.nameTa
                  : clinic.name}
            </div>
          </div>
          <span className="text-[10px] font-bold bg-teal-50 text-[#0B6B5E] border border-teal-100 px-2 py-0.5 rounded-full capitalize shrink-0">
            {myEntry?.status || 'waiting'}
          </span>
        </div>

        <div className="mt-2 flex items-center justify-between gap-2">
          <div className="text-[20px] sm:text-2xl leading-none font-black text-slate-900 tracking-tight break-words shrink-0">
            {tokenLabel}
          </div>
          <div className="text-right min-w-0">
            <div className="text-[11px] sm:text-xs text-slate-600 flex items-center justify-end gap-1">
              <Users className="w-3.5 h-3.5 text-[#0E8C7C] shrink-0" />
              <span className="truncate">
                <strong className="text-slate-900">{peopleAhead}</strong> {t.peopleAhead} · {t.liveEta}:{' '}
                <strong className="text-slate-900">{etaRange}</strong>
              </span>
            </div>
            <div className="text-[10px] text-slate-400 truncate mt-0.5">
              {lang === 'ta' ? clinic.nameTa : clinic.name}
              {myEntry?.checkInTime ? ` · Visit: ${myEntry.checkInTime}` : ''}
            </div>
          </div>
        </div>

        {/* Single primary action, per reference: tap once for On My Way,
            again for I'm Here once marked near. */}
        <button
          onClick={isNear ? patientMarkImHere : patientMarkOnMyWay}
          disabled={deskArrived}
          aria-pressed={isNear}
          className={`mt-2 w-full min-h-[38px] sm:min-h-[42px] px-3 rounded-xl font-extrabold text-xs sm:text-[13px] tracking-wide flex items-center justify-center gap-2 transition-colors ${
            deskArrived
              ? 'bg-[#0E8C7C] text-white cursor-default'
              : 'bg-[#0E8C7C] hover:bg-[#0B6B5E] text-white shadow-sm'
          }`}
        >
          {deskArrived ? (
            <>
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span className="min-w-0 break-words">{t.arrivedConfirmed}</span>
            </>
          ) : isNear ? (
            <>
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span className="min-w-0 break-words uppercase">{t.imHere}</span>
            </>
          ) : (
            <>
              <Car className="w-4 h-4 shrink-0" />
              <span className="min-w-0 break-words uppercase">
                {t.onMyWayImHere || `I'm on my way / I'm here`}
              </span>
            </>
          )}
        </button>
        <p className="text-[10px] text-slate-500 text-center mt-1">
          {deskArrived
            ? 'Arrival confirmed at the desk.'
            : isNear
            ? "You are marked ON MY WAY. Tap I'M HERE when you reach the clinic."
            : "Tap when you leave, and tap I'M HERE when you reach the clinic."}
        </p>

        {/* Travel-aware leave-by — hidden once checked in (desk_arrived) */}
        {!deskArrived && (
        <div
          className={`mt-1.5 rounded-xl border px-2.5 py-1.5 flex items-start gap-2.5 ${
            etaMinutes > travelMinutes ? 'bg-teal-50/60 border-teal-100' : 'bg-amber-50 border-amber-200'
          }`}
        >
          <Car
            className={`w-5 h-5 shrink-0 mt-0.5 ${
              etaMinutes > travelMinutes ? 'text-[#0B6B5E]' : 'text-[#D97706]'
            }`}
          />
          <div className="flex-1 min-w-0 text-[11px] leading-snug">
            {etaMinutes > travelMinutes ? (
              <>
                <span className="font-extrabold text-slate-900">
                  {t.leaveHomeBy} {leaveByLabel}
                </span>{' '}
                <span className="text-slate-500">
                  (about {travelMinutes} min travel from {patientProfile.area} · ETA {etaRange})
                </span>
              </>
            ) : (
              <>
                <span className="font-extrabold text-[#D97706]">{t.leaveNow}</span>{' '}
                <span className="text-amber-800">
                  {t.leaveNowSub} · {t.travelBasedOn} ~{travelMinutes} min · ETA {etaRange}
                </span>
              </>
            )}
            <div className="mt-1.5 flex items-center flex-wrap gap-x-1.5 gap-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wide text-slate-500 shrink-0">
                {t.travelTimeLabel}:
              </span>
              {[10, 15, 20, 30].map((mins) => (
                <button
                  key={mins}
                  onClick={() => setTravelMinutes(mins)}
                  aria-pressed={travelMinutes === mins}
                  className={`min-h-[28px] sm:min-h-[32px] px-2 sm:px-2.5 rounded-full text-[11px] font-bold border transition-all ${
                      travelMinutes === mins
                        ? 'bg-[#0E8C7C] text-white border-[#0E8C7C]'
                        : 'bg-white text-[#0B6B5E] border-teal-200 hover:bg-teal-50'
                    }`}
                  >
                    {mins} min
                  </button>
                ))}
              </div>
          </div>
        </div>
        )}

        <a
          href={clinic.mapsUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-1.5 w-full min-h-[36px] sm:min-h-[40px] flex items-center justify-center gap-2 px-4 rounded-xl bg-white border border-[#0E8C7C] text-[#0B6B5E] text-xs sm:text-[13px] font-extrabold tracking-wide hover:bg-teal-50 transition-colors"
        >
          <Navigation className="w-4 h-4" />
          {t.getDirections}
          <ExternalLink className="w-4 h-4" />
        </a>

        {/* Horizontal 4-step tracker */}
        <div className="mt-2 pt-2 border-t border-slate-100">
          <ol className="flex items-start" aria-label={t.milestoneTitle}>
            {summarySteps.map((step, i) => (
              <li key={step.label} className="flex-1 flex flex-col items-center text-center min-w-0 px-0.5">
                <div className="flex items-center w-full">
                  <span className={`h-0.5 flex-1 ${i === 0 ? 'bg-transparent' : step.state === 'done' || summarySteps[i - 1]?.state === 'done' ? 'bg-[#0E8C7C]' : 'bg-slate-200'}`} />
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-extrabold shrink-0 border-2 ${
                      step.state === 'done'
                        ? 'bg-[#0E8C7C] border-[#0E8C7C] text-white'
                        : step.state === 'active'
                        ? 'bg-white border-[#0E8C7C] text-[#0B6B5E] ring-4 ring-teal-100'
                        : 'bg-white border-slate-200 text-slate-400'
                    }`}
                  >
                    {step.state === 'done' ? <CheckCircle2 className="w-2.5 h-2.5" /> : i + 1}
                  </span>
                  <span className={`h-0.5 flex-1 ${i === summarySteps.length - 1 ? 'bg-transparent' : step.state === 'done' ? 'bg-[#0E8C7C]' : 'bg-slate-200'}`} />
                </div>
                <span
                  className={`mt-0.5 text-[9px] leading-tight px-0.5 break-words ${
                    step.state === 'active'
                      ? 'font-extrabold text-[#0B6B5E]'
                      : step.state === 'done'
                      ? 'font-bold text-slate-800'
                      : 'font-medium text-slate-400'
                  }`}
                >
                  {step.label}
                </span>
              </li>
            ))}
          </ol>

          <button
            onClick={() => setShowFullTimeline((s) => !s)}
            aria-expanded={showFullTimeline}
            className="mt-1.5 w-full min-h-[32px] sm:min-h-[36px] bg-[#F8FAFC] hover:bg-teal-50 border border-slate-200 text-[#0B6B5E] font-bold px-4 rounded-xl text-[11px] sm:text-xs flex items-center justify-center gap-2 transition-colors"
          >
            <span className="min-w-0 break-words">
              {showFullTimeline ? t.hideFullTimeline || 'Hide full timeline' : t.viewFullTimeline || 'View full timeline'}
            </span>
            {showFullTimeline ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
          </button>

          {showFullTimeline && (
            <div className="mt-3 pt-3 border-t border-slate-100">
              <MilestoneTimeline entry={myEntry} prescriptions={prescriptions} labOrders={labOrders} compact />
            </div>
          )}
        </div>
      </section>

      <PreviousTokens previous={previous} clinics={clinics} t={t} lang={lang} open={showPrevious} onToggle={() => setShowPrevious((s) => !s)} onSelectVisit={setSelectedVisit} />
      {visitModal}
    </div>
  );
}

// ── Previous Visit Details popup ──────────────────────────────────────
// Records are matched to the exact selected visit: same token AND no
// conflicting patient identifier (patientId, else phone, else name).
// Fields that were never recorded are omitted / shown as empty states.

function phoneDigits10(phone) {
  const d = String(phone || '').replace(/\D/g, '').slice(-10);
  return d.length === 10 ? d : '';
}

function samePatient(record, visit) {
  if (!record || !visit) return false;
  if (record.patientId && visit.patientId && record.patientId !== visit.patientId) return false;
  const rp = phoneDigits10(record.phone);
  const vp = phoneDigits10(visit.phone);
  if (rp && vp && rp !== vp) return false;
  const rn = (record.patientName || record.name || '').trim().toLowerCase();
  const vn = (visit.name || '').trim().toLowerCase();
  if (rn && vn && rn !== vn) return false;
  return true;
}

function resourcesForVisit(visit, prescriptions = [], labOrders = []) {
  const rx =
    prescriptions.find((r) => r.token === visit.token && samePatient(r, visit)) || null;
  const labs = labOrders.filter((l) => l.token === visit.token && samePatient(l, visit));
  return { rx, labs };
}

function clinicForVisit(clinics = [], visit) {
  return (
    clinics.find((c) => c.id === visit.clinicId) ||
    clinics.find((c) => c.doctors?.some((d) => d.id === visit.doctorId || d.name === visit.doctorName)) ||
    null
  );
}

function formatDateLike(v) {
  if (!v || typeof v !== 'string') return v || null;
  const s = v.trim();
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) {
    const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    if (!Number.isNaN(d.getTime())) {
      return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    }
  }
  if (/^\d{4}-\d{2}-\d{2}T/.test(s) || /^\d{1,2}\/\d{1,2}\/\d{4}$/.test(s)) {
    const d = new Date(s);
    if (!Number.isNaN(d.getTime())) {
      return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    }
  }
  return s;
}

function isDateLikeString(v) {
  return typeof v === 'string' && (/^\d{4}-\d{2}-\d{2}/.test(v.trim()) || /^\d{1,2}\/\d{1,2}\/\d{4}$/.test(v.trim()));
}

function DetailRow({ label, value }) {
  if (value == null || String(value).trim() === '') return null;
  return (
    <div className="min-w-0">
      <dt className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">{label}</dt>
      <dd className="text-[13px] font-semibold text-slate-800 break-words mt-0.5">{value}</dd>
    </div>
  );
}

function ModalSection({ icon: Icon, title, children }) {
  return (
    <section>
      <h3 className="flex items-center gap-2 text-[14px] font-extrabold text-[#0B6B5E]">
        <Icon className="w-[18px] h-[18px] shrink-0" />
        {title}
      </h3>
      <div className="mt-2.5">{children}</div>
    </section>
  );
}

function VisitDetailsModal({ visit, clinics, prescriptions, labOrders, patientProfile, t, lang, onClose }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  const clinic = clinicForVisit(clinics, visit);
  const doctor =
    clinic?.doctors?.find((d) => d.id === visit.doctorId) ||
    clinic?.doctors?.find((d) => d.name === visit.doctorName) ||
    null;
  const { rx, labs } = resourcesForVisit(visit, prescriptions, labOrders);

  const clinicName = clinic ? (lang === 'ta' ? clinic.nameTa || clinic.name : clinic.name) : null;
  const location = clinic ? `${lang === 'ta' ? clinic.areaTa || clinic.area : clinic.area}, Coimbatore` : null;
  const specialization = doctor
    ? lang === 'ta'
      ? doctor.specialtyTa || doctor.specialty
      : doctor.specialty
    : visit.specialty || null;
  const visitPhoneDigits = phoneDigits10(visit.phone);
  const patientId =
    visit.patientId || (visitPhoneDigits ? `PT-${visitPhoneDigits.slice(-6)}` : null);
  const consultDate = formatDateLike(visit.consultationDate || visit.visitDate || visit.date || null);
  const consultTime = visit.completedAt || rx?.sentAt || visit.checkInTime || null;

  const followUp =
    visit.followUpInstructions ||
    visit.followUp ||
    (visit.nextVisitDate
      ? `${t.nextVisitOn || 'Next Visit Date'}: ${formatDateLike(visit.nextVisitDate)}`
      : null);
  const consultRows = [
    [t.diagnosisLabel || 'Diagnosis', visit.diagnosis || rx?.diagnosis],
    [t.symptomsLabel || 'Symptoms / Reason for Visit', visit.reason],
    [t.observationsLabel || 'Observations / History', visit.history],
    [t.clinicalNotes || 'Clinical Notes', visit.notes],
    [t.followUpInstructions || 'Follow-up Instructions', followUp],
  ].filter(([, v]) => v && String(v).trim() !== '');

  const meds = rx?.items?.length ? rx.items : visit.medicines || [];
  const medsTotal =
    meds.length > 0 && meds.every((m) => Number.isFinite(Number(m.unitPrice)) && Number.isFinite(Number(m.qty)))
      ? meds.reduce((s, m) => s + Number(m.qty) * Number(m.unitPrice), 0)
      : null;

  const testsOrdered = [...(rx?.testsOrdered || []), ...(visit.tests || [])].filter(
    (name, i, arr) => name && arr.indexOf(name) === i
  );
  const labRows = labs.map((lab) => ({ lab, testName: lab.testName }));
  testsOrdered.forEach((name) => {
    if (!labRows.some((r) => r.testName === name)) labRows.push({ lab: null, testName: name });
  });
  const labsTotal =
    labs.length > 0 && labs.every((l) => Number.isFinite(Number(l.amount)))
      ? labs.reduce((s, l) => s + Number(l.amount), 0)
      : null;
  const labComponent = labsTotal != null ? labsTotal : rx?.labAdvance > 0 ? Number(rx.labAdvance) : null;
  const totalAmount =
    medsTotal != null || labComponent != null
      ? (medsTotal || 0) + (labComponent || 0)
      : null;

  const paymentStatus = rx?.paymentStatus || labs.find((l) => l.paymentStatus)?.paymentStatus || null;
  const paymentMethod =
    paymentStatus === 'Paid'
      ? rx?.paymentMethod || labs.find((l) => l.paymentMethod)?.paymentMethod || null
      : null;
  const paidLab = labs.find((l) => l.paymentStatus === 'Paid') || labs[0] || null;
  const payDateParts = [
    rx?.paidDate ? formatDateLike(rx.paidDate) : null,
    rx?.paidAt ? (isDateLikeString(rx.paidAt) ? formatDateLike(rx.paidAt) : rx.paidAt) : null,
    !rx?.paidAt && paidLab?.paymentDate ? formatDateLike(paidLab.paymentDate) : null,
    !rx?.paidAt && paidLab?.paymentTime ? paidLab.paymentTime : null,
  ].filter((p, i, a) => p && a.indexOf(p) === i);
  const paymentDateTime = payDateParts.length ? payDateParts.join(' · ') : null;
  const hasPaymentDetails = Boolean(paymentStatus || paymentMethod || paymentDateTime || totalAmount != null);

  const reportUrlOf = (lab) => lab?.reportUrl || lab?.fileUrl || lab?.reportFileUrl || null;

  return (
    <div className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center">
      <button
        type="button"
        aria-label={t.closeLabel || 'Close'}
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/55 backdrop-blur-sm cursor-default"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.visitDetailsTitle || 'Visit Details'}
        className="relative bg-white w-full sm:max-w-lg max-h-[92dvh] sm:max-h-[88dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl shadow-2xl animate-page"
      >
        <div className="sticky top-0 z-10 bg-white border-b border-slate-100 px-4 py-3 sm:px-5 sm:py-4 flex items-start justify-between gap-3 rounded-t-3xl">
          <div className="min-w-0">
            <h2 className="text-[17px] font-extrabold text-slate-900">{t.visitDetailsTitle || 'Visit Details'}</h2>
            <p className="text-[12px] text-slate-500 truncate mt-0.5">
              {clinicName ? `${clinicName} - Coimbatore` : visit.doctorName} · Token {visit.token}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden min-[420px]:inline-flex text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-teal-50 text-[#0B6B5E] border border-teal-100 capitalize">
              {visit.status || 'Completed'}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.closeLabel || 'Close'}
              className="w-10 h-10 min-h-[40px] rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="px-4 py-3 space-y-5 sm:px-5 sm:py-4 sm:space-y-6 pb-5 sm:pb-6">
          <ModalSection icon={ClipboardList} title={t.visitInformation || 'Visit Information'}>
            <dl className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-x-4 gap-y-3 bg-[#F8FAFC] border border-slate-100 rounded-2xl p-3.5 sm:p-4">
              <DetailRow label={t.clinicNameLabel || 'Clinic / Hospital'} value={clinicName} />
              <DetailRow label={t.hospitalLocation || 'Location'} value={location} />
              <DetailRow label={t.doctorNameLabel || 'Doctor'} value={visit.doctorName} />
              <DetailRow label={t.specialization || 'Specialization'} value={specialization} />
              <DetailRow label={t.patientNameLabel || 'Patient Name'} value={visit.name || patientProfile?.name} />
              <DetailRow label={t.patientIdLabel || 'Patient ID'} value={patientId} />
              <DetailRow label={t.tokenNumber || 'Token Number'} value={visit.token} />
              <DetailRow label={t.visitId || 'Visit ID'} value={visit.id} />
              <DetailRow label={t.consultationDate || 'Consultation Date'} value={consultDate} />
              <DetailRow label={t.consultationTime || 'Consultation Time'} value={consultTime} />
              <DetailRow
                label={t.checkInTimeLabel || 'Check-in Time'}
                value={visit.checkInTime && visit.checkInTime !== consultTime ? visit.checkInTime : null}
              />
              <DetailRow label={t.visitStatus || 'Visit Status'} value={visit.status || 'completed'} />
            </dl>
          </ModalSection>

          <ModalSection icon={Stethoscope} title={t.consultationDetails || 'Consultation Details'}>
            {consultRows.length === 0 ? (
              <p className="text-[13px] text-slate-400 bg-[#F8FAFC] border border-slate-100 rounded-2xl p-3.5 sm:p-4">
                {t.noConsultationDetails || 'No consultation details recorded for this visit.'}
              </p>
            ) : (
              <dl className="space-y-3 bg-[#F8FAFC] border border-slate-100 rounded-2xl p-3.5 sm:p-4">
                {consultRows.map(([label, value]) => (
                  <DetailRow key={label} label={label} value={value} />
                ))}
              </dl>
            )}
          </ModalSection>

          <ModalSection icon={Pill} title={t.prescribedMeds || 'Prescribed Medicines'}>
            {meds.length === 0 ? (
              <p className="text-[13px] text-slate-400 bg-[#F8FAFC] border border-slate-100 rounded-2xl p-3.5 sm:p-4">
                {t.noMedicinesForVisit || 'No medicines were prescribed for this visit.'}
              </p>
            ) : (
              <ul className="space-y-2.5">
                {meds.map((med, i) => (
                  <li key={i} className="bg-[#F8FAFC] border border-slate-100 rounded-2xl px-4 py-3">
                    <div className="font-bold text-[14px] text-slate-900 break-words">{med.name}</div>
                    <dl className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-x-4 gap-y-2 mt-2">
                      <DetailRow label={t.dosageFrequency || 'Dosage / Frequency'} value={med.dose} />
                      <DetailRow label={t.durationLabel || 'Duration'} value={med.days || med.duration} />
                      {med.qty != null && <DetailRow label="Qty" value={med.qty} />}
                      <DetailRow label={t.instructionsLabel || 'Instructions'} value={med.notes} />
                    </dl>
                  </li>
                ))}
              </ul>
            )}
          </ModalSection>

          <ModalSection icon={FlaskConical} title={t.labReportsForVisit || 'Lab Reports'}>
            {labRows.length === 0 ? (
              <p className="text-[13px] text-slate-400 bg-[#F8FAFC] border border-slate-100 rounded-2xl p-3.5 sm:p-4">
                {t.noLabTestsForVisit || 'No lab tests were prescribed for this visit.'}
              </p>
            ) : (
              <ul className="space-y-2.5">
                {labRows.map(({ lab, testName }, i) => {
                  const url = reportUrlOf(lab);
                  const ready = lab?.status === 'Ready';
                  return (
                    <li key={lab?.id || `${testName}-${i}`} className="bg-[#F8FAFC] border border-slate-100 rounded-2xl px-4 py-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="font-bold text-[14px] text-slate-900 break-words min-w-0">{testName}</div>
                        {lab && (
                          <span
                            className={`inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-1 rounded-full shrink-0 ${
                              ready
                                ? 'bg-teal-50 text-[#0B6B5E] border border-teal-100'
                                : 'bg-amber-50 text-[#D97706] border border-amber-200'
                            }`}
                          >
                            {ready ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                            <span className="capitalize">{lab.status}</span>
                          </span>
                        )}
                      </div>
                      <dl className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-x-4 gap-y-2 mt-2">
                        {lab && (lab.reportDate || lab.testDate || lab.date) ? (
                          <DetailRow
                            label={t.testDateLabel || 'Test Date'}
                            value={formatDateLike(lab.reportDate || lab.testDate || lab.date)}
                          />
                        ) : (
                          <DetailRow label={t.orderedAtLabel || 'Ordered At'} value={lab?.orderedAt || null} />
                        )}
                        {lab?.amount != null && (
                          <DetailRow label={t.amountLabel || 'Amount'} value={`₹${lab.amount}`} />
                        )}
                        <DetailRow
                          label={t.reportAvailability || 'Report Availability'}
                          value={ready ? t.reportReady || 'Report ready' : t.reportNotUploaded || 'Report has not been uploaded yet.'}
                        />
                      </dl>
                      {url && (
                        <a
                          href={url}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-3 w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#0E8C7C] text-[#0B6B5E] text-[13px] font-extrabold hover:bg-teal-50"
                        >
                          <ExternalLink className="w-4 h-4" />
                          {t.viewReport || 'View Report'}
                        </a>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </ModalSection>

          <ModalSection icon={CreditCard} title={t.paymentDetails || 'Payment Details'}>
            {hasPaymentDetails ? (
              <dl className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-x-4 gap-y-3 bg-[#F8FAFC] border border-slate-100 rounded-2xl p-3.5 sm:p-4">
                <DetailRow
                  label={t.totalAmount || 'Total Amount'}
                  value={totalAmount != null ? `₹${Number(totalAmount).toLocaleString('en-IN')}` : null}
                />
                <DetailRow label={t.paymentStatusLabel || 'Payment Status'} value={paymentStatus} />
                <DetailRow label={t.paymentMethodLabel || 'Payment Method'} value={paymentMethod} />
                <DetailRow label={t.paymentDateTime || 'Payment Date & Time'} value={paymentDateTime} />
              </dl>
            ) : (
              <p className="text-[13px] text-slate-400 bg-[#F8FAFC] border border-slate-100 rounded-2xl p-3.5 sm:p-4">
                {t.noPaymentDetails || 'No payment details recorded for this visit.'}
              </p>
            )}
          </ModalSection>
        </div>
      </div>
    </div>
  );
}

function PreviousTokens({ previous, clinics, t, lang, open, onToggle, onSelectVisit }) {
  const clinicNameFor = (q) => {
    const c =
      clinics?.find((cl) => cl.id === q.clinicId) ||
      clinics?.find((cl) => cl.doctors?.some((d) => d.id === q.doctorId || d.name === q.doctorName));
    if (!c) return null;
    return lang === 'ta' ? c.nameTa || c.name : c.name;
  };

  return (
    <section>
      <button
        onClick={onToggle}
        aria-expanded={open}
        className="w-full min-h-[44px] flex items-center justify-between gap-3 text-left px-0.5"
      >
        <span className="text-[15px] font-extrabold text-slate-900">
          {t.previousVisits || t.previousTokens || 'Previous Visits'}
          {previous.length > 0 && <span className="ml-2 text-slate-400 font-bold">({previous.length})</span>}
        </span>
        {open ? <ChevronUp className="w-5 h-5 text-[#0B6B5E] shrink-0" /> : <ChevronDown className="w-5 h-5 text-[#0B6B5E] shrink-0" />}
      </button>
      {open &&
        (previous.length === 0 ? (
          <p className="text-sm text-slate-400 pt-2 px-0.5">No previous visits for your profile yet.</p>
        ) : (
          <div className="space-y-2.5 mt-2">
            {previous.map((q) => (
              <button
                key={q.id || q.token}
                type="button"
                onClick={() => onSelectVisit?.(q)}
                aria-haspopup="dialog"
                className="w-full text-left bg-white rounded-2xl border border-slate-100 shadow-sm p-3 sm:p-3.5 flex items-center justify-between gap-3 hover:border-[#0E8C7C] hover:bg-teal-50/40 transition-colors"
              >
                <span className="min-w-0 block">
                  <span className="font-bold text-[14px] text-slate-900 truncate block">
                    {clinicNameFor(q) ? `${clinicNameFor(q)} - Coimbatore` : q.doctorName || 'Clinic visit'}
                  </span>
                  <span className="text-[12px] text-slate-500 truncate block">
                    {q.doctorName} · {q.completedAt || q.checkInTime || ''}
                  </span>
                  <span className="text-[12px] text-slate-400 block">
                    Token {q.token} · <span className="capitalize">{q.status}</span>
                  </span>
                </span>
                <ChevronRight className="w-5 h-5 text-slate-300 shrink-0" />
              </button>
            ))}
          </div>
        ))}
    </section>
  );
}
