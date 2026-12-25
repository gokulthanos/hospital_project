import React, { useState } from 'react';
import { PhoneCall, CheckCircle2, Clock, ChevronRight } from 'lucide-react';
import { useClinic } from './ClinicContext';
import { CLINIC_INFO } from './seedData';

const cardCls = 'bg-white rounded-2xl shadow-sm border border-slate-100 p-3.5 sm:p-4';

export default function LabReportsTab({ t }) {
  const { labOrders } = useClinic();
  const [expandedIds, setExpandedIds] = useState({});

  const toggle = (id) => setExpandedIds((p) => ({ ...p, [id]: !p[id] }));

  // Screen 5: first reports are "Recent" cards, the rest are Previous rows.
  const recent = labOrders.slice(0, 2);
  const previous = labOrders.slice(2);

  const details = (report) => (
    <dl className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-1 min-[420px]:grid-cols-2 gap-x-3 gap-y-2 text-[12px] animate-page">
      <div>
        <dt className="text-slate-400 font-bold uppercase tracking-wide text-[10px]">Category</dt>
        <dd className="text-slate-700 font-semibold break-words">{report.category}</dd>
      </div>
      <div>
        <dt className="text-slate-400 font-bold uppercase tracking-wide text-[10px]">Ordered By</dt>
        <dd className="text-slate-700 font-semibold break-words">{report.orderedBy}</dd>
      </div>
      <div>
        <dt className="text-slate-400 font-bold uppercase tracking-wide text-[10px]">Ordered At</dt>
        <dd className="text-slate-700 font-semibold break-words">{report.orderedAt} · Token {report.token}</dd>
      </div>
      <div>
        <dt className="text-slate-400 font-bold uppercase tracking-wide text-[10px]">Amount</dt>
        <dd className="text-slate-700 font-semibold">₹{report.amount} · {report.paymentStatus || ''}</dd>
      </div>
    </dl>
  );

  const statusBadge = (report) => {
    const ready = report.status === 'Ready';
    return (
      <span
        className={`inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-1 rounded-full shrink-0 ${
          ready ? 'bg-teal-50 text-[#0B6B5E] border border-teal-100' : 'bg-amber-50 text-[#D97706] border border-amber-200'
        }`}
      >
        {ready ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
        {ready ? t.ready : t.pending}
      </span>
    );
  };

  return (
    <div className="px-3 py-3 sm:p-6 space-y-4 sm:space-y-5 max-w-xl mx-auto min-w-0">
      <div>
        <h1 className="text-base sm:text-lg font-extrabold text-slate-900">{t.tabLabs}</h1>
        <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mt-0.5">
          {t.labOrdersTitle} ({labOrders.length})
        </div>
      </div>

      {labOrders.length === 0 ? (
        <section className={`${cardCls} text-sm text-slate-400`}>No lab orders yet.</section>
      ) : (
        <>
          <section>
            <h2 className="text-[15px] font-extrabold text-slate-900 px-0.5">
              {t.recentLabReports || 'Recent Lab Reports'}
            </h2>
            <div className="space-y-3 mt-3">
              {recent.map((report) => {
                const expanded = !!expandedIds[report.id];
                return (
                  <div key={report.id} className={cardCls}>
                    <div className="flex flex-col gap-2 min-[420px]:flex-row min-[420px]:items-start min-[420px]:justify-between min-[420px]:gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="font-extrabold text-[15px] text-slate-900 break-words">{report.testName}</div>
                        <div className="text-[12px] text-slate-500 break-words">
                          {report.category} · {report.orderedBy} · {report.orderedAt} · Token {report.token}
                        </div>
                        {report.status === 'Ready' && (
                          <div className="text-[12px] font-bold text-[#0B6B5E] mt-0.5 break-words">{t.collectFromLab}</div>
                        )}
                      </div>
                      <span className="self-start shrink-0">{statusBadge(report)}</span>
                    </div>
                    <button
                      onClick={() => toggle(report.id)}
                      aria-expanded={expanded}
                      className="mt-3 w-full min-h-[44px] inline-flex items-center justify-center gap-1 px-3 text-center rounded-xl border border-[#0E8C7C] text-[#0B6B5E] text-[13px] font-extrabold hover:bg-teal-50"
                    >
                      <span className="min-w-0 break-words">{expanded ? t.hideLabReport || 'Hide Lab Report' : t.viewLabReport || 'View Lab Report'}</span>
                      <ChevronRight className={`w-4 h-4 shrink-0 transition-transform ${expanded ? 'rotate-90' : ''}`} />
                    </button>
                    {expanded && details(report)}
                  </div>
                );
              })}
            </div>
          </section>

          {previous.length > 0 && (
            <section>
              <h2 className="text-[15px] font-extrabold text-slate-900 px-0.5">
                {t.previousLabReports || 'Previous Lab Reports'}
              </h2>
              <div className="space-y-2.5 mt-3">
                {previous.map((report) => {
                  const expanded = !!expandedIds[report.id];
                  return (
                    <div key={report.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-3 sm:p-3.5">
                      <div className="flex flex-col gap-3 min-[480px]:flex-row min-[480px]:items-start min-[480px]:justify-between">
                        <div className="min-w-0 flex-1">
                          <div className="font-bold text-[14px] text-slate-900 break-words">{report.testName}</div>
                          <div className="text-[12px] text-slate-500 break-words">
                            {report.category} · {report.orderedBy} · {report.orderedAt} · ₹{report.amount}
                          </div>
                          <div className="mt-1">{statusBadge(report)}</div>
                        </div>
                        <button
                          onClick={() => toggle(report.id)}
                          aria-expanded={expanded}
                          className="w-full min-[480px]:w-auto shrink-0 inline-flex items-center justify-center gap-1 min-h-[44px] px-3 text-center rounded-lg border border-[#0E8C7C] text-[#0B6B5E] text-[12px] font-extrabold hover:bg-teal-50"
                        >
                          <span className="min-w-0 break-words">{t.viewReport || 'View Report'}</span>
                          <ChevronRight className={`w-4 h-4 shrink-0 transition-transform ${expanded ? 'rotate-90' : ''}`} />
                        </button>
                      </div>
                      {expanded && details(report)}
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </>
      )}

      {/* Lab Helpdesk Contact */}
      <div className="bg-white border border-slate-100 shadow-sm rounded-2xl p-3.5 sm:p-4 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#0B6B5E]">{t.labHelpdesk}</div>
          <div className="text-[15px] font-extrabold text-slate-900 mt-0.5">{CLINIC_INFO.labHelpdesk}</div>
          <div className="text-[12px] text-slate-500">7:30 AM – 8:00 PM (Mon–Sat)</div>
        </div>
        <a
          href={`tel:${CLINIC_INFO.labHelpdesk.replace(/\s/g, '')}`}
          className="w-11 h-11 min-h-[44px] rounded-full bg-[#0E8C7C] hover:bg-[#0B6B5E] text-white flex items-center justify-center shadow-sm shrink-0"
          aria-label="Call Lab Helpdesk"
        >
          <PhoneCall className="w-5 h-5" />
        </a>
      </div>
    </div>
  );
}
