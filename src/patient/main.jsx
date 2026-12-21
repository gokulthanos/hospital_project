import React from 'react';
import ReactDOM from 'react-dom/client';
import { CheckCircle2, AlertTriangle } from 'lucide-react';
import { ClinicProvider, useClinic } from '../ClinicContext';
import PatientApp from './PatientApp';
import '../index.css';

function ToastBanner() {
  const { toast } = useClinic();
  if (!toast) return null;
  const isWarning = toast.tone === 'warning';
  return (
    <div className="no-print fixed bottom-20 md:bottom-5 right-4 z-[120] max-w-sm">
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

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ClinicProvider>
      <PatientApp standalone />
      <ToastBanner />
    </ClinicProvider>
  </React.StrictMode>
);
