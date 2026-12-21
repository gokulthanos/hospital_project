import React, { useState } from 'react';
import { Plus, Pencil, Trash2, X, AlertCircle } from 'lucide-react';
import { useClinic } from '../ClinicContext';

const STATUS_PILLS = {
  'On Time': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Delayed: 'bg-amber-50 text-amber-700 border-amber-200',
  Paused: 'bg-slate-100 text-slate-600 border-slate-200',
};

const EMPTY_FORM = {
  name: '',
  qualification: '',
  specialty: '',
  cabin: '',
  fee: 400,
  session: 'Morning OP 08:30 - 13:00',
  tokenPrefix: '',
  avgConsultMins: 8,
  phone: '',
};

export default function AdminDoctorManager() {
  const {
    doctors,
    queue,
    setDoctorStatus,
    addDoctor,
    updateDoctor,
    deleteDoctor,
    showToast,
  } = useClinic();

  const [modal, setModal] = useState(null); // null | { mode: 'add'|'edit', doc }
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');

  const openAdd = () => {
    setError('');
    setForm(EMPTY_FORM);
    setModal({ mode: 'add' });
  };

  const openEdit = (doc) => {
    setError('');
    setForm({
      name: doc.name,
      qualification: doc.qualification,
      specialty: doc.specialty,
      cabin: doc.cabin,
      fee: doc.fee,
      session: doc.session,
      tokenPrefix: doc.tokenPrefix,
      avgConsultMins: doc.avgConsultMins,
      phone: doc.phone || '',
    });
    setModal({ mode: 'edit', doc });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const res =
      modal.mode === 'add' ? addDoctor(form) : updateDoctor(modal.doc.id, form);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setModal(null);
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-extrabold text-slate-900">
            Doctor Schedules ({doctors.length})
          </h2>
          <p className="text-xs text-slate-500">
            Unique token prefix, consultation fee, and rolling avg consult duration enforced on save.
          </p>
        </div>
        <button
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1E40AF] hover:bg-[#1E3A8A] text-white text-xs font-bold"
        >
          <Plus className="w-4 h-4" />
          Add Doctor
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {doctors.map((doc) => {
          const activeCount = queue.filter(
            (q) => q.doctorId === doc.id && (q.status === 'waiting' || q.status === 'consulting')
          ).length;
          return (
            <div
              key={doc.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-bold text-base text-slate-900">{doc.name}</h3>
                  <p className="text-xs text-[#1E40AF] font-semibold">
                    {doc.qualification} · {doc.specialty}
                  </p>
                </div>
                <span
                  className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border shrink-0 ${
                    STATUS_PILLS[doc.status] || STATUS_PILLS['On Time']
                  }`}
                >
                  {doc.status}
                </span>
              </div>

              <div className="text-xs text-slate-600 grid grid-cols-2 gap-2">
                <div>Cabin: <strong className="text-slate-900">{doc.cabin}</strong></div>
                <div>Prefix: <strong className="font-mono text-[#1E40AF]">{doc.tokenPrefix}</strong></div>
                <div>Fee: <strong className="text-slate-900">₹{doc.fee}</strong></div>
                <div>Avg Consult: <strong className="text-slate-900">{doc.avgConsultMins} min</strong></div>
                <div className="col-span-2">Session: <strong className="text-slate-900">{doc.session}</strong></div>
                <div className="col-span-2">Active Queue: <strong className={activeCount > 0 ? 'text-amber-700' : 'text-emerald-700'}>{activeCount} token(s)</strong></div>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                {['On Time', 'Delayed', 'Paused'].map((st) => (
                  <button
                    key={st}
                    onClick={() => {
                      setDoctorStatus(doc.id, st);
                      showToast(`${doc.name} set to ${st}`);
                    }}
                    className={`flex-1 py-1.5 text-[11px] font-bold rounded-lg border ${
                      doc.status === st
                        ? 'bg-[#1E40AF] text-white border-[#1E40AF]'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {st}
                  </button>
                ))}
                <button
                  onClick={() => openEdit(doc)}
                  className="p-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100"
                  title="Edit doctor"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => deleteDoctor(doc.id)}
                  className="p-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100"
                  title={activeCount > 0 ? 'Blocked while active tokens exist' : 'Delete doctor'}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / Edit Doctor Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-blue-50/50">
              <h3 className="text-sm font-extrabold text-slate-900">
                {modal.mode === 'add' ? 'Add New Doctor' : `Edit ${modal.doc.name}`}
              </h3>
              <button onClick={() => setModal(null)} className="text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-3">
              {error && (
                <div className="flex items-start gap-2 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 px-3 py-2.5 rounded-xl">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Doctor Name *</label>
                  <input
                    required
                    placeholder="e.g. Dr. Arvind Krishna"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Qualification *</label>
                  <input
                    required
                    placeholder="MBBS, MS (ENT)"
                    value={form.qualification}
                    onChange={(e) => setForm({ ...form, qualification: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Specialty *</label>
                  <input
                    required
                    placeholder="ENT Specialist"
                    value={form.specialty}
                    onChange={(e) => setForm({ ...form, specialty: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Cabin *</label>
                  <input
                    required
                    placeholder="Cabin 105"
                    value={form.cabin}
                    onChange={(e) => setForm({ ...form, cabin: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Unique Token Prefix *</label>
                  <input
                    required
                    maxLength={3}
                    placeholder="e.g. E or EN"
                    value={form.tokenPrefix}
                    onChange={(e) => setForm({ ...form, tokenPrefix: e.target.value.toUpperCase() })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl font-mono uppercase"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Consultation Fee (₹) *</label>
                  <input
                    required
                    type="number"
                    min="1"
                    value={form.fee}
                    onChange={(e) => setForm({ ...form, fee: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Default Avg Consult (min) *</label>
                  <input
                    required
                    type="number"
                    min="1"
                    value={form.avgConsultMins}
                    onChange={(e) => setForm({ ...form, avgConsultMins: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Session Hours *</label>
                  <input
                    required
                    placeholder="Morning OP 09:00 - 13:00"
                    value={form.session}
                    onChange={(e) => setForm({ ...form, session: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModal(null)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl border border-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold rounded-xl bg-[#1E40AF] hover:bg-[#1E3A8A] text-white"
                >
                  {modal.mode === 'add' ? 'Add Doctor' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
