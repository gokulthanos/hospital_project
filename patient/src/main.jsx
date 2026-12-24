import React from 'react'
import ReactDOM from 'react-dom/client'
import { CheckCircle2, AlertTriangle } from 'lucide-react'
import { ClinicProvider, useClinic } from './ClinicContext'
import PatientApp from './PatientApp'
import './index.css'

function ToastBanner() {
  const { toast } = useClinic()
  if (!toast) return null
  const isWarning = toast.tone === 'warning'
  return (
    <div className="animate-toast no-print fixed bottom-24 left-3 right-3 sm:left-auto sm:right-4 sm:bottom-20 md:bottom-5 sm:max-w-sm z-[120]">
      <div
        className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-2xl border text-sm font-semibold ${
          isWarning
            ? 'bg-amber-950 text-amber-50 border-amber-700'
            : 'bg-slate-900 text-white border-slate-700'
        }`}
      >
        {isWarning ? (
          <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0" />
        ) : (
          <CheckCircle2 className="w-4 h-4 text-teal-300 shrink-0" />
        )}
        <span className="min-w-0 break-words">{toast.message}</span>
      </div>
    </div>
  )
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ClinicProvider>
      <PatientApp standalone />
      <ToastBanner />
    </ClinicProvider>
  </React.StrictMode>
)