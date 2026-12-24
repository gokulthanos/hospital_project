// Derive visit milestones from real clinic records (queue entry,
// prescription and lab orders). Nothing is marked done unless the
// corresponding record actually reflects it:
// - Arrived: queue entry `desk_arrived` (patient "I'm Here" at the desk,
//   or Admin/Doctor desk confirmation) — NOT the patient's `is_near`
//   "On My Way" flag, which only shows as a note on stage 1.
// - With Doctor: entry status === 'consulting'
// - Prescription Created: a prescription exists for the token with items/tests
// - Ready: pharmacy set status READY/COLLECTED, or all labs Ready (lab-only visit)
//
// This 6-stage sequence is the single source of truth for both the
// My Queue timeline and the floating Live Queue tracker. Stages 4
// (Consultation Completed), 6 (Laboratory / Pharmacy Processing) and
// 8 (Payment Completed) of the previous 9-stage sequence were removed;
// no payment-related milestone is shown.

export const MILESTONE_LABELS = [
  'Queue Joined',
  'Arrived at Hospital',
  'With Doctor',
  'Prescription Created',
  'Ready for Collection',
  'Visit Completed',
];

export function deriveMilestones(entry, prescriptions = [], labOrders = []) {
  if (!entry) return MILESTONE_LABELS.map((label) => ({ label, state: 'upcoming', note: '' }));

  const rx = prescriptions.find((r) => r.token === entry.token) || null;
  const labs = labOrders.filter((l) => l.token === entry.token);
  const hasMeds = !!(rx && (rx.items?.length > 0));
  const hasLabs = labs.length > 0 || !!(rx && rx.testsOrdered?.length > 0);

  const arrived =
    entry.status === 'consulting' || entry.status === 'completed' || !!entry.desk_arrived;
  const withDoctor = entry.status === 'consulting';
  const consultDone = entry.status === 'completed';
  const prescriptionCreated = consultDone && !!rx && (hasMeds || hasLabs);

  const pharmacyReady = !!rx && (rx.status === 'READY' || rx.status === 'COLLECTED');
  const labsReady = hasLabs && !hasMeds && labs.length > 0 && labs.every((l) => l.status === 'Ready');
  const ready = pharmacyReady || labsReady;

  const rxPaid = !!rx && (rx.paymentStatus === 'Paid' || rx.status === 'COLLECTED');
  const labsPaid = labs.length > 0 && labs.every((l) => l.paymentStatus === 'Paid');
  const paymentDone = rxPaid || labsPaid;

  // Visit closes only after consultation, and every applicable
  // lab/pharmacy/payment step, is actually done. (Payment itself is
  // no longer a tracked milestone stage.)
  const visitDone =
    consultDone &&
    (!hasMeds || (rx && rx.status === 'COLLECTED')) &&
    (!hasLabs || labsReady || pharmacyReady) &&
    (!hasMeds && !hasLabs ? true : paymentDone);

  const done = [
    true, // Queue Joined
    arrived, // Arrived at Hospital
    consultDone, // With Doctor (active while status === 'consulting')
    prescriptionCreated, // Prescription Created
    ready, // Ready for Collection
    visitDone, // Visit Completed
  ];

  const notes = [
    `${entry.doctorName || 'Doctor'} · Token ${entry.token}${entry.is_near && !entry.desk_arrived ? ' · On my way' : ''}`,
    arrived
      ? entry.desk_arrived_at
        ? `Desk confirmed · ${new Date(entry.desk_arrived_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })}`
        : 'Arrival confirmed'
      : entry.is_near
      ? 'On my way — waiting for desk confirmation'
      : 'Waiting for hospital desk confirmation',
    withDoctor ? 'Consultation in progress' : consultDone ? 'Completed' : '',
    prescriptionCreated ? 'Prescription created by doctor' : consultDone ? 'No prescription created' : '',
    ready ? (pharmacyReady ? 'Pharmacy: ' + rx.status : 'Lab reports ready') : '',
    visitDone ? 'Visit completed' : '',
  ];

  let activeAssigned = false;
  return MILESTONE_LABELS.map((label, i) => {
    let state = 'upcoming';
    if (done[i]) state = 'done';
    else if (!activeAssigned && done.slice(0, i).every(Boolean)) {
      // First incomplete stage after all previous stages are done is active.
      state = 'active';
      activeAssigned = true;
    }
    return { label, state, note: notes[i] || '' };
  });
}

export function previousVisitsForPatient(queue = [], patientProfile = {}, activeToken) {
  const name = (patientProfile.name || '').trim().toLowerCase();
  const phone = (patientProfile.phone || '').replace(/\s/g, '');
  return queue.filter((q) => {
    if (!q || q.token === activeToken) return false;
    if (q.status !== 'completed' && q.status !== 'no-show') return false;
    const qName = (q.name || '').trim().toLowerCase();
    const qPhone = (q.phone || '').replace(/\s/g, '');
    return (name && qName === name) || (phone && qPhone === phone);
  });
}
