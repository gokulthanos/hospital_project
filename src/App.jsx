import React from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { CheckCircle2, AlertTriangle, Building2, Smartphone } from 'lucide-react';
import { ClinicProvider, useClinic } from './ClinicContext';
import StaffLoginPage from './hospital-overall/StaffLoginPage';
import HospitalAdminDashboard from './hospital-overall/HospitalAdminDashboard';
import DoctorInterface from './hospital-overall/DoctorInterface';
import PharmacyCounterDashboard from './hospital-overall/PharmacyCounterDashboard';
import HallTokenDisplay from './hospital-overall/HallTokenDisplay';
import PatientApp from './patient/PatientApp';

const ROLE_HOME = {
  admin: '/admin',
  doctor: '/doctor',
  pharmacy: '/pharmacy',
};

function ToastBanner() {
  const { toast } = useClinic();
  if (!toast) return null;
  const isWarning = toast.tone === 'warning';
  return (
    <div className="no-print fixed bottom-5 right-5 z-[120] max-w-sm">
      <div
        className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-2xl border text-xs font-semibold ${
          isWarning
            ? 'bg-amber-950 text-amber-50 border-amber-700'
            : 'bg-slate-900 text-white border-slate-700'
        }`}
      >
        {isWarning ? (
          <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0" />
        ) : (
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
        )}
        <span>{toast.message}</span>
      </div>
    </div>
  );
}

// Slim preview bar to jump between the 2 applications: hospital-overall/ and patient/
function AppSwitcherBar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { authUser } = useClinic();

  // Hide switcher on full-screen TV hall display
  if (location.pathname === '/hall-display') return null;

  const isPatient = location.pathname.startsWith('/patient');

  return (
    <div className="no-print h-9 bg-slate-900 text-slate-200 px-3 sm:px-5 flex items-center justify-between text-[11px] border-b border-slate-800">
      <div className="flex items-center gap-2 truncate">
        <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
        <span className="font-bold text-white tracking-wide">ORDINENS TECH</span>
        <span className="text-slate-500 hidden sm:inline">|</span>
        <span className="text-slate-400 hidden sm:inline">V1 Pilot · Coimbatore</span>
      </div>
      <div className="flex items-center gap-1 bg-slate-800 p-0.5 rounded-lg">
        <button
          onClick={() => navigate(authUser ? ROLE_HOME[authUser.role] : '/')}
          className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-md font-semibold transition-all ${
            !isPatient ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-300 hover:text-white'
          }`}
        >
          <Building2 className="w-3 h-3" />
          <span>hospital-overall/</span>
        </button>
        <button
          onClick={() => navigate('/patient')}
          className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-md font-semibold transition-all ${
            isPatient ? 'bg-[#0F766E] text-white shadow-sm' : 'text-slate-300 hover:text-white'
          }`}
        >
          <Smartphone className="w-3 h-3" />
          <span>patient/</span>
        </button>
      </div>
    </div>
  );
}

// Role-based route guard
function ProtectedRoute({ allowedRole, children }) {
  const { authUser } = useClinic();
  if (!authUser) return <Navigate to="/" replace />;
  if (allowedRole && authUser.role !== allowedRole) {
    return <Navigate to={ROLE_HOME[authUser.role] || '/'} replace />;
  }
  return children;
}

function LoginRoute() {
  const { authUser } = useClinic();
  if (authUser) return <Navigate to={ROLE_HOME[authUser.role] || '/admin'} replace />;
  return <StaffLoginPage />;
}

export default function App() {
  return (
    <ClinicProvider>
      <BrowserRouter>
        <AppSwitcherBar />
        <Routes>
          {/* APPLICATION 1: hospital-overall/ */}
          <Route path="/" element={<LoginRoute />} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRole="admin">
                <HospitalAdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/doctor"
            element={
              <ProtectedRoute allowedRole="doctor">
                <DoctorInterface />
              </ProtectedRoute>
            }
          />
          <Route
            path="/pharmacy"
            element={
              <ProtectedRoute allowedRole="pharmacy">
                <PharmacyCounterDashboard />
              </ProtectedRoute>
            }
          />
          <Route path="/hall-display" element={<HallTokenDisplay />} />

          {/* APPLICATION 2: patient/ */}
          <Route path="/patient" element={<PatientApp />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <ToastBanner />
      </BrowserRouter>
    </ClinicProvider>
  );
}
