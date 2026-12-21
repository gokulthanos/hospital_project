import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ListOrdered,
  FolderHeart,
  CalendarCheck,
  FileText,
  FlaskConical,
  Receipt,
  BarChart3,
  Settings,
  Search,
  LogOut,
  Plus,
  Trash2,
  AlertTriangle,
  PauseCircle,
  PlayCircle,
  Printer,
  CheckCircle2,
  Phone,
  User,
  Menu,
  X,
  Stethoscope,
  Clock,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import { useClinic } from '../ClinicContext';
import { CLINIC_INFO, DIAGNOSTIC_TEST_OPTIONS } from '../seedData';

const SIDEBAR_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'queue', label: 'Queue Management', icon: ListOrdered },
  { id: 'records', label: 'Patient Records', icon: FolderHeart },
  { id: 'appointments', label: 'Appointments', icon: CalendarCheck },
  { id: 'prescriptions', label: 'Prescriptions', icon: FileText },
  { id: 'labs', label: 'Labs & Diagnostics', icon: FlaskConical },
  { id: 'billing', label: 'Billing & Invoices', icon: Receipt },
  { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function DoctorInterface() {
  const navigate = useNavigate();
  const {
    authUser,
    logout,
    doctors,
    queue,
    inventory,
    prescriptions,
    labOrders,
    appointments,
    getDoctorQueueWithEta,
    addToken,
    toggleArrived,
    pushBackToken,
    flagEmergency,
    toggleDoctorPause,
    completeAndNext,
    showToast,
  } = useClinic();

  const doctorId = authUser?.doctorId || 'doc-1';
  const currentDoctor = doctors.find((d) => d.id === doctorId) || doctors[0];

  const [activeNav, setActiveNav] = useState('queue');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [queueFilter, setQueueFilter] = useState('All'); // All | Arrived | Waiting
  const [queueSearch, setQueueSearch] = useState('');
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);
  const [emgForm, setEmgForm] = useState({ name: '', age: '', gender: 'Male', phone: '', reason: '' });

  // Live ordered queue with self-correcting ETA
  const docQueue = getDoctorQueueWithEta(doctorId);
  const filteredDocQueue = docQueue.filter((p) => {
    const matchesFilter =
      queueFilter === 'All'
        ? true
        : queueFilter === 'Arrived'
        ? p.is_near
        : !p.is_near;
    const matchesSearch =
      p.name.toLowerCase().includes(queueSearch.toLowerCase()) ||
      p.token.toLowerCase().includes(queueSearch.toLowerCase()) ||
      p.phone.includes(queueSearch);
    return matchesFilter && matchesSearch;
  });

  const [selectedPatientId, setSelectedPatientId] = useState(docQueue[0]?.id || null);
  const selectedPatient =
    docQueue.find((p) => p.id === selectedPatientId) || docQueue[0] || null;

  // Consultation sheet state
  const [diagnosis, setDiagnosis] = useState('');
  const [medicines, setMedicines] = useState([]);
  const [tests, setTests] = useState([]);
  const [nextVisitDate, setNextVisitDate] = useState('');
  const [clinicalNotes, setClinicalNotes] = useState('');

  useEffect(() => {
    if (selectedPatient) {
      setDiagnosis(selectedPatient.diagnosis || '');
      setMedicines(
        selectedPatient.medicines?.length
          ? selectedPatient.medicines.map((m) => ({ ...m }))
          : [{ id: `m-${Date.now()}`, name: 'Paracetamol 650mg (Dolo 650)', dose: '1-0-1', duration: '3 days', notes: 'After food', qty: 6 }]
      );
      setTests(selectedPatient.tests || []);
      setNextVisitDate(selectedPatient.nextVisitDate || '2026-12-28');
      setClinicalNotes(selectedPatient.notes || '');
    }
  }, [selectedPatient?.id]);

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  const toggleTest = (name) => {
    setTests((prev) =>
      prev.includes(name) ? prev.filter((t) => t !== name) : [...prev, name]
    );
  };

  const addMedicineRow = () => {
    setMedicines((prev) => [
      ...prev,
      { id: `m-${Date.now()}`, name: '', dose: '1-0-1', duration: '5 days', notes: 'After food', qty: 10 },
    ]);
  };

  const updateMedicine = (id, field, value) => {
    setMedicines((prev) =>
      prev.map((m) => (m.id === id ? { ...m, [field]: value } : m))
    );
  };

  const deleteMedicine = (id) => {
    setMedicines((prev) => prev.filter((m) => m.id !== id));
  };

  const handleCompleteAndNext = () => {
    if (!selectedPatient) return;
    const next = completeAndNext(selectedPatient, {
      diagnosis: diagnosis.trim() || 'Viral / General OP Consultation',
      medicines,
      tests,
      nextVisitDate,
      notes: clinicalNotes,
    });
    setSelectedPatientId(next ? next.id : null);
  };

  const handleAddEmergency = (e) => {
    e.preventDefault();
    if (!emgForm.name.trim()) return;
    const added = addToken({
      name: emgForm.name,
      age: emgForm.age || 45,
      gender: emgForm.gender,
      phone: emgForm.phone || '+91 98422 00000',
      doctorId,
      reason: emgForm.reason || 'Priority Emergency Assessment',
      isWalkIn: true,
      isEmergency: true,
    });
    setSelectedPatientId(added.id);
    setShowEmergencyModal(false);
    setEmgForm({ name: '', age: '', gender: 'Male', phone: '', reason: '' });
  };

  const docHistory = queue.filter((p) => p.doctorId === doctorId && (p.status === 'completed' || p.status === 'no-show'));
  const docLabs = labOrders.filter((l) => l.orderedBy === currentDoctor.name);
  const docAppointments = appointments.filter((a) => a.doctorName === currentDoctor.name);
  const docRx = prescriptions.filter((r) => r.doctorName === currentDoctor.name);

  const renderSidebar = (isMobile = false) => (
    <aside
      className={`${
        isMobile ? 'w-64' : 'w-60 hidden lg:flex'
      } flex-col bg-[#1E3A5F] text-slate-100 shrink-0 no-print`}
    >
      <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#0F766E] text-white flex items-center justify-center shadow">
            <Stethoscope className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-extrabold tracking-tight text-white">ORDINENS TECH</div>
            <div className="text-[10px] text-teal-300 font-semibold">Doctor Interface</div>
          </div>
        </div>
        {isMobile && (
          <button onClick={() => setMobileMenuOpen(false)} className="text-slate-300">
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
        {SIDEBAR_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeNav === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                setActiveNav(item.id);
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                active
                  ? 'bg-[#0F766E] text-white shadow-sm'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
              {item.id === 'queue' && (
                <span className="ml-auto bg-white/20 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                  {docQueue.length}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/10">
        <div className="bg-white/10 rounded-xl p-3 text-xs space-y-1">
          <div className="font-bold text-white">{currentDoctor.cabin}</div>
          <div className="text-slate-300">{currentDoctor.qualification}</div>
          <div className="flex justify-between pt-1 text-[11px] text-teal-200">
            <span>Rolling Avg Consult:</span>
            <span className="font-bold text-white">{currentDoctor.avgConsultMins} min</span>
          </div>
          <div className="flex justify-between text-[11px] text-teal-200">
            <span>Seen Today:</span>
            <span className="font-bold text-white">{currentDoctor.seenToday}</span>
          </div>
        </div>
      </div>
    </aside>
  );

  return (
    <div className="min-h-screen flex bg-slate-100">
      {/* Shared datalist for Pharmacy inventory autocomplete */}
      <datalist id="pharmacy-med-list">
        {inventory.map((inv) => (
          <option key={inv.id} value={inv.name}>
            {`Stock: ${inv.stock} · ₹${inv.unitPrice}`}
          </option>
        ))}
      </datalist>

      {renderSidebar(false)}

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-900/50" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative z-10 flex h-full">{renderSidebar(true)}</div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="no-print bg-white border-b border-slate-200 px-4 sm:px-6 py-3 flex items-center justify-between gap-3 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-extrabold tracking-widest text-[#1E3A5F] bg-blue-50 px-2 py-0.5 rounded uppercase">
                  Doctor Interface
                </span>
                <span
                  className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full flex items-center gap-1 ${
                    currentDoctor.status === 'Paused'
                      ? 'bg-amber-100 text-amber-800'
                      : currentDoctor.status === 'Delayed'
                      ? 'bg-orange-100 text-orange-800'
                      : 'bg-emerald-100 text-emerald-700'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      currentDoctor.status === 'Paused' ? 'bg-amber-500' : 'bg-emerald-500 animate-pulse'
                    }`}
                  />
                  {currentDoctor.status === 'Paused' ? 'PAUSED' : currentDoctor.status === 'Delayed' ? 'DELAYED' : 'ON TIME'}
                </span>
              </div>
              <div className="flex items-center gap-2 mt-0.5 text-sm font-bold text-slate-900 truncate">
                <span>{currentDoctor.name}</span>
                <span className="text-slate-300 hidden sm:inline">·</span>
                <span className="text-xs font-medium text-slate-500 hidden sm:inline">
                  {currentDoctor.specialty}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden md:flex items-center gap-1.5 text-xs font-semibold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-full">
              <Clock className="w-3.5 h-3.5 text-[#0F766E]" />
              {currentDoctor.session}
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-100"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>

        {/* Queue Management (Primary Split View) */}
        {activeNav === 'queue' && (
          <div className="flex-1 grid grid-cols-1 xl:grid-cols-12 min-h-0">
            {/* Left Queue Column */}
            <div className="no-print xl:col-span-4 2xl:col-span-3 bg-white border-r border-slate-200 flex flex-col">
              <div className="p-4 border-b border-slate-100 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                    Ordered Queue ({docQueue.length})
                  </h2>
                  <button
                    onClick={() => setShowEmergencyModal(true)}
                    className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white shadow-sm"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Emergency
                  </button>
                </div>

                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={queueSearch}
                    onChange={(e) => setQueueSearch(e.target.value)}
                    placeholder="Search token, name, phone..."
                    className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
                  />
                </div>

                <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
                  {['All', 'Arrived', 'Waiting'].map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setQueueFilter(tab)}
                      className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                        queueFilter === tab
                          ? 'bg-white text-[#1E3A5F] shadow-sm'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex-1 overflow-y-auto divide-y divide-slate-100 max-h-[420px] xl:max-h-[calc(100vh-210px)]">
                {filteredDocQueue.length === 0 ? (
                  <div className="p-8 text-center text-xs text-slate-400">
                    No patients in this filter.
                  </div>
                ) : (
                  filteredDocQueue.map((p) => {
                    const selected = selectedPatient?.id === p.id;
                    return (
                      <div
                        key={p.id}
                        onClick={() => setSelectedPatientId(p.id)}
                        className={`cursor-pointer p-3.5 transition-all border-l-4 ${
                          selected
                            ? 'bg-teal-50/70 border-[#0F766E]'
                            : p.isEmergency
                            ? 'bg-rose-50/50 border-rose-500 hover:bg-rose-50'
                            : 'bg-white border-transparent hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-mono font-extrabold text-sm text-[#1E3A5F]">
                              {p.token}
                            </span>
                            {p.badge === 'NOW' && (
                              <span className="text-[10px] font-extrabold bg-[#1E3A5F] text-white px-2 py-0.5 rounded-full">
                                NOW
                              </span>
                            )}
                            {p.badge === 'NEXT' && (
                              <span className="text-[10px] font-extrabold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
                                NEXT
                              </span>
                            )}
                            {p.isEmergency && (
                              <span className="text-[10px] font-extrabold bg-rose-600 text-white px-2 py-0.5 rounded-full">
                                EMG
                              </span>
                            )}
                          </div>
                          {p.is_near ? (
                            <span className="text-[10px] font-bold bg-teal-100 text-[#0F766E] px-2 py-0.5 rounded-full">
                              ARRIVED
                            </span>
                          ) : (
                            <span className="text-[10px] font-semibold bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">
                              {p.etaRange}
                            </span>
                          )}
                        </div>

                        <div className="mt-1 font-bold text-sm text-slate-900">
                          {p.name}{' '}
                          <span className="text-xs font-normal text-slate-500">
                            · {p.age}/{p.gender[0]}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 truncate mt-0.5">{p.reason}</p>

                        {/* Quick Arrived / Push-Back Controls */}
                        <div
                          className="mt-2.5 flex items-center gap-1.5 flex-wrap"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            onClick={() => toggleArrived(p.id)}
                            className={`text-[10px] font-bold px-2 py-1 rounded-md border ${
                              p.is_near
                                ? 'bg-teal-600 text-white border-teal-600'
                                : 'bg-white text-slate-600 border-slate-200 hover:border-teal-400'
                            }`}
                          >
                            {p.is_near ? 'Arrived ✓' : 'Mark Arrived'}
                          </button>
                          <button
                            onClick={() => pushBackToken(p.id)}
                            className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded-md border border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100"
                            title="3rd missed call auto-marks No-Show"
                          >
                            <RotateCcw className="w-2.5 h-2.5" />
                            Push Back ({p.push_back_count || 0}/2)
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Main Consultation Sheet */}
            <div className="xl:col-span-8 2xl:col-span-9 flex flex-col bg-slate-50">
              {selectedPatient ? (
                <>
                  <div className="flex-1 p-4 sm:p-6 space-y-5 pb-28 overflow-y-auto">
                    {/* Blue Patient Header Bar */}
                    <div className="bg-gradient-to-r from-[#1E3A5F] to-[#1E40AF] text-white rounded-2xl p-5 shadow-md flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-white/15 border border-white/25 flex flex-col items-center justify-center shrink-0">
                          <span className="text-[9px] uppercase tracking-widest text-blue-100">Token</span>
                          <span className="font-mono font-extrabold text-lg leading-none mt-0.5">
                            {selectedPatient.token}
                          </span>
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h2 className="text-xl font-extrabold">{selectedPatient.name}</h2>
                            {selectedPatient.isEmergency && (
                              <span className="text-[10px] font-bold bg-rose-500 px-2 py-0.5 rounded-full">
                                EMERGENCY
                              </span>
                            )}
                            <span className="text-[10px] font-semibold bg-white/15 px-2 py-0.5 rounded-full">
                              {selectedPatient.language}
                            </span>
                          </div>
                          <div className="flex items-center gap-4 text-xs text-blue-100 mt-1.5 flex-wrap">
                            <span className="flex items-center gap-1">
                              <User className="w-3.5 h-3.5" />
                              {selectedPatient.age} yrs · {selectedPatient.gender}
                            </span>
                            <span className="flex items-center gap-1">
                              <Phone className="w-3.5 h-3.5" />
                              {selectedPatient.phone}
                            </span>
                            <span>ETA: {selectedPatient.etaRange}</span>
                          </div>
                        </div>
                      </div>
                      <span className="self-start sm:self-center text-xs font-bold bg-teal-400/20 border border-teal-300/40 text-teal-100 px-3 py-1 rounded-full">
                        {selectedPatient.is_near ? 'Arrived at Clinic' : 'Waiting / En Route'}
                      </span>
                    </div>

                    {/* History & Presenting Complaint */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          Presenting Complaint
                        </div>
                        <p className="text-sm font-semibold text-slate-900 mt-1">
                          {selectedPatient.reason}
                        </p>
                      </div>
                      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          Medical History
                        </div>
                        <p className="text-sm text-slate-700 mt-1">{selectedPatient.history}</p>
                      </div>
                    </div>

                    {/* Editable Diagnosis */}
                    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                      <label className="text-xs font-bold uppercase tracking-wider text-[#1E3A5F] block mb-2">
                        Diagnosis
                      </label>
                      <input
                        type="text"
                        value={diagnosis}
                        onChange={(e) => setDiagnosis(e.target.value)}
                        placeholder="e.g. Acute URTI, Viral Fever, Essential Hypertension..."
                        className="w-full px-4 py-2.5 text-sm font-medium border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
                      />
                    </div>

                    {/* Medicines Builder with Pharmacy Inventory Autocomplete */}
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                      <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-bold text-slate-900">
                            Medicines Builder
                          </h3>
                          <p className="text-[11px] text-slate-500">
                            Autocomplete linked live to {inventory.length} Pharmacy inventory items
                          </p>
                        </div>
                        <button
                          onClick={addMedicineRow}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#0F766E] bg-teal-50 hover:bg-teal-100 border border-teal-200 px-3 py-1.5 rounded-lg"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          Add Row
                        </button>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs">
                          <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
                            <tr>
                              <th className="text-left px-4 py-2.5">Name (Pharmacy Autocomplete)</th>
                              <th className="text-left px-2 py-2.5 w-24">Dose</th>
                              <th className="text-left px-2 py-2.5 w-24">Duration</th>
                              <th className="text-left px-2 py-2.5 w-16">Qty</th>
                              <th className="text-left px-2 py-2.5">Notes</th>
                              <th className="px-3 py-2.5 w-10"></th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {medicines.map((med) => (
                              <tr key={med.id}>
                                <td className="px-4 py-2">
                                  <input
                                    type="text"
                                    list="pharmacy-med-list"
                                    value={med.name}
                                    onChange={(e) => updateMedicine(med.id, 'name', e.target.value)}
                                    placeholder="Start typing medicine..."
                                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
                                  />
                                </td>
                                <td className="px-2 py-2">
                                  <input
                                    type="text"
                                    value={med.dose}
                                    onChange={(e) => updateMedicine(med.id, 'dose', e.target.value)}
                                    className="w-full px-2 py-1.5 border border-slate-200 rounded-lg"
                                  />
                                </td>
                                <td className="px-2 py-2">
                                  <input
                                    type="text"
                                    value={med.duration}
                                    onChange={(e) => updateMedicine(med.id, 'duration', e.target.value)}
                                    className="w-full px-2 py-1.5 border border-slate-200 rounded-lg"
                                  />
                                </td>
                                <td className="px-2 py-2">
                                  <input
                                    type="number"
                                    min="1"
                                    value={med.qty}
                                    onChange={(e) => updateMedicine(med.id, 'qty', e.target.value)}
                                    className="w-full px-2 py-1.5 border border-slate-200 rounded-lg"
                                  />
                                </td>
                                <td className="px-2 py-2">
                                  <input
                                    type="text"
                                    value={med.notes}
                                    onChange={(e) => updateMedicine(med.id, 'notes', e.target.value)}
                                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg"
                                  />
                                </td>
                                <td className="px-3 py-2 text-center">
                                  <button
                                    onClick={() => deleteMedicine(med.id)}
                                    className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                                    title="Delete row"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Diagnostic Tests + Clinical Notes + Next Visit */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                      <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                          Diagnostic Tests Ordered
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
                          {DIAGNOSTIC_TEST_OPTIONS.map((opt) => {
                            const checked = tests.includes(opt.name);
                            return (
                              <label
                                key={opt.name}
                                className={`flex items-center justify-between gap-2 p-2.5 rounded-xl border cursor-pointer transition-all ${
                                  checked
                                    ? 'border-[#0F766E] bg-teal-50 text-[#0F766E]'
                                    : 'border-slate-200 hover:border-slate-300 text-slate-700'
                                }`}
                              >
                                <div className="flex items-center gap-2.5">
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() => toggleTest(opt.name)}
                                    className="rounded text-[#0F766E]"
                                  />
                                  <span className="text-xs font-semibold">{opt.name}</span>
                                </div>
                                <span className="text-[11px] opacity-75">₹{opt.amount}</span>
                              </label>
                            );
                          })}
                        </div>
                      </div>

                      <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
                        <div>
                          <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1.5">
                            Next Visit Date (Follow-Up Reminder)
                          </label>
                          <input
                            type="date"
                            value={nextVisitDate}
                            onChange={(e) => setNextVisitDate(e.target.value)}
                            className="px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
                          />
                        </div>
                        <div>
                          <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1.5">
                            Clinical Notes
                          </label>
                          <textarea
                            rows={4}
                            value={clinicalNotes}
                            onChange={(e) => setClinicalNotes(e.target.value)}
                            placeholder="Rest, hydration, dietary advice, warning signs..."
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Sticky Bottom Action Bar */}
                  <div className="no-print sticky bottom-0 bg-white border-t border-slate-200 px-4 sm:px-6 py-3.5 shadow-[0_-4px_20px_rgba(0,0,0,0.06)] flex flex-wrap items-center justify-between gap-2.5 z-20">
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        onClick={() => toggleDoctorPause(doctorId)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border border-slate-300 text-slate-700 hover:bg-slate-100"
                      >
                        {currentDoctor.status === 'Paused' ? (
                          <PlayCircle className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <PauseCircle className="w-4 h-4 text-amber-600" />
                        )}
                        {currentDoctor.status === 'Paused' ? 'Resume Session' : 'Pause Session'}
                      </button>

                      <button
                        onClick={() => flagEmergency(selectedPatient.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                      >
                        <AlertTriangle className="w-4 h-4" />
                        Flag Emergency
                      </button>

                      <button
                        onClick={() => {
                          showToast(`Printing consultation sheet for ${selectedPatient.token}`);
                          window.print();
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border border-slate-300 text-slate-700 hover:bg-slate-100"
                      >
                        <Printer className="w-4 h-4" />
                        Save &amp; Print
                      </button>
                    </div>

                    <button
                      onClick={handleCompleteAndNext}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-extrabold bg-[#0F766E] hover:bg-[#115E59] text-white shadow-md shadow-teal-900/20"
                    >
                      <span>COMPLETE &amp; NEXT TOKEN</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center p-10 text-center">
                  <CheckCircle2 className="w-12 h-12 text-[#0F766E] mb-3" />
                  <h3 className="text-lg font-bold text-slate-900">Queue Clear</h3>
                  <p className="text-sm text-slate-500 max-w-sm mt-1">
                    New walk-in tokens or emergency entries will appear here live.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Other Working Sidebar Views */}
        {activeNav !== 'queue' && (
          <main className="p-4 sm:p-6 space-y-5 flex-1">
            {activeNav === 'dashboard' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                  <div className="text-xs font-bold text-slate-500 uppercase">Patients Seen Today</div>
                  <div className="text-3xl font-extrabold text-[#1E3A5F] mt-2">{currentDoctor.seenToday}</div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                  <div className="text-xs font-bold text-slate-500 uppercase">Waiting in Queue</div>
                  <div className="text-3xl font-extrabold text-[#0F766E] mt-2">{docQueue.length}</div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                  <div className="text-xs font-bold text-slate-500 uppercase">Rolling Avg Consult</div>
                  <div className="text-3xl font-extrabold text-slate-900 mt-2">{currentDoctor.avgConsultMins} min</div>
                </div>
                <div className="md:col-span-3">
                  <button
                    onClick={() => setActiveNav('queue')}
                    className="px-4 py-2.5 rounded-xl bg-[#0F766E] text-white text-xs font-bold"
                  >
                    Open Live Queue &amp; Consultation Sheet →
                  </button>
                </div>
              </div>
            )}

            {activeNav === 'records' && (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100 font-bold text-slate-900">
                  Completed &amp; Skipped Patient Records ({docHistory.length})
                </div>
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 text-[11px] uppercase text-slate-500">
                    <tr>
                      <th className="text-left px-5 py-3">Token</th>
                      <th className="text-left px-3 py-3">Patient</th>
                      <th className="text-left px-3 py-3">Diagnosis</th>
                      <th className="text-left px-3 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {docHistory.map((h) => (
                      <tr key={h.id}>
                        <td className="px-5 py-3 font-mono font-bold text-[#1E3A5F]">{h.token}</td>
                        <td className="px-3 py-3 font-semibold">{h.name}</td>
                        <td className="px-3 py-3 text-xs text-slate-600">{h.diagnosis || h.notes}</td>
                        <td className="px-3 py-3 text-xs font-bold uppercase">{h.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeNav === 'appointments' && (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100 font-bold text-slate-900">
                  Upcoming Appointments — {currentDoctor.name}
                </div>
                <div className="divide-y divide-slate-100">
                  {docAppointments.map((a) => (
                    <div key={a.id} className="px-5 py-3.5 flex items-center justify-between text-sm">
                      <div>
                        <span className="font-mono font-bold text-[#0F766E] mr-3">{a.time}</span>
                        <span className="font-semibold text-slate-900">{a.patientName}</span>
                        <span className="text-xs text-slate-500 ml-2">({a.type})</span>
                      </div>
                      <span className="text-xs font-bold bg-teal-50 text-[#0F766E] px-2.5 py-0.5 rounded-full">
                        {a.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeNav === 'prescriptions' && (
              <div className="space-y-3">
                {docRx.map((rx) => (
                  <div key={rx.id} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">{rx.token} — {rx.patientName}</span>
                      <span className="text-[11px] font-bold bg-teal-50 text-[#0F766E] px-2.5 py-0.5 rounded-full">
                        {rx.status}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 mt-1">{rx.diagnosis}</div>
                    <div className="text-xs text-slate-700 mt-2">
                      {rx.items.map((it) => `${it.name} (${it.dose})`).join(' · ')}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeNav === 'labs' && (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100 font-bold text-slate-900">
                  Ordered Labs &amp; Diagnostics
                </div>
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 text-[11px] uppercase text-slate-500">
                    <tr>
                      <th className="text-left px-5 py-3">Token</th>
                      <th className="text-left px-3 py-3">Patient</th>
                      <th className="text-left px-3 py-3">Test</th>
                      <th className="text-center px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {docLabs.map((l) => (
                      <tr key={l.id}>
                        <td className="px-5 py-3 font-mono font-bold">{l.token}</td>
                        <td className="px-3 py-3">{l.patientName}</td>
                        <td className="px-3 py-3">{l.testName}</td>
                        <td className="px-4 py-3 text-center">
                          <span
                            className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                              l.status === 'Ready' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {l.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeNav === 'billing' && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                <h2 className="text-lg font-bold text-slate-900">Consultation Billing Summary</h2>
                <p className="text-sm text-slate-600 mt-2">
                  Fee per consult: <strong>₹{currentDoctor.fee}</strong> · Consults today:{' '}
                  <strong>{currentDoctor.seenToday}</strong> · Est. OP fees:{' '}
                  <strong>₹{currentDoctor.seenToday * currentDoctor.fee}</strong>
                </p>
              </div>
            )}

            {activeNav === 'reports' && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-2">
                <h2 className="text-lg font-bold text-slate-900">Doctor Session Analytics</h2>
                <p className="text-sm text-slate-600">
                  Rolling consult history (mins):{' '}
                  <span className="font-mono font-bold">
                    {currentDoctor.consultDurations.join(', ')}
                  </span>
                </p>
                <p className="text-sm text-slate-600">
                  Current Self-Correcting ETA Baseline: <strong>{currentDoctor.avgConsultMins} min/patient</strong>
                </p>
              </div>
            )}

            {activeNav === 'settings' && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-2 text-sm text-slate-700">
                <h2 className="text-lg font-bold text-slate-900 mb-2">Doctor Profile &amp; Cabin</h2>
                <div><strong>Name:</strong> {currentDoctor.name} ({currentDoctor.qualification})</div>
                <div><strong>Specialty:</strong> {currentDoctor.specialty}</div>
                <div><strong>Cabin:</strong> {currentDoctor.cabin}</div>
                <div><strong>Clinic:</strong> {CLINIC_INFO.name}, {CLINIC_INFO.branch}</div>
              </div>
            )}
          </main>
        )}
      </div>

      {/* Add Emergency Modal */}
      {showEmergencyModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="bg-rose-600 text-white px-5 py-4 flex items-center justify-between font-bold">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                Add Priority Emergency Case
              </div>
              <button onClick={() => setShowEmergencyModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddEmergency} className="p-5 space-y-3.5">
              <input
                required
                placeholder="Patient Name *"
                value={emgForm.name}
                onChange={(e) => setEmgForm({ ...emgForm, name: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  placeholder="Age"
                  value={emgForm.age}
                  onChange={(e) => setEmgForm({ ...emgForm, age: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                />
                <select
                  value={emgForm.gender}
                  onChange={(e) => setEmgForm({ ...emgForm, gender: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white"
                >
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                </select>
              </div>
              <input
                placeholder="Mobile Number"
                value={emgForm.phone}
                onChange={(e) => setEmgForm({ ...emgForm, phone: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
              />
              <input
                placeholder="Reason / Triage Note"
                value={emgForm.reason}
                onChange={(e) => setEmgForm({ ...emgForm, reason: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowEmergencyModal(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl border border-slate-200 text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold rounded-xl bg-rose-600 hover:bg-rose-700 text-white"
                >
                  Promote to NEXT Slot
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
