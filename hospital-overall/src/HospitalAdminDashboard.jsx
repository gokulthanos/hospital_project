import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Radio,
  Users,
  CalendarClock,
  CalendarCheck,
  Receipt,
  Package,
  FlaskConical,
  BarChart3,
  UserCog,
  Settings,
  Search,
  Bell,
  LogOut,
  Menu,
  X,
  Printer,
  UserPlus,
  Clock,
  Activity,
  UserX,
  TrendingDown,
  PauseCircle,
  PlayCircle,
  Tv2,
  FileSpreadsheet,
  RotateCcw,
  AlertTriangle,
  CheckCircle2,
  Volume2,
  Plus,
  Eye,
  Pencil,
  Square,
  Clipboard,
  DollarSign,
} from 'lucide-react';
import { useClinic } from './ClinicContext';
import { clinicApi } from './clinicApi';
import { CLINIC_INFO, WAIT_TIME_TREND } from './seedData';
import AdminStaffManager from './AdminStaffManager';
import AdminPatientDrawer from './AdminPatientDrawer';
import AdminDoctorManager from './AdminDoctorManager';
import AdminBillingStats from './AdminBillingStats';
import PatientDetails from './PatientDetails';
import LabPaymentPopup from './LabPaymentPopup';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'live-queue', label: 'Live Queue', icon: Radio },
  { id: 'patients', label: 'Patient Registry', icon: Users },
  { id: 'schedules', label: 'Doctor Schedules', icon: CalendarClock },
  { id: 'appointments', label: 'Appointments', icon: CalendarCheck },
  { id: 'billing', label: 'Billing & Accounts', icon: Receipt },
  { id: 'pharmacy', label: 'Pharmacy & Inventory', icon: Package },
  { id: 'labs', label: 'Lab Status', icon: FlaskConical },
  { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
  { id: 'staff', label: 'Staff Directory', icon: UserCog },
  { id: 'patient-details', label: 'Patient Details', icon: UserX },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const STATUS_PILLS = {
  'On Time': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Delayed: 'bg-amber-50 text-amber-700 border-amber-200',
  Paused: 'bg-slate-100 text-slate-600 border-slate-200',
};

export default function HospitalAdminDashboard() {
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
    staff,
    alerts,
    kpis,
    patientProfile,
    updatePatientProfile,
    getDoctorQueueWithEta,
    addToken,
    toggleArrived,
    pushBackToken,
    flagEmergency,
    toggleDoctorPause,
    setDoctorStatus,
    toggleLabStatus,
    collectLabPayment,
    showLabPaymentPopup,
    collectPrescriptionPayment,
    updateInventoryItem,
    addAppointment,
    resetDemoData,
    showToast,
  } = useClinic();

  const [activeNav, setActiveNav] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAlerts, setShowAlerts] = useState(false);
  const [showPatientUpdate, setShowPatientUpdate] = useState(false);
  const [printTicketModal, setPrintTicketModal] = useState(null);
  const [patientDrawer, setPatientDrawer] = useState({ patient: null, mode: 'view' });
  const [navSection, setNavSection] = useState('lab'); // 'lab' or 'pharmacy' for billing

  // Walk-In form
  const [walkIn, setWalkIn] = useState({
    name: '',
    age: '',
    gender: 'Male',
    phone: '',
    language: 'தமிழ்',
    doctorId: 'doc-1',
    reason: '',
    printTicket: true,
  });

  const [patientUpdate, setPatientUpdate] = useState({
    name: patientProfile?.name || '',
    age: patientProfile?.age || '',
    gender: patientProfile?.gender || 'Male',
    phone: patientProfile?.phone || '',
    bloodGroup: patientProfile?.bloodGroup || '',
    area: patientProfile?.area || '',
    language: patientProfile?.language || 'en',
  });

  // Appointment form
  const [aptForm, setAptForm] = useState({
    time: '12:00 PM',
    patientName: '',
    phone: '',
    doctorName: 'Dr. Rajesh Kumar',
    type: 'New Consult',
  });

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  const handleWalkInSubmit = (e) => {
    e.preventDefault();
    if (!walkIn.name.trim() || !walkIn.phone.trim()) {
      showToast('Enter patient name and mobile number', 'warning');
      return;
    }
    const created = addToken({
      name: walkIn.name,
      age: walkIn.age || 35,
      gender: walkIn.gender,
      phone: walkIn.phone,
      language: walkIn.language,
      doctorId: walkIn.doctorId,
      reason: walkIn.reason || 'Walk-in OP Consultation',
      isWalkIn: true,
    });
    if (walkIn.printTicket) {
      setPrintTicketModal(created);
    }
    setWalkIn({
      name: '',
      age: '',
      gender: 'Male',
      phone: '',
      language: 'தமிழ்',
      doctorId: 'doc-1',
      reason: '',
      printTicket: true,
    });
  };

  const handleExportCsv = () => {
    const rows = queue.map((q) => ({
      Token: q.token,
      PatientName: q.name,
      Age: q.age,
      Gender: q.gender,
      Phone: q.phone,
      Doctor: q.doctorName,
      Status: q.status,
      Arrived: q.is_near ? 'Yes' : 'No',
      PushBacks: q.push_back_count || 0,
      CheckInTime: q.checkInTime,
      Diagnosis: q.diagnosis || '',
    }));
    clinicApi.exportCsv(`cauvery-clinic-op-report-${new Date().toISOString().slice(0, 10)}.csv`, rows);
    showToast('Daily OP / Queue summary exported as CSV');
  };

  const handleBookAppointment = (e) => {
    e.preventDefault();
    if (!aptForm.patientName.trim()) return;
    addAppointment(aptForm);
    setAptForm({ ...aptForm, patientName: '', phone: '' });
  };

  const pendingLabsCount = labOrders.filter((l) => l.status === 'Pending').length;

  // Update patient profile
  const updatePatientProfileHandler = (e) => {
    e.preventDefault();
    const { name, age, gender, phone, bloodGroup, area, language } = patientUpdate;
    updatePatientProfile({ name: name.trim() || 'Guest Patient', age: Number(age) || 30, gender: gender || 'Male', phone: phone.trim() || '+91 98422 00000', bloodGroup: bloodGroup || 'O+', area: area || 'Saravanampatti', language: language === 'ta' ? 'ta' : 'en' });
    showToast('Patient profile updated successfully');
    setPatientUpdate({
      name: '',
      age: '',
      gender: 'Male',
      phone: '',
      bloodGroup: '',
      area: '',
      language: 'en',
    });
  };
  const maxWait = Math.max(...WAIT_TIME_TREND.map((p) => p.wait), 24);
  const qLower = searchQuery.toLowerCase();

  const filteredQueue = queue.filter(
    (p) =>
      p.name.toLowerCase().includes(qLower) ||
      p.token.toLowerCase().includes(qLower) ||
      p.phone.includes(searchQuery) ||
      p.doctorName.toLowerCase().includes(qLower)
  );

  const collectedRevenue = prescriptions
    .filter((r) => r.status === 'COLLECTED')
    .reduce(
      (sum, rx) =>
        sum +
        rx.items.reduce((s, it) => s + it.qty * it.unitPrice, 0) * 1.12 +
        (rx.labAdvance || 0),
      0
    );

  // Collection summaries for Billing & Accounts
  const collectionSummaries = useMemo(() => {
    let upiTotal = 0;
    let cashTotal = 0;
    let cardTotal = 0;

    // Calculate from prescriptions
    prescriptions
      .filter((r) => r.paymentStatus === 'Paid')
      .forEach((r) => {
        if (r.paymentMethod === 'UPI') upiTotal += r.total;
        else if (r.paymentMethod === 'Cash') cashTotal += r.total;
        else if (r.paymentMethod === 'Card') cardTotal += r.total;
      });

    // Calculate from lab orders
    labOrders
      .filter((l) => l.paymentStatus === 'Paid')
      .forEach((l) => {
        if (l.paymentMethod === 'UPI') upiTotal += l.amount;
        else if (l.paymentMethod === 'Cash') cashTotal += l.amount;
        else if (l.paymentMethod === 'Card') cardTotal += l.amount;
      });

    const total = upiTotal + cashTotal + cardTotal;

    return { upiTotal, cashTotal, cardTotal, total };
  }, [prescriptions, labOrders]);

  const upiCollection = collectionSummaries.upiTotal;
  const cashCollection = collectionSummaries.cashTotal;
  const cardCollection = collectionSummaries.cardTotal;
  const totalCollection = collectionSummaries.total;

  const totalAlertsCount = kpis.lowStockCount + kpis.delayedDoctors;

  const renderSidebar = (isMobile = false) => (
    <aside
      className={`${
        isMobile ? 'w-64' : 'w-60 hidden lg:flex'
      } flex-col bg-white border-r border-slate-200 shrink-0 no-print`}
    >
      <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#1E40AF] text-white font-extrabold flex items-center justify-center shadow-sm">
            O
          </div>
          <div>
            <div className="text-xs font-extrabold tracking-tight text-slate-900">
              ORDINENS TECH
            </div>
            <div className="text-[10px] font-semibold text-[#1E40AF]">Hospital Admin</div>
          </div>
        </div>
        {isMobile && (
          <button onClick={() => setMobileMenuOpen(false)} className="text-slate-400">
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
        {NAV_ITEMS.map((item) => {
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
                  ? 'bg-[#1E40AF] text-white shadow-sm shadow-blue-900/20'
                  : 'text-slate-600 hover:bg-blue-50 hover:text-[#1E40AF]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
              {item.id === 'labs' && pendingLabsCount > 0 && (
                <span
                  className={`ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                    active ? 'bg-white/20 text-white' : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {pendingLabsCount}
                </span>
              )}
              {item.id === 'pharmacy' && kpis.lowStockCount > 0 && (
                <span
                  className={`ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                    active ? 'bg-white/20 text-white' : 'bg-rose-100 text-rose-700'
                  }`}
                >
                  {kpis.lowStockCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-100">
        <button
          onClick={() => window.open('/hall-display', '_blank')}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white transition-colors"
        >
          <Tv2 className="w-4 h-4 text-teal-300" />
          Open Hall TV Display
        </button>
      </div>
    </aside>
  );

  return (
    <div className="min-h-screen flex bg-slate-50">
      {renderSidebar(false)}

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-900/40" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative z-10 flex h-full">{renderSidebar(true)}</div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="no-print bg-white border-b border-slate-200 px-4 sm:px-6 py-3 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 flex-1 max-w-md">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search patients, doctors, tokens..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1E40AF] focus:bg-white"
              />
            </div>
          </div>

          <div className="hidden md:flex items-center gap-2 text-xs font-semibold text-slate-700 bg-blue-50 border border-blue-100 px-3 py-1.5 rounded-full">
            <Clock className="w-3.5 h-3.5 text-[#1E40AF]" />
            <span>{CLINIC_INFO.dateLabel}</span>
            <span className="text-slate-300">|</span>
            <span className="text-[#1E40AF]">{CLINIC_INFO.session}</span>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Alerts Popover */}
            <div className="relative">
              <button
                onClick={() => setShowAlerts((s) => !s)}
                className="relative p-2 rounded-xl text-slate-600 hover:bg-slate-100"
                title="Alerts"
              >
                <Bell className="w-5 h-5" />
                {totalAlertsCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                    {totalAlertsCount}
                  </span>
                )}
              </button>
              {showAlerts && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-200 z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-extrabold text-slate-900">Live Clinic Alerts</span>
                    <button onClick={() => setShowAlerts(false)} className="text-slate-400">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
                    {alerts.map((al) => (
                      <div key={al.id} className="px-4 py-3 text-xs flex items-start gap-2.5">
                        <AlertTriangle
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            al.type === 'danger' ? 'text-rose-500' : 'text-amber-500'
                          }`}
                        />
                        <div>
                          <div className="font-medium text-slate-800">{al.message}</div>
                          <div className="text-[10px] text-slate-400 mt-0.5">{al.time}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-slate-200">
              <div className="w-8 h-8 rounded-full bg-[#1E40AF] text-white text-xs font-bold flex items-center justify-center">
                GM
              </div>
              <div className="leading-tight">
                <div className="text-xs font-bold text-slate-800">{authUser?.name || 'Admin'}</div>
                <div className="text-[11px] text-slate-500">Hospital Admin</div>
              </div>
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

        {/* Main Content */}
        <main className="p-4 sm:p-6 space-y-6 flex-1 overflow-y-auto no-print">
          {activeNav === 'dashboard' && (
            <>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                    Operations Overview — {CLINIC_INFO.name}
                  </h1>
                  <p className="text-sm text-slate-500">
                    {CLINIC_INFO.branch} · Self-correcting ETA &amp; live queue monitoring
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    onClick={() => navigate('/hall-display')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white"
                  >
                    <Tv2 className="w-4 h-4 text-teal-300" />
                    Hall Token Display
                  </button>
                  <button
                    onClick={handleExportCsv}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white border border-slate-200 hover:bg-slate-50 text-slate-700"
                  >
                    <FileSpreadsheet className="w-4 h-4 text-[#1E40AF]" />
                    Export OP CSV
                  </button>
                </div>
              </div>

              {/* Live KPI Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                      Total Patients Seen
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#1E40AF] flex items-center justify-center">
                      <Users className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-3xl font-extrabold text-slate-900 mt-3">{kpis.totalSeen}</div>
                  <div className="text-xs text-emerald-600 font-semibold mt-1.5">
                    {queue.filter((q) => q.status === 'waiting' || q.status === 'consulting').length} currently active
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                      Average Wait Time
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                      <Clock className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-3xl font-extrabold text-slate-900 mt-3">
                    {kpis.avgWaitMins} <span className="text-lg font-semibold text-slate-500">min</span>
                  </div>
                  <div className="text-xs text-emerald-600 font-semibold mt-1.5 flex items-center gap-1">
                    <TrendingDown className="w-3.5 h-3.5" />
                    Goal: &lt;20 min ({kpis.avgWaitMins < 20 ? 'On Target' : 'Needs Review'})
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                      Doctor Idle Time
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center">
                      <Activity className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-3xl font-extrabold text-slate-900 mt-3">
                    {kpis.doctorIdleMins} <span className="text-lg font-semibold text-slate-500">min</span>
                  </div>
                  <div className="text-xs text-emerald-600 font-semibold mt-1.5">
                    Goal: &lt;2 min per handoff
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                      No-Shows / Skipped
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                      <UserX className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-3xl font-extrabold text-slate-900 mt-3">{kpis.noShows}</div>
                  <div className="text-xs text-slate-500 font-medium mt-1.5">
                    Auto-marked after 2 push-backs
                  </div>
                </div>
              </div>

              {/* Middle Row */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                {/* Active Doctors Live Monitor */}
                <div className="xl:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                  <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                    <div>
                      <h2 className="text-base font-bold text-slate-900">
                        Active Doctors &amp; Sessions Live Monitor
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Synced live with Doctor Interface &amp; Hall Display
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      LIVE
                    </span>
                  </div>
                  <div className="overflow-x-auto flex-1">
                    <table className="w-full text-sm">
                      <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
                        <tr>
                          <th className="text-left font-semibold px-5 py-3">Doctor</th>
                          <th className="text-left font-semibold px-3 py-3">Specialty</th>
                          <th className="text-center font-semibold px-3 py-3">Active Token</th>
                          <th className="text-center font-semibold px-3 py-3">Waiting</th>
                          <th className="text-center font-semibold px-3 py-3">Avg Consult</th>
                          <th className="text-center font-semibold px-3 py-3">Status</th>
                          <th className="text-right font-semibold px-5 py-3">Session</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {doctors.map((doc) => {
                          const ordered = getDoctorQueueWithEta(doc.id);
                          const activeToken = ordered[0]?.token || 'IDLE';
                          const waitingCount = Math.max(0, ordered.length - (ordered[0]?.status === 'consulting' ? 1 : 0));
                          return (
                            <tr key={doc.id} className="hover:bg-blue-50/40">
                              <td className="px-5 py-3.5">
                                <div className="font-semibold text-slate-900">{doc.name}</div>
                                <div className="text-[11px] text-slate-500">{doc.cabin}</div>
                              </td>
                              <td className="px-3 py-3.5 text-xs text-slate-600">{doc.specialty}</td>
                              <td className="px-3 py-3.5 text-center">
                                <span className="font-mono font-bold text-xs bg-blue-50 text-[#1E40AF] border border-blue-200 px-2.5 py-1 rounded-lg">
                                  {activeToken}
                                </span>
                              </td>
                              <td className="px-3 py-3.5 text-center font-bold text-slate-800">
                                {waitingCount}
                              </td>
                              <td className="px-3 py-3.5 text-center text-xs font-semibold text-slate-700">
                                {doc.avgConsultMins} min
                              </td>
                              <td className="px-3 py-3.5 text-center">
                                <span
                                  className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                                    STATUS_PILLS[doc.status] || STATUS_PILLS['On Time']
                                  }`}
                                >
                                  {doc.status}
                                </span>
                              </td>
                              <td className="px-5 py-3.5 text-right">
                                <button
                                  onClick={() => toggleDoctorPause(doc.id)}
                                  className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-50"
                                >
                                  {doc.status === 'Paused' ? (
                                    <>
                                      <PlayCircle className="w-3.5 h-3.5 text-emerald-600" />
                                      Resume
                                    </>
                                  ) : (
                                    <>
                                      <PauseCircle className="w-3.5 h-3.5 text-amber-600" />
                                      Pause
                                    </>
                                  )}
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Register Walk-In Patient */}
                <div className="xl:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="px-5 py-4 border-b border-slate-100 bg-blue-50/60 flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-[#1E40AF] text-white flex items-center justify-center">
                      <UserPlus className="w-4 h-4" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-slate-900">
                        Register Walk-In Patient (No Phone App)
                      </h2>
                      <p className="text-xs text-slate-500">Sequential token + printable ticket</p>
                    </div>
                  </div>
                  <form onSubmit={handleWalkInSubmit} className="p-5 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="sm:col-span-2">
                        <label className="text-xs font-semibold text-slate-700 block mb-1">
                          Patient Name *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Balasubramanian R."
                          value={walkIn.name}
                          onChange={(e) => setWalkIn({ ...walkIn, name: e.target.value })}
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1E40AF]"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-slate-700 block mb-1">Age</label>
                        <input
                          type="number"
                          min="0"
                          max="120"
                          placeholder="45"
                          value={walkIn.age}
                          onChange={(e) => setWalkIn({ ...walkIn, age: e.target.value })}
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-slate-700 block mb-1">Gender</label>
                        <select
                          value={walkIn.gender}
                          onChange={(e) => setWalkIn({ ...walkIn, gender: e.target.value })}
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white"
                        >
                          <option>Male</option>
                          <option>Female</option>
                          <option>Other</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-slate-700 block mb-1">
                          Mobile Number *
                        </label>
                        <input
                          type="tel"
                          required
                          placeholder="+91 98422 XXXXX"
                          value={walkIn.phone}
                          onChange={(e) => setWalkIn({ ...walkIn, phone: e.target.value })}
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-slate-700 block mb-1">Language</label>
                        <select
                          value={walkIn.language}
                          onChange={(e) => setWalkIn({ ...walkIn, language: e.target.value })}
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white"
                        >
                          <option value="English">English</option>
                          <option value="தமிழ்">தமிழ் (Tamil)</option>
                        </select>
                      </div>
                      <div className="sm:col-span-2">
                        <label className="text-xs font-semibold text-slate-700 block mb-1">Doctor</label>
                        <select
                          value={walkIn.doctorId}
                          onChange={(e) => setWalkIn({ ...walkIn, doctorId: e.target.value })}
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white"
                        >
                          {doctors.map((d) => (
                            <option key={d.id} value={d.id}>
                              {d.name} ({d.specialty}) — Next: {d.tokenPrefix === '#' ? `#${d.nextSeq}` : `${d.tokenPrefix}-${String(d.nextSeq).padStart(2, '0')}`}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="sm:col-span-2">
                        <label className="text-xs font-semibold text-slate-700 block mb-1">
                          Reason for Visit
                        </label>
                        <input
                          type="text"
                          placeholder="Fever, cough, BP review..."
                          value={walkIn.reason}
                          onChange={(e) => setWalkIn({ ...walkIn, reason: e.target.value })}
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                        />
                      </div>
                    </div>

                    <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer pt-1">
                      <input
                        type="checkbox"
                        checked={walkIn.printTicket}
                        onChange={(e) => setWalkIn({ ...walkIn, printTicket: e.target.checked })}
                        className="rounded border-slate-300 text-[#1E40AF]"
                      />
                      <Printer className="w-3.5 h-3.5 text-slate-500" />
                      Print Paper Token Ticket (window.print preview)
                    </label>

                    <button
                      type="submit"
                      className="w-full bg-[#1E40AF] hover:bg-[#1E3A8A] text-white font-bold text-sm py-2.5 rounded-xl shadow-md shadow-blue-900/15"
                    >
                      + GENERATE TOKEN
                    </button>
                  </form>
                </div>
              </div>

              {/* Update Patient Profile Modal */}
              {showPatientUpdate && (
                <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
                  <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-6">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                      <h2 className="text-lg font-bold text-slate-900">Update Patient Profile</h2>
                      <button
                        onClick={() => setShowPatientUpdate(false)}
                        className="text-slate-500 hover:text-slate-700"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <form onSubmit={updatePatientProfileHandler} className="space-y-4">
                      <div>
                        <label className="text-xs font-semibold text-slate-700 block mb-1">Patient Name *</label>
                        <input
                          type="text"
                          required
                          value={patientUpdate.name}
                          onChange={(e) =>
                            setPatientUpdate({ ...patientUpdate, name: e.target.value })
                          }
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1E40AF]"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs font-semibold text-slate-700 block mb-1">Age</label>
                          <input
                            type="number"
                            min="0"
                            max="120"
                            value={patientUpdate.age}
                            onChange={(e) =>
                              setPatientUpdate({ ...patientUpdate, age: e.target.value })
                            }
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                          />
                        </div>
                        <div>
                          <label className="text-xs font-semibold text-slate-700 block mb-1">Gender</label>
                          <select
                            value={patientUpdate.gender}
                            onChange={(e) =>
                              setPatientUpdate({ ...patientUpdate, gender: e.target.value })
                            }
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white"
                          >
                            <option>Male</option>
                            <option>Female</option>
                            <option>Other</option>
                          </select>
                        </div>
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-slate-700 block mb-1">Mobile Number *</label>
                        <input
                          type="tel"
                          required
                          value={patientUpdate.phone}
                          onChange={(e) =>
                            setPatientUpdate({ ...patientUpdate, phone: e.target.value })
                          }
                          placeholder="+91 98422 XXXXX"
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs font-semibold text-slate-700 block mb-1">Blood Group</label>
                          <input
                            type="text"
                            value={patientUpdate.bloodGroup}
                            onChange={(e) =>
                              setPatientUpdate({ ...patientUpdate, bloodGroup: e.target.value })
                            }
                            placeholder="O+ / A- / etc."
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                          />
                        </div>
                        <div>
                          <label className="text-xs font-semibold text-slate-700 block mb-1">Area/Locality</label>
                          <input
                            type="text"
                            value={patientUpdate.area}
                            onChange={(e) =>
                              setPatientUpdate({ ...patientUpdate, area: e.target.value })
                            }
                            placeholder="Saravanampatti / Gandhipuram / etc."
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-slate-700 block mb-1">Language</label>
                        <select
                          value={patientUpdate.language}
                          onChange={(e) =>
                            setPatientUpdate({ ...patientUpdate, language: e.target.value })
                          }
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white"
                        >
                          <option value="en">English</option>
                          <option value="ta">தமிழ் (Tamil)</option>
                        </select>
                      </div>
                      <div>
                        <label></label>
                        <button
                          type="submit"
                          className="w-full bg-[#1E40AF] hover:bg-[#1E3A8A] text-white font-bold text-sm py-2.5 rounded-xl shadow-md shadow-blue-900/15"
                        >
                          Update Patient Profile
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}

              {/* Bottom Row */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                <div className="xl:col-span-8 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-5">
                    <div>
                      <h2 className="text-base font-bold text-slate-900">Waiting Time Trend</h2>
                      <p className="text-xs text-slate-500">Morning OP trend vs 20-minute goal</p>
                    </div>
                    <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                      Live Avg: {kpis.avgWaitMins} min
                    </span>
                  </div>
                  <div className="relative h-48 flex items-end gap-3 sm:gap-5 px-2 pt-4 pb-6 border-b border-l border-slate-200">
                    <div
                      className="absolute left-0 right-0 border-t border-dashed border-rose-400 pointer-events-none flex justify-end"
                      style={{ bottom: `calc(${(20 / maxWait) * 85}% + 24px)` }}
                    >
                      <span className="text-[10px] font-bold text-rose-500 bg-white px-1 -mt-2">
                        20m goal
                      </span>
                    </div>
                    {WAIT_TIME_TREND.map((pt) => (
                      <div key={pt.time} className="flex-1 flex flex-col items-center justify-end h-full">
                        <span className="text-[11px] font-bold text-[#1E40AF] mb-1">{pt.wait}m</span>
                        <div
                          className={`w-full max-w-[44px] rounded-t-lg ${
                            pt.wait >= 18 ? 'bg-amber-500' : 'bg-[#1E40AF]'
                          }`}
                          style={{ height: `${(pt.wait / maxWait) * 85}%` }}
                        />
                        <span className="text-[10px] font-medium text-slate-500 mt-2">{pt.time}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="xl:col-span-4 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                  <h2 className="text-base font-bold text-slate-900 mb-1">Quick Actions</h2>
                  <p className="text-xs text-slate-500 mb-4">Instant floor &amp; queue controls</p>
                  <div className="space-y-2.5">
                    <button
                      onClick={() => window.open('/hall-display', '_blank')}
                      className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-left text-sm font-bold"
                    >
                      <Tv2 className="w-4 h-4 text-teal-300" />
                      Open Hall Token Display
                    </button>
                    <button
                      onClick={() => setActiveNav('labs')}
                      className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl border border-slate-200 hover:border-[#1E40AF] hover:bg-blue-50 text-sm font-medium text-slate-700"
                    >
                      <FlaskConical className="w-4 h-4 text-[#1E40AF]" />
                      Lab Status ({pendingLabsCount} Pending)
                    </button>
                    <button
                      onClick={() => setShowPatientUpdate(true)}
                      className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl border border-slate-200 hover:border-[#1E40AF] hover:bg-blue-50 text-sm font-medium text-slate-700"
                    >
                      <UserPlus className="w-4 h-4 text-[#1E40AF]" />
                      Add/Update Patient Details
                    </button>
                    <button
                      onClick={() => setActiveNav('live-queue')}
                      className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl border border-slate-200 hover:border-[#1E40AF] hover:bg-blue-50 text-sm font-medium text-slate-700"
                    >
                      <Radio className="w-4 h-4 text-[#1E40AF]" />
                      Manage Live Queue &amp; Push-Backs
                    </button>
                    <button
                      onClick={() => showToast('PA Announcement triggered for active cabins')}
                      className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl border border-slate-200 hover:border-[#1E40AF] hover:bg-blue-50 text-sm font-medium text-slate-700"
                    >
                      <Volume2 className="w-4 h-4 text-[#1E40AF]" />
                      Chime Next Token Announcement
                    </button>
                    <button
                      onClick={handleExportCsv}
                      className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl border border-slate-200 hover:border-[#1E40AF] hover:bg-blue-50 text-sm font-medium text-slate-700"
                    >
                      <FileSpreadsheet className="w-4 h-4 text-[#1E40AF]" />
                      Export Daily OP Report (CSV)
                    </button>
                  </div>
                  <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-500 font-semibold">Collected Rx + Lab:</span>
                    <button
                      onClick={() => setActiveNav('billing')}
                      className="font-extrabold text-[#1E40AF] hover:underline"
                    >
                      ₹{collectedRevenue.toFixed(0)} →
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}

          {activeNav === 'patient-details' && (
            <PatientDetails />
          )}

          {activeNav === 'live-queue' && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Full Live OPD Queue</h2>
                  <p className="text-xs text-slate-500">
                    Toggle Arrived, Push Back (max 2 → 3rd miss = No-Show), or promote Emergency.
                  </p>
                </div>
                <button onClick={handleExportCsv} className="text-xs font-bold text-[#1E40AF] hover:underline">
                  Export CSV
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="text-left px-5 py-3">Token</th>
                      <th className="text-left px-3 py-3">Patient</th>
                      <th className="text-left px-3 py-3">Doctor</th>
                      <th className="text-center px-3 py-3">Status</th>
                      <th className="text-center px-3 py-3">Push-Backs</th>
                      <th className="text-right px-5 py-3">Controls</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredQueue.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50">
                        <td className="px-5 py-3 font-mono font-bold text-[#1E40AF]">
                          {p.token}
                          {p.isEmergency && (
                            <span className="ml-1.5 text-[9px] bg-rose-600 text-white px-1.5 py-0.5 rounded-full">
                              EMG
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-3">
                          <div className="font-semibold text-slate-900">{p.name}</div>
                          <div className="text-xs text-slate-500">{p.age}/{p.gender[0]} · {p.phone}</div>
                        </td>
                        <td className="px-3 py-3 text-xs text-slate-700">{p.doctorName}</td>
                        <td className="px-3 py-3 text-center">
                          <span
                            className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full ${
                              p.status === 'consulting'
                                ? 'bg-blue-100 text-[#1E40AF]'
                                : p.status === 'completed'
                                ? 'bg-emerald-100 text-emerald-700'
                                : p.status === 'no-show'
                                ? 'bg-rose-100 text-rose-700'
                                : p.is_near
                                ? 'bg-teal-100 text-teal-700'
                                : 'bg-amber-50 text-amber-700'
                            }`}
                          >
                            {p.status === 'waiting' && p.is_near ? 'ARRIVED' : p.status}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-center text-xs font-bold text-slate-600">
                          {p.push_back_count || 0}/2
                        </td>
                        <td className="px-5 py-3 text-right space-x-1.5 whitespace-nowrap">
                          {(p.status === 'waiting' || p.status === 'consulting') && (
                            <>
                              <button
                                onClick={() => toggleArrived(p.id)}
                                className="text-[11px] font-bold px-2.5 py-1 rounded-lg border border-teal-200 bg-teal-50 text-[#0F766E]"
                              >
                                {p.is_near ? 'Arrived ✓' : 'Mark Arrived'}
                              </button>
                              <button
                                onClick={() => pushBackToken(p.id)}
                                className="text-[11px] font-bold px-2.5 py-1 rounded-lg border border-amber-200 bg-amber-50 text-amber-800"
                              >
                                Push Back
                              </button>
                              {!p.isEmergency && (
                                <button
                                  onClick={() => flagEmergency(p.id)}
                                  className="text-[11px] font-bold px-2.5 py-1 rounded-lg border border-rose-200 bg-rose-50 text-rose-700"
                                >
                                  EMG
                                </button>
                              )}
                            </>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeNav === 'labs' && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Lab &amp; Diagnostics Status</h2>
                  <p className="text-xs text-slate-500">
                    Click status badge to toggle Pending → Ready for tests ordered by doctors.
                  </p>
                </div>
                <span className="text-xs font-bold bg-amber-50 text-amber-800 px-3 py-1 rounded-full border border-amber-200">
                  {pendingLabsCount} Pending
                </span>
              </div>
              <div className="p-4">
                <div className="grid grid-cols-2 gap-2">
                  <select
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1E40AF]"
                  >
                    <option value="all">All Statuses</option>
                    <option value="Pending">Pending ({pendingLabsCount})</option>
                    <option value="Ready">Ready</option>
                  </select>
                  <select
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1E40AF]"
                  >
                    <option value="all">Payment Method</option>
                    <option value="UPI">UPI / QR Code</option>
                    <option value="Cash">Cash</option>
                    <option value="Card">Card</option>
                  </select>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="text-left px-5 py-3">Token</th>
                      <th className="text-left px-3 py-3">Patient</th>
                      <th className="text-left px-3 py-3">Test Name</th>
                      <th className="text-left px-3 py-3">Ordered By</th>
                      <th className="text-right px-3 py-3">Fee</th>
                      <th className="text-left px-3 py-3">Payment Status</th>
                      <th className="text-center px-5 py-3">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {labOrders.map((lab) => {
                      const isPending = lab.status === 'Pending';
                      const isReady = lab.status === 'Ready' && lab.paymentStatus !== 'Paid';
                      const isPaid = lab.paymentStatus === 'Paid';
                      return (
                        <tr key={lab.id} className="hover:bg-slate-50">
                          <td className="px-5 py-3 font-mono font-bold text-[#1E40AF]">{lab.token}</td>
                          <td className="px-3 py-3 font-semibold text-slate-900">{lab.patientName}</td>
                          <td className="px-3 py-3">
                            <div className="font-medium text-slate-800">{lab.testName}</div>
                            <div className="text-[11px] text-slate-500">{lab.category} · {lab.orderedAt}</div>
                          </td>
                          <td className="px-3 py-3 text-xs text-slate-600">{lab.orderedBy}</td>
                          <td className="px-3 py-3 text-right font-semibold">₹{lab.amount}</td>
                          <td className="px-3 py-3 text-left">
                            <span
                              className={`text-[10px] font-bold px-2 py-1 rounded-full ${
                                isPending ? 'bg-amber-100 text-amber-800' : isReady ? 'bg-teal-100 text-[#0F766E]' : isPaid ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
                              }`}
                            >
                              {isPending ? 'Pending' : isReady ? 'Ready for Collection' : 'Paid'}
                            </span>
                          </td>
                          <td className="px-5 py-3 text-center">
                            {isReady ? (
                              <button
                                onClick={() => showLabPaymentPopup(lab.id)}
                                className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-lg border border-teal-200 bg-teal-50 text-[#0F766E] hover:bg-teal-100"
                                title="Collect payment"
                              >
                                <DollarSign className="w-3.5 h-3.5" /> Collect
                              </button>
                            ) : (
                              <span className="text-slate-500">—</span>
                            )}
                            {isPending ? (
                              <span className="text-amber-500">Pending</span>
                            ) : isPaid ? (
                              <span className="text-emerald-600">Paid</span>
                            ) : (
                              <span className="text-slate-500">—</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeNav === 'patients' && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Patient Registry</h2>
                  <p className="text-xs text-slate-500">{filteredQueue.length} records in today&apos;s OP session · Slide-over View / Edit</p>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="text-left px-5 py-3">Token / Name</th>
                      <th className="text-left px-3 py-3">Age / Gender</th>
                      <th className="text-left px-3 py-3">Mobile</th>
                      <th className="text-left px-3 py-3">Doctor</th>
                      <th className="text-left px-3 py-3">Reason / Diagnosis</th>
                      <th className="text-right px-5 py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredQueue.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50">
                        <td className="px-5 py-3">
                          <div className="font-semibold text-slate-900">{p.name}</div>
                          <div className="text-[11px] font-mono text-[#1E40AF]">{p.token} · {p.language}</div>
                        </td>
                        <td className="px-3 py-3 text-xs">{p.age} / {p.gender}</td>
                        <td className="px-3 py-3 text-xs text-slate-600">{p.phone}</td>
                        <td className="px-3 py-3 text-xs">{p.doctorName}</td>
                        <td className="px-3 py-3 text-xs text-slate-600 max-w-xs truncate">{p.diagnosis || p.reason}</td>
                        <td className="px-5 py-3 text-right whitespace-nowrap space-x-1.5">
                          <button
                            onClick={() => setPatientDrawer({ patient: p, mode: 'view' })}
                            className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-lg border border-blue-200 bg-blue-50 text-[#1E40AF] hover:bg-blue-100"
                          >
                            <Eye className="w-3 h-3" />
                            View
                          </button>
                          <button
                            onClick={() => setPatientDrawer({ patient: p, mode: 'edit' })}
                            className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100"
                          >
                            <Pencil className="w-3 h-3" />
                            Edit
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeNav === 'schedules' && <AdminDoctorManager />}

          {activeNav === 'appointments' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100">
                  <h2 className="text-lg font-bold text-slate-900">Scheduled Appointments</h2>
                </div>
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 text-[11px] uppercase text-slate-500">
                    <tr>
                      <th className="text-left px-5 py-3">Time</th>
                      <th className="text-left px-3 py-3">Patient</th>
                      <th className="text-left px-3 py-3">Doctor</th>
                      <th className="text-left px-3 py-3">Type</th>
                      <th className="text-center px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {appointments.map((a) => (
                      <tr key={a.id}>
                        <td className="px-5 py-3 font-mono font-bold text-[#1E40AF]">{a.time}</td>
                        <td className="px-3 py-3">
                          <div className="font-semibold text-slate-900">{a.patientName}</div>
                          <div className="text-xs text-slate-500">{a.phone}</div>
                        </td>
                        <td className="px-3 py-3 text-xs">{a.doctorName}</td>
                        <td className="px-3 py-3 text-xs">{a.type}</td>
                        <td className="px-4 py-3 text-center">
                          <span className="text-[11px] font-bold bg-blue-50 text-[#1E40AF] px-2.5 py-0.5 rounded-full">
                            {a.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                <h3 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
                  <Plus className="w-4 h-4 text-[#1E40AF]" />
                  Book Appointment
                </h3>
                <form onSubmit={handleBookAppointment} className="space-y-3">
                  <input
                    required
                    placeholder="Patient Name"
                    value={aptForm.patientName}
                    onChange={(e) => setAptForm({ ...aptForm, patientName: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                  />
                  <input
                    placeholder="Mobile Number"
                    value={aptForm.phone}
                    onChange={(e) => setAptForm({ ...aptForm, phone: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                  />
                  <input
                    placeholder="Slot Time (e.g. 12:15 PM)"
                    value={aptForm.time}
                    onChange={(e) => setAptForm({ ...aptForm, time: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                  />
                  <select
                    value={aptForm.doctorName}
                    onChange={(e) => setAptForm({ ...aptForm, doctorName: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white"
                  >
                    {doctors.map((d) => (
                      <option key={d.id}>{d.name}</option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    className="w-full bg-[#1E40AF] text-white font-bold py-2.5 rounded-xl text-sm"
                  >
                    Save Appointment
                  </button>
                </form>
              </div>
            </div>
          )}

          {activeNav === 'billing' && <AdminBillingStats />}

          {activeNav === 'pharmacy' && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Pharmacy Stock Monitor</h2>
                  <p className="text-xs text-slate-500">{inventory.length} items · {kpis.lowStockCount} low stock</p>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 text-[11px] uppercase text-slate-500">
                    <tr>
                      <th className="text-left px-5 py-3">Medicine</th>
                      <th className="text-left px-3 py-3">Category</th>
                      <th className="text-right px-3 py-3">Price</th>
                      <th className="text-center px-3 py-3">Stock</th>
                      <th className="text-right px-5 py-3">Quick Restock</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {inventory.map((item) => {
                      const low = item.stock <= item.minStock;
                      return (
                        <tr key={item.id} className={low ? 'bg-rose-50/40' : ''}>
                          <td className="px-5 py-3 font-medium">{item.name}</td>
                          <td className="px-3 py-3 text-xs text-slate-500">{item.category}</td>
                          <td className="px-3 py-3 text-right">₹{item.unitPrice.toFixed(2)}</td>
                          <td className="px-3 py-3 text-center">
                            <span className={`font-bold ${low ? 'text-rose-600' : 'text-slate-900'}`}>
                              {item.stock}
                            </span>
                            {low && <span className="ml-2 text-[10px] font-bold bg-rose-100 text-rose-700 px-2 py-0.5 rounded-full">LOW</span>}
                          </td>
                          <td className="px-5 py-3 text-right">
                            <button
                              onClick={() => updateInventoryItem(item.id, { stock: item.stock + 30 })}
                              className="text-xs font-bold text-[#1E40AF] bg-blue-50 hover:bg-blue-100 px-2.5 py-1 rounded-lg"
                            >
                              +30 Units
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeNav === 'reports' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">Reports &amp; Analytics</h2>
                    <p className="text-xs text-slate-500">Live OP summary + Billing &amp; Statistics for Cauvery Clinic.</p>
                  </div>
                  <button
                    onClick={handleExportCsv}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1E40AF] hover:bg-[#1E3A8A] text-white text-xs font-bold"
                  >
                    <FileSpreadsheet className="w-4 h-4" />
                    Download OP &amp; Queue CSV
                  </button>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="text-2xl font-extrabold text-slate-900">{queue.length}</div>
                    <div className="text-xs text-slate-500 mt-1">Total Tokens Logged</div>
                  </div>
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
                    <div className="text-2xl font-extrabold text-emerald-700">{kpis.totalSeen}</div>
                    <div className="text-xs text-emerald-700 mt-1">Completed Consults</div>
                  </div>
                  <div className="p-4 rounded-xl bg-rose-50 border border-rose-200">
                    <div className="text-2xl font-extrabold text-rose-700">{kpis.noShows}</div>
                    <div className="text-xs text-rose-700 mt-1">Auto No-Shows</div>
                  </div>
                  <div className="p-4 rounded-xl bg-blue-50 border border-blue-200">
                    <div className="text-2xl font-extrabold text-[#1E40AF]">{kpis.avgWaitMins}m</div>
                    <div className="text-xs text-[#1E40AF] mt-1">Avg Wait Time</div>
                  </div>
                </div>
              </div>
              <AdminBillingStats />
            </div>
          )}

          {activeNav === 'staff' && <AdminStaffManager />}

          {activeNav === 'settings' && (
            <div className="max-w-2xl bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Clinic Settings</h2>
                <p className="text-xs text-slate-500">ORDINENS TECH · V1 Pilot Configuration</p>
              </div>
              <div className="space-y-2 text-sm text-slate-700 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div><strong>Clinic:</strong> {CLINIC_INFO.name}</div>
                <div><strong>Address:</strong> {CLINIC_INFO.address}</div>
                <div><strong>GSTIN:</strong> {CLINIC_INFO.gstNumber}</div>
                <div><strong>Session:</strong> {CLINIC_INFO.session}</div>
                <div><strong>Persistence:</strong> localStorage (Ready for Supabase swap in <code>src/clinicApi.js</code>)</div>
              </div>
              <button
                onClick={resetDemoData}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold"
              >
                <RotateCcw className="w-4 h-4" />
                Reset Demo Data to Fresh Seed
              </button>
            </div>
          )}
        </main>
      </div>

      {/* Patient Registry Slide-Over Drawer */}
      <AdminPatientDrawer
        patient={
          patientDrawer.patient
            ? queue.find((q) => q.id === patientDrawer.patient.id) || patientDrawer.patient
            : null
        }
        mode={patientDrawer.mode}
        onClose={() => setPatientDrawer({ patient: null, mode: 'view' })}
        onSwitchMode={(mode) => setPatientDrawer((prev) => ({ ...prev, mode }))}
      />

      {/* Printable Paper Token Ticket Preview Modal */}
      {printTicketModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xs overflow-hidden">
            <div className="no-print px-4 py-3 border-b border-slate-100 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">Thermal Token Ticket (80mm)</span>
              <button onClick={() => setPrintTicketModal(null)} className="text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 text-center space-y-2 font-mono">
              <div className="text-sm font-bold">{CLINIC_INFO.name.toUpperCase()}</div>
              <div className="text-[11px] text-slate-500">{CLINIC_INFO.branch}</div>
              <div className="border-y border-dashed border-slate-300 py-4 my-3">
                <div className="text-[10px] uppercase tracking-widest text-slate-500">OP Token</div>
                <div className="text-5xl font-black text-slate-900 my-1">
                  {printTicketModal.token}
                </div>
                <div className="text-xs font-bold">{printTicketModal.name}</div>
              </div>
              <div className="text-xs text-slate-600">{printTicketModal.doctorName}</div>
              <div className="text-[11px] text-slate-500">
                Check-In: {printTicketModal.checkInTime} · {printTicketModal.language}
              </div>
            </div>
            <div className="no-print px-4 pb-4 flex gap-2">
              <button
                onClick={() => setPrintTicketModal(null)}
                className="flex-1 py-2 text-xs font-semibold rounded-xl border border-slate-200 text-slate-600"
              >
                Close
              </button>
              <button
                onClick={() => window.print()}
                className="flex-1 py-2 text-xs font-bold rounded-xl bg-[#1E40AF] text-white flex items-center justify-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                Print
              </button>
            </div>
          </div>
        </div>
      )}
      <LabPaymentPopup />
    </div>
  );
}
