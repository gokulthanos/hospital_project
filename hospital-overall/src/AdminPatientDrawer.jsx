import React, { useEffect, useState } from 'react';
import { X, User, Phone, Pill, FlaskConical, Save, Pencil, Eye } from 'lucide-react';
import { useClinic } from './ClinicContext';
import { formatIndianPhone, isValidIndianMobile } from './phone';

export default function AdminPatientDrawer({ patient, mode, onClose, onSwitchMode }) {
  const { prescriptions, labOrders, updatePatientRecord, showToast } = useClinic();
  const [form, setForm] = useState({
    name: '',
    age: '',
    gender: 'Male',
    phone: '',
    language: 'English',
    reason: '',
    history: '',
    notes: '',
  });

  useEffect(() => {
    if (patient) {
      setForm({
        name: patient.name || '',
        age: patient.age ?? '',
        gender: patient.gender || 'Male',
        phone: patient.phone || '',
        language: patient.language || 'English',
        reason: patient.reason || '',
        history: patient.history || '',
        notes: patient.notes || '',
      });
    }
  }, [patient]);

  if (!patient) return null;

  const linkedRx = prescriptions.filter((r) => r.token === patient.token || r.patientName === patient.name);
  const linkedLabs = labOrders.filter((l) => l.token === patient.token || l.patientName === patient.name);

  const handleSave = (e) => {
    e.preventDefault();
    if (form.phone.trim() && !isValidIndianMobile(form.phone)) {
      showToast('Please enter a valid 10-digit mobile number with +91 (starting 6–9).', 'warning');
      return;
    }
    updatePatientRecord(patient.id, {
      ...form,
      age: Number(form.age) || patient.age,
    });
    onSwitchMode('view');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]" onClick={onClose} />
      <aside className="relative z-10 w-full max-w-md bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#1E40AF] text-white font-mono font-extrabold text-sm flex items-center justify-center shrink-0">
              {patient.token}
            </div>
            <div className="min-w-0">
              <div className="font-extrabold text-base text-slate-900 truncate">{patient.name}</div>
              <div className="text-xs text-slate-500">{patient.doctorName} · {patient.status}</div>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-slate-200 text-slate-500">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Switch */}
        <div className="px-5 py-2.5 border-b border-slate-100 flex gap-2 bg-white">
          <button
            onClick={() => onSwitchMode('view')}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold ${
              mode === 'view' ? 'bg-blue-50 text-[#1E40AF]' : 'text-slate-500 hover:bg-slate-50'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            View Record
          </button>
          <button
            onClick={() => onSwitchMode('edit')}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold ${
              mode === 'edit' ? 'bg-blue-50 text-[#1E40AF]' : 'text-slate-500 hover:bg-slate-50'
            }`}
          >
            <Pencil className="w-3.5 h-3.5" />
            Edit Details
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {mode === 'view' ? (
            <>
              <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <div className="flex items-center gap-1.5 text-slate-600">
                  <User className="w-3.5 h-3.5 text-[#1E40AF]" />
                  <span>{patient.age} yrs · {patient.gender}</span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-600">
                  <Phone className="w-3.5 h-3.5 text-[#1E40AF]" />
                  <span>{patient.phone}</span>
                </div>
                <div>Language: <strong className="text-slate-900">{patient.language}</strong></div>
                <div>Check-In: <strong className="text-slate-900">{patient.checkInTime}</strong></div>
                <div>Type: <strong className="text-slate-900">{patient.isWalkIn ? 'Walk-In' : 'App / Online'}</strong></div>
                <div>Push-Backs: <strong className="text-slate-900">{patient.push_back_count || 0}/2</strong></div>
              </div>

              <div className="space-y-3">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Reason / Presenting Complaint
                  </div>
                  <p className="text-sm text-slate-900 mt-1">{patient.reason || '—'}</p>
                </div>
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Medical History
                  </div>
                  <p className="text-sm text-slate-700 mt-1">{patient.history || 'No history recorded.'}</p>
                </div>
                {patient.diagnosis && (
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Diagnosis
                    </div>
                    <p className="text-sm font-semibold text-[#1E40AF] mt-1">{patient.diagnosis}</p>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <Pill className="w-3.5 h-3.5 text-[#0F766E]" />
                  Prescriptions ({linkedRx.length})
                </div>
                {linkedRx.length === 0 ? (
                  <p className="text-xs text-slate-400">No prescriptions linked yet.</p>
                ) : (
                  linkedRx.map((rx) => (
                    <div key={rx.id} className="p-3 rounded-xl border border-slate-200 text-xs space-y-1">
                      <div className="flex justify-between font-bold">
                        <span>{rx.token} — {rx.status}</span>
                        <span>{rx.sentAt}</span>
                      </div>
                      <div className="text-slate-600">
                        {rx.items.map((it) => `${it.name} (${it.qty})`).join(', ')}
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <FlaskConical className="w-3.5 h-3.5 text-[#1E40AF]" />
                  Lab Orders ({linkedLabs.length})
                </div>
                {linkedLabs.length === 0 ? (
                  <p className="text-xs text-slate-400">No lab orders for this patient.</p>
                ) : (
                  linkedLabs.map((l) => (
                    <div key={l.id} className="p-3 rounded-xl border border-slate-200 text-xs flex justify-between items-center">
                      <div>
                        <div className="font-bold text-slate-900">{l.testName}</div>
                        <div className="text-slate-500">{l.orderedAt} · ₹{l.amount}</div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                          l.status === 'Ready'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {l.status}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </>
          ) : (
            <form onSubmit={handleSave} className="space-y-3.5">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Full Name</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Age</label>
                  <input
                    type="number"
                    min="1"
                    max="120"
                    value={form.age}
                    onChange={(e) => setForm({ ...form, age: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Gender</label>
                  <select
                    value={form.gender}
                    onChange={(e) => setForm({ ...form, gender: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white"
                  >
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Mobile</label>
                  <input
                    type="tel" inputMode="tel" autoComplete="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: formatIndianPhone(e.target.value) })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Language</label>
                  <select
                    value={form.language}
                    onChange={(e) => setForm({ ...form, language: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white"
                  >
                    <option value="English">English</option>
                    <option value="தமிழ்">தமிழ் (Tamil)</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Reason for Visit</label>
                <input
                  value={form.reason}
                  onChange={(e) => setForm({ ...form, reason: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Medical History</label>
                <textarea
                  rows={3}
                  value={form.history}
                  onChange={(e) => setForm({ ...form, history: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Notes</label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                />
              </div>
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#1E40AF] hover:bg-[#1E3A8A] text-white text-sm font-bold"
              >
                <Save className="w-4 h-4" />
                Save Patient Changes
              </button>
            </form>
          )}
        </div>
      </aside>
    </div>
  );
}
