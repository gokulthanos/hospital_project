import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_DOCTORS,
  INITIAL_QUEUE,
  INITIAL_INVENTORY,
  INITIAL_PRESCRIPTIONS,
  INITIAL_LAB_ORDERS,
  INITIAL_APPOINTMENTS,
  STAFF_DIRECTORY,
  INITIAL_STAFF_ACCOUNTS,
  DIAGNOSTIC_TEST_OPTIONS,
  INITIAL_CLINICS,
  INITIAL_PATIENT_PROFILE,
  CLINIC_CONFIG,
} from './seedData';
import { clinicApi } from './clinicApi';
import { isValidIndianMobile } from './phone';

const ClinicContext = createContext(null);

function formatTodayLabel() {
  return new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function formatNow() {
  return new Date()
    .toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    })
    .toUpperCase();
}

function formatToken(prefix, seq) {
  if (prefix === '#') return `#${seq}`;
  return `${prefix}-${String(seq).padStart(2, '0')}`;
}

// Canonical patient identity shared with the Patient app: derived
// from the patient's mobile number (PT-<last 6 digits>), the same ID
// shown on the Patient Profile tab. Queue entries are stamped with
// it at creation/completion so a doctor-set Next Visit Date reaches
// exactly one patient account — never matched by name alone.
function patientIdFromPhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '').slice(-10);
  return digits.length === 10 ? `PT-${digits.slice(-6)}` : null;
}

// Backfill patientId on legacy queue entries that predate the field,
// and normalize the profile's patientId to the same derivation.
function withPatientIds(state) {
  if (!state || !Array.isArray(state.queue)) return state;
  const derivedProfileId = state.patientProfile
    ? patientIdFromPhone(state.patientProfile.phone)
    : null;
  return {
    ...state,
    patientProfile: derivedProfileId
      ? { ...state.patientProfile, patientId: derivedProfileId }
      : state.patientProfile,
    queue: state.queue.map((q) =>
      q && !q.patientId && patientIdFromPhone(q.phone)
        ? { ...q, patientId: patientIdFromPhone(q.phone) }
        : q
    ),
  };
}

// Union any missing seed records (by id) into loaded/synced state.
// Existing saved records keep their edits; new seed collections
// (queue history, paid billing rows, demo-patient records, extra
// clinics/staff/accounts) appear instead of blank states. Idempotent.
function mergeSeedData(state) {
  if (!state || !Array.isArray(state.queue)) return state;
  const mergeById = (savedArr, seedArr) => {
    const rows = Array.isArray(savedArr) ? savedArr : [];
    const ids = new Set(rows.map((r) => r && r.id).filter(Boolean));
    return [...rows, ...(seedArr || []).filter((r) => r && r.id && !ids.has(r.id))];
  };
  return {
    ...state,
    doctors: mergeById(state.doctors, INITIAL_DOCTORS),
    queue: mergeById(state.queue, INITIAL_QUEUE),
    inventory: mergeById(state.inventory, INITIAL_INVENTORY),
    prescriptions: mergeById(state.prescriptions, INITIAL_PRESCRIPTIONS),
    labOrders: mergeById(state.labOrders, INITIAL_LAB_ORDERS),
    appointments: mergeById(state.appointments, INITIAL_APPOINTMENTS),
    staff: mergeById(state.staff, STAFF_DIRECTORY),
    staffAccounts: mergeById(state.staffAccounts, INITIAL_STAFF_ACCOUNTS),
    clinics: mergeById(state.clinics, INITIAL_CLINICS),
    alerts:
      Array.isArray(state.alerts) && state.alerts.length > 0
        ? state.alerts
        : [
            { id: 'al-1', type: 'warning', message: 'Dr. Karthik Subramanian running ~12m delayed (Cabin 103)', time: '09:30 AM' },
            { id: 'al-2', type: 'danger', message: 'Low Stock: Amoxicillin 500mg + Clav (18 left)', time: '09:22 AM' },
            { id: 'al-3', type: 'danger', message: 'Low Stock: Cough Syrup (Benadryl DR) (14 left)', time: '09:15 AM' },
          ],
  };
}

function getInitialData() {
  const saved = clinicApi.loadState();
  if (saved && Array.isArray(saved.doctors) && Array.isArray(saved.queue)) {
    return withPatientIds(mergeSeedData({
      ...saved,
      staffAccounts:
        Array.isArray(saved.staffAccounts) && saved.staffAccounts.length > 0
          ? saved.staffAccounts
          : INITIAL_STAFF_ACCOUNTS,
      clinics: saved.clinics || INITIAL_CLINICS,
      patientProfile: saved.patientProfile || INITIAL_PATIENT_PROFILE,
      activePatientToken: saved.activePatientToken !== undefined ? saved.activePatientToken : '#14',
      patientClinicId: saved.patientClinicId || 'cauvery-clinic',
      patientMilestoneStep: saved.patientMilestoneStep ?? 0,
    }));
  }
  return withPatientIds({
    doctors: INITIAL_DOCTORS,
    queue: INITIAL_QUEUE,
    inventory: INITIAL_INVENTORY,
    prescriptions: INITIAL_PRESCRIPTIONS,
    labOrders: INITIAL_LAB_ORDERS,
    appointments: INITIAL_APPOINTMENTS,
    staff: STAFF_DIRECTORY,
    staffAccounts: INITIAL_STAFF_ACCOUNTS,
    clinics: INITIAL_CLINICS,
    patientProfile: INITIAL_PATIENT_PROFILE,
    activePatientToken: '#14',
    patientClinicId: 'cauvery-clinic',
    patientMilestoneStep: 0,
    alerts: [
      { id: 'al-1', type: 'warning', message: 'Dr. Karthik Subramanian running ~12m delayed (Cabin 103)', time: '09:30 AM' },
      { id: 'al-2', type: 'danger', message: 'Low Stock: Amoxicillin 500mg + Clav (18 left)', time: '09:22 AM' },
      { id: 'al-3', type: 'danger', message: 'Low Stock: Cough Syrup (Benadryl DR) (14 left)', time: '09:15 AM' },
    ],
  });
}

