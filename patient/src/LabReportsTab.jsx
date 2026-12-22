import React from 'react';
import { FlaskConical, PhoneCall, CheckCircle2, Clock } from 'lucide-react';
import { useClinic } from './ClinicContext';
import { CLINIC_INFO } from './seedData';

export default function LabReportsTab({ t }) {
  const { labOrders } = useClinic();

  return (
    <div className="p-4 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">{t.tabLabs}</h1>
          <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mt-1">
            {t.labOrdersTitle} ({labOrders.length})
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {labOrders.map((report) => {
          const ready = report.status === 'Ready';
          return (
            <div
              key={report.id}
              className="bg-white rounded-3xl border border-emerald-100 p-4 shadow-sm space-y-2.5 transition-all hover:shadow-md hover:-translate-y-0.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-3">
                  <div
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                      ready ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    <FlaskConical className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-extrabold text-base text-slate-900">{report.testName}</div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {report.category} · {report.orderedAt} · Token {report.token}
                    </div>
                  </div>
                </div>
                <span
                  className={`inline-flex items-center gap-1 text-xs font-extrabold px-2.5 py-1 rounded-full shrink-0 ${
                    ready ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {ready ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                  {ready ? t.ready : t.pending}
                </span>
              </div>
              <div className="text-xs text-slate-600 pt-2 border-t border-slate-100 flex justify-between">
                <span>{report.orderedBy}</span>
                <span className="font-bold text-slate-800">₹{report.amount}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Lab Helpdesk Contact */}
      <div className="bg-teal-50 border border-teal-200 rounded-3xl p-4 flex items-center justify-between gap-3">
        <div>
          <div className="text-xs font-extrabold text-[#059669]">{t.labHelpdesk}</div>
          <div className="text-base font-extrabold text-slate-900 mt-0.5">
            {CLINIC_INFO.labHelpdesk}
          </div>
          <div className="text-xs text-slate-600">7:30 AM – 8:00 PM (Mon–Sat)</div>
        </div>
        <a
          href={`tel:${CLINIC_INFO.labHelpdesk.replace(/\s/g, '')}`}
          className="w-12 h-12 rounded-full bg-[#059669] text-white flex items-center justify-center shadow"
          aria-label="Call Lab Helpdesk"
        >
          <PhoneCall className="w-5 h-5" />
        </a>
      </div>
    </div>
  );
}
