import React from 'react';
import { FlaskConical, PhoneCall, CheckCircle2, Clock } from 'lucide-react';
import { useClinic } from './ClinicContext';
import { CLINIC_INFO } from './seedData';

const cardCls = 'bg-white rounded-2xl shadow-sm border border-slate-100 p-4 sm:p-5';

export default function LabReportsTab({ t }) {
  const { labOrders } = useClinic();

  return (
    <div className="px-3 py-4 sm:p-6 space-y-5 max-w-5xl mx-auto min-w-0">
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">{t.tabLabs}</h1>
        <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mt-1">
          {t.labOrdersTitle} ({labOrders.length})
        </div>
      </div>

      {labOrders.length === 0 ? (
        <section className={`${cardCls} text-base text-slate-400`}>No lab orders yet.</section>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {labOrders.map((report) => {
            const ready = report.status === 'Ready';
            return (
              <div key={report.id} className={cardCls}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 sm:w-11 sm:h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                        ready ? 'bg-teal-50 text-[#0F766E]' : 'bg-amber-50 text-[#D97706]'
                      }`}
                    >
                      <FlaskConical className="w-6 h-6" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-extrabold text-base text-slate-900 break-words">{report.testName}</div>
                      <div className="text-sm text-slate-500 mt-0.5 break-words">
                        {report.category} · {report.orderedAt} · Token {report.token}
                      </div>
                      {ready && (
                        <div className="text-sm font-bold text-[#0F766E] mt-0.5">{t.collectFromLab}</div>
                      )}
                    </div>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-extrabold px-2.5 py-1 rounded-full shrink-0 ${
                      ready
                        ? 'bg-teal-50 text-[#0F766E] border border-teal-100'
                        : 'bg-amber-50 text-[#D97706] border border-amber-200'
                    }`}
                  >
                    {ready ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                    {ready ? t.ready : t.pending}
                  </span>
                </div>
                <div className="text-sm text-slate-600 pt-3 mt-3 border-t border-slate-100 flex justify-between gap-3">
                  <span className="truncate">{report.orderedBy}</span>
                  <span className="font-bold text-slate-800 shrink-0">₹{report.amount}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Lab Helpdesk Contact */}
      <div className="bg-white border border-slate-100 shadow-sm rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xs font-extrabold uppercase tracking-wider text-[#0F766E]">{t.labHelpdesk}</div>
          <div className="text-base font-extrabold text-slate-900 mt-0.5">
            {CLINIC_INFO.labHelpdesk}
          </div>
          <div className="text-sm text-slate-500">7:30 AM – 8:00 PM (Mon–Sat)</div>
        </div>
        <a
          href={`tel:${CLINIC_INFO.labHelpdesk.replace(/\s/g, '')}`}
          className="w-12 h-12 min-h-[48px] rounded-full bg-[#0F766E] hover:bg-[#115E59] text-white flex items-center justify-center shadow-sm shrink-0"
          aria-label="Call Lab Helpdesk"
        >
          <PhoneCall className="w-6 h-6" />
        </a>
      </div>
    </div>
  );
}
