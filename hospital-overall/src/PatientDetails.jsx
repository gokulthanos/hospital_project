import React, { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { useClinic } from './ClinicContext';
import { INITIAL_PATIENT_PROFILE, DEMO_PATIENTS } from './seedData';

const languageLabel = (p) => {
  const v = String(p.preferredLanguage || p.language || '').toLowerCase();
  return v === 'ta' || v.includes('tamil') || v.includes('தமிழ்') ? 'Tamil' : 'English';
};

export default function PatientDetails() {
  const { patientProfile, labOrders, prescriptions, appointments, staff, showToast } = useClinic();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPatient, setSelectedPatient] = useState(null);

  // All records shown in the table: the registered patient profile
  // plus the 10 demo records (kept separate, source: 'demo').
  const allPatients = useMemo(
    () => [
      ...(patientProfile?.name ? [{ ...patientProfile, id: patientProfile.id || 'PAT-PROFILE', source: 'profile' }] : []),
      ...DEMO_PATIENTS.map((p) => ({ ...p, source: 'demo' })),
    ],
    [patientProfile]
  );

  const filteredPatients = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return allPatients;
    return allPatients.filter((p) =>
      [p.id, p.name, p.gender, String(p.age), p.phone, p.bloodGroup, languageLabel(p)]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [searchQuery, allPatients]);

  // Get appointments for a specific patient
  const getAppointmentsByPatient = (patientName) => {
    return appointments.filter((a) => a.patientName === patientName);
  };

  // Get lab orders for a specific patient
  const getLabOrdersByPatient = (patientName) => {
    return labOrders.filter((l) => l.patientName === patientName);
  };

  // Get prescriptions for a specific patient
  const getPrescriptionsByPatient = (patientName) => {
    return prescriptions.filter((r) => r.patientName === patientName);
  };

  const handleSearch = (e) => {
    setSearchQuery(e.target.value);
  };

  const selectPatient = (patient) => {
    setSelectedPatient(patient);
  };

  const closePatient = () => {
    setSelectedPatient(null);
    setSearchQuery('');
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Patient Details</h2>
          <p className="text-xs text-slate-500">Search and view patient records</p>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={searchQuery}
            onChange={handleSearch}
            placeholder="Search by patient name, age, or gender..."
            className="w-full sm:w-64 px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1E40AF]"
          />
          <button
            onClick={closePatient}
            className="hidden sm:flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50"
            title="Close patient details"
          >
            <X className="w-3.5 h-3.5" />
            Close
          </button>
        </div>
      </div>

      {selectedPatient ? (
        <div className="p-5">
          {/* Patient Header */}
          <div className="border-b border-slate-100 pb-5 mb-5">
            <div className="flex items-center gap-4 mb-3">
              {/* Patient Avatar */}
              <div className="w-16 h-16 rounded-full bg-[#1E40AF] flex items-center justify-center flex-shrink-0">
                <span className="text-xl font-bold text-white">
                  {selectedPatient.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <div>
                <div className="text-xl font-extrabold text-slate-900">{selectedPatient.name}</div>
                <div className="text-sm text-slate-500">
                  Age {selectedPatient.age} · {selectedPatient.gender}
                  {selectedPatient.id ? ` · ${selectedPatient.id}` : ''}
                  {selectedPatient.source === 'demo' ? ' · Demo record' : ''}
                </div>
              </div>
            </div>

            {/* Patient Contact & Identify Info */}
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <div className="text-slate-500 uppercase tracking-wider">Phone</div>
                <div className="font-medium text-slate-900">{selectedPatient.phone}</div>
              </div>
              <div>
                <div className="text-slate-500 uppercase tracking-wider">Blood Group</div>
                <div className="font-medium text-slate-900">{selectedPatient.bloodGroup}</div>
              </div>
              <div>
                <div className="text-slate-500 uppercase tracking-wider">Preferred Language</div>
                <div className="font-medium text-slate-900">{languageLabel(selectedPatient)}</div>
              </div>
              <div>
                <div className="text-slate-500 uppercase tracking-wider">Area</div>
                <div className="font-medium text-slate-900">{selectedPatient.area || 'N/A'}</div>
              </div>
            </div>
          </div>

          {/* Visit History Section */}
          <div className="mt-6">
            <h3 className="text-base font-bold text-slate-900 mb-3">Visit History</h3>
            {selectedPatient.source === 'profile' ? (
              <div className="space-y-3">
                {selectedPatient.recentClinics?.map((clinic, idx) => (
                  <div
                    key={idx}
                    className="px-3 py-2 border rounded-xl hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div className="font-medium text-slate-900">{clinic.name}</div>
                      <div className="text-xs text-slate-400">{clinic.lastVisit}</div>
                    </div>
                    <div className="text-xs text-slate-500">
                      Doctor: {clinic.doctor}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {getAppointmentsByPatient(selectedPatient.name).map((apt) => (
                  <div key={apt.id} className="px-3 py-2 border rounded-xl hover:bg-slate-50 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="font-medium text-slate-900">Cauvery Clinic — Saravanampatti</div>
                      <div className="text-xs text-slate-400">{apt.time}</div>
                    </div>
                    <div className="text-xs text-slate-500">Doctor: {apt.doctorName} · {apt.type}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Appointments Section */}
          <div className="mt-6">
            <h3 className="text-base font-bold text-slate-900 mb-3">Appointments</h3>
            {true ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="text-left px-3 py-3">Time</th>
                      <th className="text-left px-3 py-3">Doctor</th>
                      <th className="text-left px-3 py-3">Type</th>
                      <th className="text-center px-3 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {getAppointmentsByPatient(selectedPatient.name).map((apt) => (
                      <tr key={apt.id} className="hover:bg-slate-50">
                        <td className="px-3 py-3 font-mono font-bold text-[#1E40AF]">{apt.time}</td>
                        <td className="px-3 py-3 text-xs text-slate-600">{apt.doctorName}</td>
                        <td className="px-3 py-3 text-xs text-slate-600">{apt.type}</td>
                        <td className="px-3 py-3 text-center">
                          <span
                            className={`inline-flex px-2 py-1 rounded-xs text-[9px] font-bold ${
                              apt.status === 'Confirmed' ? 'bg-blue-50 text-blue-600' : apt.status === 'Checked In' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                            }`}
                          >
                            {apt.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-slate-500 italic">No appointments found</p>
            )}
          </div>

          {/* Lab Orders Section */}
          <div className="mt-6">
            <h3 className="text-base font-bold text-slate-900 mb-3">Lab Orders</h3>
            {true ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="text-left px-3 py-3">Token</th>
                      <th className="text-left px-3 py-3">Test Name</th>
                      <th className="text-left px-3 py-3">Report Status</th>
                      <th className="text-right px-3 py-3">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {getLabOrdersByPatient(selectedPatient.name).map((lab) => (
                      <tr key={lab.id} className="hover:bg-slate-50">
                        <td className="px-3 py-3 font-mono font-bold text-[#1E40AF]">{lab.token}</td>
                        <td className="px-3 py-3 font-medium text-slate-800">{lab.testName}</td>
                        <td className="px-3 py-3 text-center">
                          <span
                            className={`text-[9px] font-bold px-2 py-1 rounded-full ${
                              lab.status === 'Ready' ? 'bg-teal-100 text-[#0F766E]' : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {lab.status === 'Ready' ? 'Ready for Collection' : 'Pending'}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-right font-semibold">₹{lab.amount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-slate-500 italic">No lab orders found</p>
            )}
          </div>

          {/* Prescriptions/Pharmacy Section */}
          <div className="mt-6">
            <h3 className="text-base font-bold text-slate-900 mb-3">Prescription History</h3>
            {true ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="text-left px-3 py-3">Token</th>
                      <th className="text-left px-3 py-3">Medicines</th>
                      <th className="text-left px-3 py-3">Payment Status</th>
                      <th className="text-right px-3 py-3">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {getPrescriptionsByPatient(selectedPatient.name).map((rx) => (
                      <tr key={rx.id} className="hover:bg-slate-50">
                        <td className="px-3 py-3 font-mono font-bold text-[#1E40AF]">{rx.token}</td>
                        <td className="px-3 py-3 text-xs text-slate-500">
                          {rx.items?.length > 0 ? rx.items.map((it) => it.name + '×' + it.qty).join(', ') : '—'}
                        </td>
                        <td className="px-3 py-3 text-center">
                          <span
                            className={`text-[9px] font-bold px-2 py-1 rounded-full ${
                              rx.paymentStatus === 'Paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {rx.paymentStatus}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-right font-semibold">₹{rx.labAdvance || 0}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-slate-500 italic">No prescriptions found</p>
            )}
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="text-left px-5 py-3">Patient ID</th>
                <th className="text-left px-3 py-3">Patient Name</th>
                <th className="text-left px-3 py-3">Gender</th>
                <th className="text-center px-3 py-3">Age</th>
                <th className="text-left px-3 py-3">Contact Number</th>
                <th className="text-left px-3 py-3">Blood Group</th>
                <th className="text-left px-3 py-3">Preferred Language</th>
                <th className="text-right px-5 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPatients.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-8 text-center text-xs text-slate-400">
                    No patients match your search.
                  </td>
                </tr>
              ) : (
                filteredPatients.map((p) => (
                  <tr key={p.id || p.name} className="hover:bg-slate-50">
                    <td className="px-5 py-3 font-mono text-xs text-[#1E40AF]">
                      {p.id}
                      {p.source === 'demo' && (
                        <span className="ml-2 text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">DEMO</span>
                      )}
                    </td>
                    <td className="px-3 py-3 font-semibold text-slate-900">{p.name}</td>
                    <td className="px-3 py-3 text-xs text-slate-600">{p.gender}</td>
                    <td className="px-3 py-3 text-center text-xs">{p.age}</td>
                    <td className="px-3 py-3 text-xs text-slate-600">{p.phone}</td>
                    <td className="px-3 py-3 text-xs">{p.bloodGroup}</td>
                    <td className="px-3 py-3 text-xs">{languageLabel(p)}</td>
                    <td className="px-5 py-3 text-right">
                      <button
                        onClick={() => selectPatient(p)}
                        className="text-[11px] font-bold px-2.5 py-1 rounded-lg border border-blue-200 bg-blue-50 text-[#1E40AF] hover:bg-blue-100"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          <p className="px-5 py-3 text-[11px] text-slate-400 border-t border-slate-100">
            Showing {filteredPatients.length} record(s) — 10 demo records (DEMO-PAT-001…010) plus the registered patient profile. Use search above to filter by name, ID, contact, blood group or language.
          </p>
        </div>
      )}
    </div>
  );
}