export function ClinicProvider({ children }) {
  const [data, setData] = useState(getInitialData);
  const [authUser, setAuthUser] = useState(() => clinicApi.loadSession());
  const [toast, setToast] = useState(null);

  // Persist domain state to localStorage on every update
  useEffect(() => {
    clinicApi.saveState(data);
  }, [data]);

  // Persist auth session
  useEffect(() => {
    clinicApi.saveSession(authUser);
  }, [authUser]);

  // Cross-tab real-time sync (updates /hall-display and other open role tabs instantly!)
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === clinicApi.getStorageKey() && e.newValue) {
        try {
          setData(JSON.parse(e.newValue));
        } catch {
          // ignore malformed storage update
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // Optional demo sync server (node sync-server.mjs): shares state with
  // the Patient app, which is a different origin (separate localStorage).
  useEffect(() => {
    if (!clinicApi.startStateSync) return undefined;
    return clinicApi.startStateSync((remote) => {
      setData((prev) => {
        if (!remote || !Array.isArray(remote.doctors) || !Array.isArray(remote.queue)) return prev;
        const merged = withPatientIds(mergeSeedData(remote));
        return JSON.stringify(prev) === JSON.stringify(merged) ? prev : merged;
      });
    });
  }, []);

  const showToast = (message, tone = 'success') => {
    const id = Date.now() + Math.random();
    setToast({ message, tone, id });
    setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, 3500);
  };

  // --- Auth Actions ---
  const login = (user) => {
    setAuthUser(user);
    setData((prev) => ({
      ...prev,
      staffAccounts: (prev.staffAccounts || []).map((acc) =>
        acc.email.toLowerCase() === (user.email || '').toLowerCase()
          ? { ...acc, lastLogin: `${formatTodayLabel()}, ${formatNow()}` }
          : acc
      ),
    }));
    showToast(`Signed in as ${user.name} (${user.title})`);
  };

  const logout = () => {
    setAuthUser(null);
    showToast('Signed out cleanly');
  };

  // --- Shared Real-Time Queue & ETA Helpers ---
  // Returns ordered active tokens for a doctor with live computed ETA range & NOW/NEXT badge
  const getDoctorQueueWithEta = (doctorId) => {
    const doc = data.doctors.find((d) => d.id === doctorId);
    const avg = doc?.avgConsultMins || CLINIC_CONFIG.defaultAvgConsultMins || 8;
    const isPaused = doc?.status === 'Paused';

    const active = data.queue.filter(
      (p) => p.doctorId === doctorId && (p.status === 'consulting' || p.status === 'waiting')
    );

    const consulting = active.find((p) => p.status === 'consulting');
    const orderedWaiting = active.filter((p) => p.id !== consulting?.id);
    const ordered = consulting ? [consulting, ...orderedWaiting] : orderedWaiting;

    return ordered.map((item, idx) => {
      const badge = idx === 0 ? 'NOW' : idx === 1 ? 'NEXT' : null;
      if (idx === 0) {
        return { ...item, badge, position: 0, etaMins: 0, etaRange: isPaused ? 'Paused' : 'In Cabin' };
      }
      const baseEta = idx * avg;
      const low = Math.max(2, baseEta - Math.max(2, Math.round(avg * 0.25)));
      const high = baseEta + Math.max(3, Math.round(avg * 0.35));
      return {
        ...item,
        badge,
        position: idx,
        etaMins: baseEta,
        etaRange: isPaused ? 'Paused' : `${low}–${high} mins`,
      };
    });
  };

  // Add Walk-In or Emergency patient (sequential per doctor)
  const addToken = ({
    name,
    age,
    gender = 'Male',
    phone,
    language = 'English',
    doctorId = 'doc-1',
    reason = 'OP Consultation',
    isWalkIn = true,
    isEmergency = false,
  }) => {
    const doc = data.doctors.find((d) => d.id === doctorId) || data.doctors[0];
    const seq = doc.nextSeq;
    const token = isEmergency ? `EMG-${seq}` : formatToken(doc.tokenPrefix, seq);

    const newEntry = {
      id: `tok-${Date.now()}-${seq}`,
      token,
      seq,
      name: name.trim(),
      age: Number(age) || 30,
      gender,
      phone: phone.trim() || '+91 98422 00000',
      patientId: patientIdFromPhone(phone) || undefined,
      clinicId: CLINIC_CONFIG.clinicId,
      language,
      doctorId: doc.id,
      doctorName: doc.name,
      reason: reason.trim() || 'OP Consultation',
      history: isEmergency
        ? 'Priority emergency triage entry.'
        : isWalkIn
        ? 'Walk-in registration at front desk.'
        : 'Booked appointment check-in.',
      status: 'waiting',
      is_near: isEmergency ? true : false,
      isEmergency,
      isWalkIn,
      push_back_count: 0,
      checkInTime: formatNow(),
      calledAt: null,
      diagnosis: '',
      notes: '',
      nextVisitDate: '',
      tests: [],
      medicines: [],
    };

    setData((prev) => {
      let nextQueue = [...prev.queue];
      if (isEmergency) {
        // Insert immediately into NEXT slot (right after current consulting token)
        const consultingIdx = nextQueue.findIndex(
          (p) => p.doctorId === doc.id && p.status === 'consulting'
        );
        if (consultingIdx >= 0) {
          nextQueue.splice(consultingIdx + 1, 0, newEntry);
        } else {
          const firstDocIdx = nextQueue.findIndex(
            (p) => p.doctorId === doc.id && p.status === 'waiting'
          );
          if (firstDocIdx >= 0) {
            nextQueue.splice(firstDocIdx, 0, newEntry);
          } else {
            nextQueue.push(newEntry);
          }
        }
      } else {
        // If no active consulting token for doctor, still keep waiting so doctor can call
        nextQueue.push(newEntry);
      }

      const nextDoctors = prev.doctors.map((d) =>
        d.id === doc.id ? { ...d, nextSeq: d.nextSeq + 1 } : d
      );

      return { ...prev, queue: nextQueue, doctors: nextDoctors };
    });

    showToast(
      isEmergency
        ? `EMERGENCY Token ${token} promoted to NEXT slot for ${doc.name}`
        : `Token ${token} generated for ${name} (${doc.name})`,
      isEmergency ? 'warning' : 'success'
    );
    return newEntry;
  };

  // Desk arrival confirmation (Admin/Doctor at the front desk).
  // Sets `desk_arrived` (+ timestamp) — never touches `is_near`,
  // which is the patient's own "On My Way" flag.
  const toggleArrived = (tokenId) => {
    setData((prev) => ({
      ...prev,
      queue: prev.queue.map((p) => {
        if (p.id !== tokenId) return p;
        const next = !p.desk_arrived;
        return {
          ...p,
          desk_arrived: next,
          desk_arrived_at: next ? new Date().toISOString() : null,
        };
      }),
    }));
  };

  // Push back a called / waiting patient who hasn't arrived.
  // Cap comes from CLINIC_CONFIG.pushBackCap (default 2):
  // the (cap+1)th miss automatically marks status as 'no-show'.
  const pushBackToken = (tokenId) => {
    const target = data.queue.find((p) => p.id === tokenId);
    if (!target) return;

    const cap = CLINIC_CONFIG.pushBackCap ?? 2;
    const newCount = (target.push_back_count || 0) + 1;
    if (newCount > cap) {
      setData((prev) => {
        const updatedQueue = prev.queue.map((p) =>
          p.id === tokenId
            ? {
                ...p,
                status: 'no-show',
                push_back_count: newCount,
                notes: `${p.notes ? p.notes + ' | ' : ''}Auto-marked No-Show after ${cap} push-backs (${cap + 1}rd missed call).`,
              }
            : p
        );
        // If that patient was consulting, promote the next waiting token
        if (target.status === 'consulting') {
          const nextIdx = updatedQueue.findIndex(
            (p) => p.doctorId === target.doctorId && p.status === 'waiting'
          );
          if (nextIdx >= 0) {
            updatedQueue[nextIdx] = {
              ...updatedQueue[nextIdx],
              status: 'consulting',
              desk_arrived: true,
              desk_arrived_at: updatedQueue[nextIdx].desk_arrived_at || new Date().toISOString(),
              calledAt: Date.now(),
            };
          }
        }
        return { ...prev, queue: updatedQueue };
      });
      showToast(
        `${target.token} (${target.name}) marked NO-SHOW after ${cap} push-backs (${cap + 1}rd miss)`,
        'warning'
      );
      return;
    }

    // Move target back by 2 slots within the same doctor's waiting list
    setData((prev) => {
      const updated = prev.queue.filter((p) => p.id !== tokenId);
      const movedPatient = {
        ...target,
        status: 'waiting',
        is_near: false,
        desk_arrived: false,
        desk_arrived_at: null,
        push_back_count: newCount,
      };

      const docWaitingIndices = [];
      updated.forEach((p, idx) => {
        if (p.doctorId === target.doctorId && p.status === 'waiting') {
          docWaitingIndices.push(idx);
        }
      });

      let insertIdx = updated.length;
      if (docWaitingIndices.length >= 2) {
        insertIdx = docWaitingIndices[1] + 1;
      } else if (docWaitingIndices.length === 1) {
        insertIdx = docWaitingIndices[0] + 1;
      }
      updated.splice(insertIdx, 0, movedPatient);

      // If target was consulting, advance first waiting patient to consulting
      if (target.status === 'consulting') {
        const nextIdx = updated.findIndex(
          (p) => p.doctorId === target.doctorId && p.status === 'waiting' && p.id !== tokenId
        );
        if (nextIdx >= 0) {
          updated[nextIdx] = {
            ...updated[nextIdx],
            status: 'consulting',
            calledAt: Date.now(),
          };
        }
      }

      return { ...prev, queue: updated };
    });

    showToast(
      `Pushed back ${target.token} (Push-back ${newCount}/${cap} — ${cap + 1}rd miss = No-Show)`,
      'warning'
    );
  };

  // Flag an existing waiting token as emergency -> promote straight to NEXT slot
  const flagEmergency = (tokenId) => {
    const target = data.queue.find((p) => p.id === tokenId);
    if (!target) return;

    setData((prev) => {
      const rest = prev.queue.filter((p) => p.id !== tokenId);
      const promoted = { ...target, isEmergency: true, status: target.status === 'consulting' ? 'consulting' : 'waiting' };

      if (target.status === 'consulting') {
        return { ...prev, queue: prev.queue.map((p) => (p.id === tokenId ? promoted : p)) };
      }

      const consultingIdx = rest.findIndex(
        (p) => p.doctorId === target.doctorId && p.status === 'consulting'
      );
      if (consultingIdx >= 0) {
        rest.splice(consultingIdx + 1, 0, promoted);
      } else {
        rest.unshift(promoted);
      }
      return { ...prev, queue: rest };
    });

    showToast(`EMERGENCY flagged — ${target.token} (${target.name}) promoted to NEXT slot!`, 'warning');
  };

  // Pause / Resume doctor session (syncs Admin monitor + Hall Display)
  const toggleDoctorPause = (doctorId) => {
    let nextStatus = 'On Time';
    setData((prev) => ({
      ...prev,
      doctors: prev.doctors.map((d) => {
        if (d.id !== doctorId) return d;
        nextStatus = d.status === 'Paused' ? 'On Time' : 'Paused';
        return { ...d, status: nextStatus };
      }),
    }));
    showToast(
      nextStatus === 'Paused'
        ? 'Doctor session PAUSED — Hall Display & Admin updated'
        : 'Doctor session RESUMED — Queue active',
      nextStatus === 'Paused' ? 'warning' : 'success'
    );
  };

  const setDoctorStatus = (doctorId, status) => {
    setData((prev) => ({
      ...prev,
      doctors: prev.doctors.map((d) => (d.id === doctorId ? { ...d, status } : d)),
    }));
  };

  // Complete consultation -> Rx to Pharmacy, Pending Lab Orders, rolling avg consult recalc, advance token
  const completeAndNext = (patient, form) => {
    const validMeds = (form.medicines || []).filter((m) => m.name && m.name.trim());
    const checkedTests = form.tests || [];

    // Compute realistic elapsed consult duration (clamped 4–18 mins for live rolling average)
    const elapsedRaw = patient.calledAt
      ? Math.round((Date.now() - patient.calledAt) / 60000)
      : 8;
    const consultMins = Math.min(18, Math.max(4, elapsedRaw || 8));

    let nextActive = null;

    setData((prev) => {
      // 1. Complete current & promote next waiting token
      const updatedQueue = prev.queue.map((p) =>
        p.id === patient.id
          ? {
              ...p,
              status: 'completed',
              completedAt: formatNow(),
              consultMins,
              waitMins: p.waitMins || Math.max(6, Math.round(8 + Math.random() * 9)),
              diagnosis: form.diagnosis,
              notes: form.notes,
              nextVisitDate: form.nextVisitDate,
              patientId: p.patientId || patientIdFromPhone(p.phone) || undefined,
              clinicId: p.clinicId || CLINIC_CONFIG.clinicId,
              tests: checkedTests,
              medicines: validMeds,
            }
          : p
      );

      const nextIdx = updatedQueue.findIndex(
        (p) => p.doctorId === patient.doctorId && p.status === 'waiting'
      );
      if (nextIdx >= 0) {
        updatedQueue[nextIdx] = {
          ...updatedQueue[nextIdx],
          status: 'consulting',
          calledAt: Date.now(),
        };
        nextActive = updatedQueue[nextIdx];
      }

      // 2. Recalculate doctor's rolling avg consult duration (self-correcting ETA)
      const updatedDoctors = prev.doctors.map((d) => {
        if (d.id !== patient.doctorId) return d;
        const history = [...(d.consultDurations || [8]), consultMins].slice(-10);
        const avg = Math.round(history.reduce((a, b) => a + b, 0) / history.length);
        return {
          ...d,
          consultDurations: history,
          avgConsultMins: avg,
          seenToday: d.seenToday + 1,
        };
      });

      // 3. Push prescription directly to Pharmacy counter
      const nextPrescriptions = [...prev.prescriptions.filter((rx) => rx.token !== patient.token)];
      if (validMeds.length > 0 || checkedTests.length > 0) {
        const items = validMeds.map((m) => {
          const invMatch = prev.inventory.find((i) =>
            i.name.toLowerCase().includes(m.name.toLowerCase().split(' ')[0])
          );
          return {
            name: m.name,
            qty: Number(m.qty) || 5,
            dose: m.dose || '1-0-1',
            days: m.duration || '3 days',
            unitPrice: invMatch ? invMatch.unitPrice : 15.0,
          };
        });
        const labAdvance = checkedTests.reduce((sum, tName) => {
          const found = DIAGNOSTIC_TEST_OPTIONS.find((o) => o.name === tName);
          return sum + (found ? found.amount : 250);
        }, 0);

        nextPrescriptions.unshift({
          id: `rx-${Date.now()}`,
          token: patient.token,
          patientName: patient.name,
          age: patient.age,
          gender: patient.gender,
          phone: patient.phone,
          doctorName: patient.doctorName,
          sentAt: formatNow(),
          status: 'NEW PRESCRIPTION',
          testsOrdered: checkedTests,
          labAdvance,
          paymentMethod: 'UPI',
          paidAt: null,
          diagnosis: form.diagnosis || 'General Consultation',
          items,
        });
      }

      // 4. Create Pending Lab Orders
      const newLabs = checkedTests.map((tName, idx) => {
        const meta = DIAGNOSTIC_TEST_OPTIONS.find((o) => o.name === tName);
        return {
          id: `lab-${Date.now()}-${idx}`,
          token: patient.token,
          patientName: patient.name,
          testName: tName,
          category: meta?.category || 'Diagnostics',
          orderedBy: patient.doctorName,
          orderedAt: formatNow(),
          status: 'Pending',
          amount: meta?.amount || 300,
        };
      });

      return {
        ...prev,
        queue: updatedQueue,
        doctors: updatedDoctors,
        prescriptions: nextPrescriptions,
        labOrders: [...newLabs, ...prev.labOrders],
      };
    });

    showToast(
      `Completed ${patient.token} (${patient.name}) — Rx sent to Pharmacy & ETA updated!`
    );
    return nextActive;
  };

  // --- Lab Status Actions ---
  // Report Status is separate from Payment Status. Admin edits report
  // status to 'Pending' | 'Ready' (displayed as 'Ready for Collection').
  const setLabReportStatus = (labId, nextStatus) => {
    const status = nextStatus === 'Ready for Collection' ? 'Ready' : 'Pending';
    setData((prev) => ({
      ...prev,
      labOrders: prev.labOrders.map((l) =>
        l.id === labId ? { ...l, status } : l
      ),
    }));
    showToast(`Lab report status updated to ${status === 'Ready' ? 'Ready for Collection' : 'Pending'}`);
  };

  const toggleLabStatus = (labId) => {
    setData((prev) => {
      const lab = prev.labOrders.find((l) => l.id === labId);
      const next = lab?.status === 'Pending' ? 'Ready' : 'Pending';
      return {
        ...prev,
        labOrders: prev.labOrders.map((l) =>
          l.id === labId ? { ...l, status: next } : l
        ),
      };
    });
    showToast('Lab report status updated');
  };

  // --- Lab Payment State ---
  const [labPaymentModal, setLabPaymentModal] = useState({
    open: false,
    labId: null,
    paymentMethod: 'UPI'
  });

  // --- Lab Payment Collection ---
  const showLabPaymentPopup = (labId) => {
    const lab = data.labOrders.find((l) => l.id === labId);
    if (!lab || lab.status !== 'Ready' || lab.paymentStatus === 'Paid') {
      showToast('Cannot collect payment - report not eligible');
      return;
    }
    setLabPaymentModal({ open: true, labId, paymentMethod: 'UPI' });
  };

  const collectLabPayment = (labId, paymentMethod) => {
    setData((prev) => {
      const lab = prev.labOrders.find((l) => l.id === labId);
      if (!lab || lab.status !== 'Ready' || lab.paymentStatus === 'Paid') {
        showToast('Cannot collect payment - report not eligible');
        return prev;
      }
      const now = new Date();
      const updatedLabs = prev.labOrders.map((l) =>
        l.id === labId
          ? {
              ...l,
              paymentMethod,
              paymentStatus: 'Paid',
              paymentAmount: l.amount,
              paymentDate: now.toISOString().slice(0, 10),
              paymentTime: now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }),
              paymentTimestamp: now.toISOString(),
            }
          : l
      );
      showToast(`Lab payment collected via ${paymentMethod}`);
      setLabPaymentModal({ open: false, labId: null, paymentMethod: 'UPI' });
      return { ...prev, labOrders: updatedLabs };
    });
  };

  // --- Prescription Payment Collection ---
  const collectPrescriptionPayment = (rxId, paymentMethod) => {
    setData((prev) => {
      const rx = prev.prescriptions.find((r) => r.id === rxId);
      if (!rx || rx.paymentStatus === 'Paid') {
        showToast('Cannot collect payment - already paid');
        return prev;
      }
      const now = new Date();
      const updatedScripts = prev.prescriptions.map((r) =>
        r.id === rxId
          ? {
              ...r,
              paymentMethod,
              paymentStatus: 'Paid',
              paidAt: now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }),
              paidDate: now.toISOString().slice(0, 10),
              paymentTimestamp: now.toISOString(),
            }
          : r
      );
      showToast(`Prescription payment collected via ${paymentMethod}`);
      return { ...prev, prescriptions: updatedScripts };
    });
  };

  // --- Pharmacy Actions ---
  const updatePrescriptionStatus = (rxId, status) => {
    setData((prev) => ({
      ...prev,
      prescriptions: prev.prescriptions.map((r) =>
        r.id === rxId ? { ...r, status } : r
      ),
    }));
    showToast(`Prescription updated to ${status}`);
  };

  const markPrescriptionPaid = (rxId, paymentMethod, includeLabAdvance) => {
    const rx = data.prescriptions.find((r) => r.id === rxId);
    if (!rx) return;

    const lowStockWarnings = [];

    setData((prev) => {
      const updatedInventory = prev.inventory.map((inv) => {
        const match = rx.items.find((med) =>
          med.name.toLowerCase().includes(inv.name.toLowerCase().split(' ')[0])
        );
        if (!match) return inv;
        const newStock = Math.max(0, inv.stock - (Number(match.qty) || 1));
        if (newStock <= inv.minStock) {
          lowStockWarnings.push(`${inv.name} (${newStock} left)`);
        }
        return { ...inv, stock: newStock };
      });

      const now = new Date();
      const updatedRx = prev.prescriptions.map((r) =>
        r.id === rxId
          ? {
              ...r,
              status: 'COLLECTED',
              paymentMethod,
              paymentStatus: 'Paid',
              paidAt: formatNow(),
              paidDate: now.toISOString().slice(0, 10),
              paymentTimestamp: now.toISOString(),
              labAdvance: includeLabAdvance ? r.labAdvance : 0,
            }
          : r
      );

      const newAlerts = lowStockWarnings.map((msg, i) => ({
        id: `al-low-${Date.now()}-${i}`,
        type: 'danger',
        message: `Low Stock Alert: ${msg}`,
        time: formatNow(),
      }));

      return {
        ...prev,
        inventory: updatedInventory,
        prescriptions: updatedRx,
        alerts: [...newAlerts, ...prev.alerts].slice(0, 12),
      };
    });

    if (lowStockWarnings.length > 0) {
      showToast(
        `Paid (${paymentMethod}) & stock deducted. LOW STOCK: ${lowStockWarnings.join(', ')}`,
        'warning'
      );
    } else {
      showToast(`Token ${rx.token} marked PAID & COLLECTED (${paymentMethod}). Stock deducted.`);
    }
  };

  // --- Inventory CRUD ---
  const addInventoryItem = (item) => {
    const newItem = {
      id: `inv-${Date.now()}`,
      sku: item.sku?.trim() || `MED-${Math.floor(200 + Math.random() * 799)}`,
      name: item.name.trim(),
      category: item.category || 'General',
      batch: item.batch?.trim() || 'CA26N01',
      expiry: item.expiry?.trim() || '2028-02',
      stock: Number(item.stock) || 0,
      minStock: Number(item.minStock) || 20,
      unitPrice: Number(item.unitPrice) || 10,
    };
    setData((prev) => ({
      ...prev,
      inventory: [newItem, ...prev.inventory],
    }));
    showToast(`Added ${newItem.name} (+${newItem.stock} units)`);
  };

  const updateInventoryItem = (id, patch) => {
    setData((prev) => ({
      ...prev,
      inventory: prev.inventory.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    }));
    showToast('Inventory item updated');
  };

  const deleteInventoryItem = (id) => {
    const item = data.inventory.find((i) => i.id === id);
    setData((prev) => ({
      ...prev,
      inventory: prev.inventory.filter((i) => i.id !== id),
    }));
    if (item) showToast(`Deleted ${item.name} from inventory`, 'warning');
  };

  // --- Patient Registry Update ---
  const updatePatientRecord = (patientId, patch) => {
    setData((prev) => ({
      ...prev,
      queue: prev.queue.map((p) => (p.id === patientId ? { ...p, ...patch } : p)),
    }));
    showToast('Patient record updated');
  };

  // --- Doctor Schedules CRUD (with validation) ---
  const addDoctor = (docInput) => {
    const prefix = (docInput.tokenPrefix || '').trim().toUpperCase();
    const avg = Math.round(Number(docInput.avgConsultMins));
    const fee = Number(docInput.fee);
    if (!docInput.name?.trim() || !docInput.qualification?.trim() || !docInput.specialty?.trim() || !docInput.cabin?.trim()) {
      return { ok: false, error: 'Name, qualification, specialty, and cabin are required.' };
    }
    if (docInput.phone?.trim() && !isValidIndianMobile(docInput.phone)) {
      return { ok: false, error: 'Phone must be a valid 10-digit mobile number with +91 (starting 6–9).' };
    }
    if (!prefix || prefix.length > 3) {
      return { ok: false, error: 'Token prefix must be 1–3 characters (e.g. #, D, EN).' };
    }
    if (data.doctors.some((d) => d.tokenPrefix.toUpperCase() === prefix)) {
      return { ok: false, error: `Token prefix "${prefix}" is already assigned to another doctor.` };
    }
    if (!Number.isFinite(avg) || avg < 1) {
      return { ok: false, error: 'Default avg consult time must be a positive integer (mins).' };
    }
    if (!Number.isFinite(fee) || fee <= 0) {
      return { ok: false, error: 'Consultation fee must be greater than ₹0.' };
    }

    const newDoc = {
      id: `doc-${Date.now()}`,
      name: docInput.name.trim(),
      qualification: docInput.qualification.trim(),
      specialty: docInput.specialty.trim(),
      cabin: docInput.cabin.trim(),
      session: (docInput.session || 'Morning OP 08:00 - 13:00').trim(),
      phone: (docInput.phone || '+91 98422 00000').trim(),
      fee,
      tokenPrefix: prefix,
      nextSeq: 1,
      avgConsultMins: avg,
      consultDurations: [avg],
      idleMins: 1.5,
      status: 'On Time',
      seenToday: 0,
    };

    setData((prev) => ({
      ...prev,
      doctors: [...prev.doctors, newDoc],
    }));
    showToast(`Added ${newDoc.name} (${newDoc.cabin})`);
    return { ok: true, doctor: newDoc };
  };

  const updateDoctor = (docId, docInput) => {
    const prefix = (docInput.tokenPrefix || '').trim().toUpperCase();
    const avg = Math.round(Number(docInput.avgConsultMins));
    const fee = Number(docInput.fee);
    if (!docInput.name?.trim() || !docInput.qualification?.trim() || !docInput.specialty?.trim() || !docInput.cabin?.trim()) {
      return { ok: false, error: 'Name, qualification, specialty, and cabin are required.' };
    }
    if (docInput.phone?.trim() && !isValidIndianMobile(docInput.phone)) {
      return { ok: false, error: 'Phone must be a valid 10-digit mobile number with +91 (starting 6–9).' };
    }
    if (!prefix || prefix.length > 3) {
      return { ok: false, error: 'Token prefix must be 1–3 characters.' };
    }
    if (data.doctors.some((d) => d.id !== docId && d.tokenPrefix.toUpperCase() === prefix)) {
      return { ok: false, error: `Token prefix "${prefix}" is already used by another doctor.` };
    }
    if (!Number.isFinite(avg) || avg < 1) {
      return { ok: false, error: 'Avg consult time must be a positive integer.' };
    }
    if (!Number.isFinite(fee) || fee <= 0) {
      return { ok: false, error: 'Consultation fee must be greater than ₹0.' };
    }

    setData((prev) => ({
      ...prev,
      doctors: prev.doctors.map((d) =>
        d.id === docId
          ? {
              ...d,
              name: docInput.name.trim(),
              qualification: docInput.qualification.trim(),
              specialty: docInput.specialty.trim(),
              cabin: docInput.cabin.trim(),
              session: (docInput.session || d.session).trim(),
              phone: (docInput.phone || d.phone).trim(),
              fee,
              tokenPrefix: prefix,
              avgConsultMins: avg,
            }
          : d
      ),
    }));
    showToast(`Updated ${docInput.name}`);
    return { ok: true };
  };

  const deleteDoctor = (docId) => {
    const activeTokens = data.queue.filter(
      (q) => q.doctorId === docId && (q.status === 'waiting' || q.status === 'consulting')
    );
    if (activeTokens.length > 0) {
      const msg = `Cannot delete: ${activeTokens.length} active token(s) in queue. Complete or reassign them first.`;
      showToast(msg, 'warning');
      return { ok: false, error: msg };
    }
    const target = data.doctors.find((d) => d.id === docId);
    setData((prev) => ({
      ...prev,
      doctors: prev.doctors.filter((d) => d.id !== docId),
    }));
    if (target) showToast(`Removed ${target.name} from schedules`, 'warning');
    return { ok: true };
  };

  // --- Staff Directory CRUD ---
  const addStaffMember = (member) => {
    const newMember = {
      id: `st-${Date.now()}`,
      name: member.name.trim(),
      role: member.role.trim(),
      dept: member.dept.trim(),
      shift: member.shift.trim() || '08:00 - 16:00',
      status: member.status || 'Active',
      phone: member.phone.trim() || '+91 98422 00000',
    };
    setData((prev) => ({
      ...prev,
      staff: [newMember, ...prev.staff],
    }));
    showToast(`Added ${newMember.name} to Staff Directory`);
    return newMember;
  };

  const updateStaffMember = (id, patch) => {
    setData((prev) => ({
      ...prev,
      staff: prev.staff.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    }));
    showToast('Staff record updated');
  };

  const deleteStaffMember = (id) => {
    const found = data.staff.find((m) => m.id === id);
    setData((prev) => ({
      ...prev,
      staff: prev.staff.filter((m) => m.id !== id),
    }));
    if (found) showToast(`Removed ${found.name} from directory`, 'warning');
  };

  // --- Staff User Account / Credential CRUD (Admin RBAC Only) ---
  const assertAdmin = () => {
    if (authUser?.role !== 'admin') {
      const msg = 'Admin permission required to manage staff login credentials.';
      showToast(msg, 'warning');
      return { ok: false, error: msg };
    }
    return { ok: true };
  };

  const createStaffAccount = (acc) => {
    const guard = assertAdmin();
    if (!guard.ok) return guard;
    const email = (acc.email || '').trim().toLowerCase();
    if (!acc.name?.trim() || !email || !acc.password?.trim()) {
      return { ok: false, error: 'Name, login email/ID, and password are required.' };
    }
    if ((data.staffAccounts || []).some((a) => a.email.toLowerCase() === email)) {
      return { ok: false, error: `Login ID "${email}" already exists.` };
    }
    const newAcc = {
      id: `acc-${Date.now()}`,
      staffId: acc.staffId || null,
      name: acc.name.trim(),
      title: acc.title?.trim() || (acc.role === 'admin' ? 'Hospital Admin' : acc.role === 'doctor' ? 'Doctor' : 'Pharmacy Counter Admin'),
      email,
      password: acc.password,
      role: acc.role || 'pharmacy',
      doctorId: acc.role === 'doctor' ? acc.doctorId || 'doc-1' : null,
      active: true,
      lastLogin: 'Never',
      updatedAt: formatTodayLabel(),
    };
    setData((prev) => ({
      ...prev,
      staffAccounts: [newAcc, ...(prev.staffAccounts || [])],
    }));
    showToast(`Login account created for ${newAcc.name} (${newAcc.email})`);
    return { ok: true, account: newAcc };
  };

  const updateStaffAccount = (id, patch) => {
    const guard = assertAdmin();
    if (!guard.ok) return guard;
    if (patch.email) {
      const clean = patch.email.trim().toLowerCase();
      if ((data.staffAccounts || []).some((a) => a.id !== id && a.email.toLowerCase() === clean)) {
        return { ok: false, error: `Login ID "${clean}" is already in use.` };
      }
      patch = { ...patch, email: clean };
    }
    setData((prev) => ({
      ...prev,
      staffAccounts: (prev.staffAccounts || []).map((a) =>
        a.id === id ? { ...a, ...patch, updatedAt: formatTodayLabel() } : a
      ),
    }));
    showToast('Staff account updated');
    return { ok: true };
  };

  const resetStaffPassword = (id, newPassword) => {
    const guard = assertAdmin();
    if (!guard.ok) return guard;
    if (!newPassword || newPassword.trim().length < 3) {
      return { ok: false, error: 'Password must be at least 3 characters.' };
    }
    setData((prev) => ({
      ...prev,
      staffAccounts: (prev.staffAccounts || []).map((a) =>
        a.id === id ? { ...a, password: newPassword.trim(), updatedAt: formatTodayLabel() } : a
      ),
    }));
    showToast('Password reset successfully');
    return { ok: true };
  };

  const toggleStaffAccountActive = (id) => {
    const guard = assertAdmin();
    if (!guard.ok) return guard;
    if (authUser?.id === id) {
      showToast('You cannot disable your own active admin account.', 'warning');
      return { ok: false, error: 'Cannot disable own account.' };
    }
    setData((prev) => ({
      ...prev,
      staffAccounts: (prev.staffAccounts || []).map((a) =>
        a.id === id ? { ...a, active: !a.active, updatedAt: formatTodayLabel() } : a
      ),
    }));
    showToast('Staff account status toggled');
    return { ok: true };
  };

  const deleteStaffAccount = (id) => {
    const guard = assertAdmin();
    if (!guard.ok) return guard;
    if (authUser?.id === id) {
      showToast('You cannot delete your own active admin account.', 'warning');
      return { ok: false, error: 'Cannot delete own account.' };
    }
    setData((prev) => ({
      ...prev,
      staffAccounts: (prev.staffAccounts || []).filter((a) => a.id !== id),
    }));
    showToast('Staff login account deleted', 'warning');
    return { ok: true };
  };

  // --- Appointments ---
  const addAppointment = (apt) => {
    setData((prev) => ({
      ...prev,
      appointments: [{ id: `apt-${Date.now()}`, status: 'Confirmed', ...apt }, ...prev.appointments],
    }));
    showToast(`Appointment booked for ${apt.patientName}`);
  };

  // --- Patient App Helpers ---
  const updatePatientProfile = (patch) => {
    setData((prev) => ({
      ...prev,
      patientProfile: { ...prev.patientProfile, ...patch },
    }));
  };

  const joinPatientQueue = (clinic, doctor) => {
    const targetDocId = data.doctors.some((d) => d.id === doctor.id) ? doctor.id : 'doc-1';
    const created = addToken({
      name: data.patientProfile.name,
      age: data.patientProfile.age,
      gender: data.patientProfile.gender,
      phone: data.patientProfile.phone,
      language: data.patientProfile.language === 'ta' ? 'தமிழ்' : 'English',
      doctorId: targetDocId,
      reason: `Joined via Patient Web App (${clinic.name})`,
      isWalkIn: false,
    });
    setData((prev) => ({
      ...prev,
      activePatientToken: created.token,
      patientClinicId: clinic.id,
      patientMilestoneStep: 0,
    }));
    return created;
  };

  // "On My Way": patient-declared near flag only (boolean, never GPS).
  const patientMarkOnMyWay = () => {
    const token = data.activePatientToken;
    if (!token) return;
    setData((prev) => ({
      ...prev,
      queue: prev.queue.map((p) =>
        p.token === token ? { ...p, is_near: true } : p
      ),
    }));
    showToast(`On your way — Token ${token} marked ON MY WAY`);
  };

  // "I'm Here": patient at the desk. Sets desk_arrived (+ timestamp);
  // the desk/Admin toggleArrived writes the same fields.
  const patientMarkImHere = () => {
    const token = data.activePatientToken;
    if (!token) return;
    setData((prev) => ({
      ...prev,
      patientMilestoneStep: Math.max(prev.patientMilestoneStep || 0, 1),
      queue: prev.queue.map((p) =>
        p.token === token
          ? { ...p, desk_arrived: true, desk_arrived_at: new Date().toISOString() }
          : p
      ),
    }));
    showToast(`Checked in — Token ${token} marked ARRIVED`);
  };

  // Back-compat alias (older callers): "I'm Here" semantics.
  const patientMarkArrived = patientMarkImHere;

  // Patient-confirmed travel estimate (mins) stored on the active token
  // for the travel-aware leave-by alert. No GPS/Maps API involved.
  const setTravelMinutes = (mins) => {
    const token = data.activePatientToken;
    if (!token) return;
    const travelMinutes = Math.max(0, Number(mins) || 0);
    setData((prev) => ({
      ...prev,
      queue: prev.queue.map((p) =>
        p.token === token ? { ...p, travelMinutes } : p
      ),
    }));
  };

  const wipePatientData = () => {
    setData((prev) => ({
      ...prev,
      activePatientToken: null,
      patientMilestoneStep: 0,
      patientProfile: {
        ...prev.patientProfile,
        name: 'Guest Patient',
        phone: '+91 00000 00000',
        dpdpConsent: false,
        recentClinics: [],
      },
    }));
    showToast('Patient data permanently wiped from this browser session', 'warning');
  };

  const resetDemoData = () => {
    clinicApi.clearState();
    setData({
      doctors: INITIAL_DOCTORS,
      queue: INITIAL_QUEUE,
      inventory: INITIAL_INVENTORY,
      prescriptions: INITIAL_PRESCRIPTIONS,
      labOrders: INITIAL_LAB_ORDERS,
      appointments: INITIAL_APPOINTMENTS,
      staff: STAFF_DIRECTORY,
      staffAccounts: INITIAL_STAFF_ACCOUNTS,
      clinics: INITIAL_CLINICS,
      patientProfile: INITIAL_PATIENT_PROFILE,
      activePatientToken: '#14',
      patientClinicId: 'cauvery-clinic',
      patientMilestoneStep: 0,
      alerts: [
        { id: 'al-1', type: 'warning', message: 'Dr. Karthik Subramanian running ~12m delayed (Cabin 103)', time: '09:30 AM' },
        { id: 'al-2', type: 'danger', message: 'Low Stock: Amoxicillin 500mg + Clav (18 left)', time: '09:22 AM' },
      ],
    });
    showToast('Demo data reset to fresh Coimbatore pilot seed');
  };

  // --- Live Computed KPIs ---
  const kpis = useMemo(() => {
    const completed = data.queue.filter((p) => p.status === 'completed');
    const noShows = data.queue.filter((p) => p.status === 'no-show').length;
    const totalSeen = data.doctors.reduce((sum, d) => sum + d.seenToday, 0);
    const waitList = completed.map((p) => p.waitMins || 12);
    const avgWaitMins = waitList.length
      ? Math.round(waitList.reduce((a, b) => a + b, 0) / waitList.length)
      : 13;
    const doctorIdleMins = Number(
      (
        data.doctors.reduce((sum, d) => sum + (d.idleMins || 1.5), 0) /
        Math.max(1, data.doctors.length)
      ).toFixed(1)
    );
    const lowStockCount = data.inventory.filter((i) => i.stock <= i.minStock).length;
    const delayedDoctors = data.doctors.filter((d) => d.status === 'Delayed').length;

    return { totalSeen, avgWaitMins, doctorIdleMins, noShows, lowStockCount, delayedDoctors };
  }, [data.queue, data.doctors, data.inventory]);

  return (
    <ClinicContext.Provider
      value={{
        ...data,
        authUser,
        login,
        logout,
        kpis,
        toast,
        showToast,
        getDoctorQueueWithEta,
        addToken,
        toggleArrived,
        pushBackToken,
        flagEmergency,
        toggleDoctorPause,
        setDoctorStatus,
        completeAndNext,
        toggleLabStatus,
        setLabReportStatus,
        labPaymentModal,
        setLabPaymentModal,
        showLabPaymentPopup,
        collectLabPayment,
        collectPrescriptionPayment,
        updatePrescriptionStatus,
        markPrescriptionPaid,
        addInventoryItem,
        updateInventoryItem,
        deleteInventoryItem,
        addAppointment,
        updatePatientRecord,
        addDoctor,
        updateDoctor,
        deleteDoctor,
        addStaffMember,
        updateStaffMember,
        deleteStaffMember,
        createStaffAccount,
        updateStaffAccount,
        resetStaffPassword,
        toggleStaffAccountActive,
        deleteStaffAccount,
        updatePatientProfile,
        joinPatientQueue,
        patientMarkArrived,
        patientMarkOnMyWay,
        patientMarkImHere,
        setTravelMinutes,
        wipePatientData,
        resetDemoData,
      }}
    >
      {children}
    </ClinicContext.Provider>
  );
}

export const useClinic = () => {
  const ctx = useContext(ClinicContext);
  if (!ctx) throw new Error('useClinic must be used inside ClinicProvider');
  return ctx;
};
