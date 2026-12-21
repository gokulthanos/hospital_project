import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { CheckCircle2, AlertTriangle } from 'lucide-react';
import { ClinicProvider, useClinic } from '../ClinicContext';
import StaffLoginPage from './StaffLoginPage';
import HospitalAdminDashboard from './HospitalAdminDashboard';
import DoctorInterface from './DoctorInterface';
import PharmacyCounterDashboard from './PharmacyCounterDashboard';
import HallTokenDisplay from './HallTokenDisplay';
import '../index.css';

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

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ClinicProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LoginRoute />} />
          <Route path="/hospital.html" element={<LoginRoute />} />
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
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <ToastBanner />
      </BrowserRouter>
    </ClinicProvider>
  </React.StrictMode>
);
