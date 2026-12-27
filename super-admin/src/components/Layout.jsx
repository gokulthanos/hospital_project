import React, { useState } from 'react'
import {
  LayoutDashboard, Building2, CalendarClock, Wallet, MessageSquareText,
  ShieldCheck, Settings, Bell, CircleHelp, Search, LogOut, Menu, X, Landmark, Plus,
} from 'lucide-react'
import { NAV_ITEMS, useSuperAdmin } from '../context/SuperAdminContext.jsx'

const ICONS = {
  overview: LayoutDashboard, hospitals: Building2, plans: CalendarClock,
  finance: Wallet, whatsapp: MessageSquareText, dpdp: ShieldCheck, settings: Settings,
}

function Sidebar({ mobileOpen, onClose }) {
  const { view, navigate, signOut, settings, summary } = useSuperAdmin()
  const cls = mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
  return (
    <>
      {mobileOpen && <button aria-label="Close navigation" className="fixed inset-0 bg-slate-950/50 z-40 lg:hidden" onClick={onClose} />}
      <aside className={`fixed lg:sticky top-0 z-50 h-dvh w-[264px] shrink-0 bg-[#0F172A] text-white flex flex-col transition-transform ${cls}`}>
        <div className="px-5 pt-5 pb-4 border-b border-white/10 flex items-start gap-3">
          <span className="p-2.5 rounded-2xl bg-royal shrink-0"><Landmark className="w-5 h-5 text-white" /></span>
          <div className="min-w-0 flex-1">
            <p className="font-extrabold tracking-wide leading-tight">ORDINENS TECH</p>
            <p className="text-[11px] text-slate-400 font-semibold">Office Super Admin</p>
          </div>
          <button className="lg:hidden p-1.5 rounded-lg hover:bg-white/10" onClick={onClose} aria-label="Close menu"><X className="w-5 h-5" /></button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {NAV_ITEMS.filter((item) => !item.hidden).map((item) => {
            const Icon = ICONS[item.id]
            const active = view === item.id
            return (
              <React.Fragment key={item.id}>
                <button onClick={() => { navigate(item.id); onClose() }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-left transition ${active ? 'bg-[#1E40AF] text-white shadow-lg shadow-blue-950/40' : 'text-slate-300 hover:bg-white/5 hover:text-white'}`}>
                  <Icon className="w-[18px] h-[18px] shrink-0" />
                  <span className="flex-1 truncate">{item.label}</span>
                  {item.id === 'plans' && summary.expiringSoon.length > 0 && (
                    <span className="text-[10px] font-extrabold bg-amberbrand text-white rounded-full px-1.5 py-0.5">{summary.expiringSoon.length}</span>
                  )}
                </button>
                {item.id === 'overview' && (
                  <button
                    onClick={() => { navigate('add-hospital'); onClose() }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-left transition ${view === 'add-hospital' ? 'bg-[#1E40AF] text-white shadow-lg shadow-blue-950/40' : 'text-slate-300 hover:bg-white/5 hover:text-white'}`}>
                    <Plus className="w-[18px] h-[18px] shrink-0" />
                    <span className="flex-1 truncate">Add New Hospital</span>
                  </button>
                )}
              </React.Fragment>
            )
          })}

          <div className="mx-1 mt-6 rounded-2xl bg-white/5 border border-white/10 p-3.5 text-xs">
            <p className="font-bold text-slate-200">Coimbatore HQ</p>
            <p className="text-slate-400 mt-1 leading-relaxed">Office Admin Team<br />Platform region: Tamil Nadu</p>
            <p className="mt-2 text-teal-300 font-bold">{summary.activeCount} clinics live today</p>
          </div>
        </nav>

        <div className="px-4 py-4 border-t border-white/10">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-full bg-tealbrand flex items-center justify-center font-extrabold text-sm shrink-0">
              {(settings.adminName || 'S').slice(0, 1).toUpperCase()}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold truncate">{settings.adminName}</p>
              <p className="text-[11px] text-slate-400 truncate">Office Admin Team · Coimbatore HQ</p>
            </div>
            <button onClick={signOut} title="Sign out" aria-label="Sign out" className="p-2 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white">
              <LogOut className="w-[18px] h-[18px]" />
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}

function TopBar({ onMenu }) {
  const { view, globalQuery, setGlobalQuery, navigate, summary, showToast } = useSuperAdmin()
  const current = NAV_ITEMS.find((n) => n.id === view)
  const [region, setRegion] = useState('Coimbatore - Tamil Nadu')

  const onSearch = (v) => {
    setGlobalQuery(v)
    if (v.trim() && view !== 'overview' && view !== 'hospitals' && view !== 'finance' && view !== 'plans') {
      navigate('overview')
    }
  }

  return (
    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-slate-200">
      <div className="flex items-center gap-2 sm:gap-3 px-3 sm:px-5 py-3">
        <button className="lg:hidden p-2 -ml-1 rounded-lg hover:bg-slate-100" onClick={onMenu} aria-label="Open navigation"><Menu className="w-5 h-5" /></button>
        <div className="min-w-0 hidden sm:block">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 leading-none">Dashboard</p>
          <h1 className="font-extrabold text-slate-900 leading-tight truncate">{current ? current.breadcrumb : 'Platform Overview'}</h1>
        </div>

        <div className="relative flex-1 max-w-md mx-auto">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            value={globalQuery} onChange={(e) => onSearch(e.target.value)}
            placeholder="Search hospitals, clinics, invoices..."
            className="w-full rounded-full border border-slate-300 bg-slate-50 pl-9 pr-3 py-2 text-sm focus:border-tealbrand focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-100"
          />
        </div>

        <select value={region} onChange={(e) => { setRegion(e.target.value); showToast(`Region filter: ${e.target.value}`) }}
          className="hidden md:block rounded-full border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 focus:outline-none focus:border-tealbrand"
          aria-label="Region filter">
          <option>Coimbatore - Tamil Nadu</option>
          <option>Chennai - Tamil Nadu</option>
          <option>Madurai - Tamil Nadu</option>
          <option>All Regions</option>
        </select>

        <button onClick={() => navigate('add-hospital')}
          className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2.5 rounded-full bg-royal hover:bg-royal-dark text-white text-xs sm:text-sm font-extrabold shadow-md shadow-blue-200 shrink-0">
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Add New Hospital</span>
          <span className="sm:hidden">Add Hospital</span>
        </button>

        <button onClick={() => navigate('plans')} className="relative p-2.5 rounded-full hover:bg-slate-100" aria-label="Notifications">
          <Bell className="w-5 h-5 text-slate-600" />
          {summary.alertCount > 0 && (
            <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-extrabold flex items-center justify-center">{summary.alertCount}</span>
          )}
        </button>
        <button onClick={() => showToast('Help: use Overview filters, or open Settings for pricing & maintenance controls.')} className="p-2.5 rounded-full hover:bg-slate-100" aria-label="Help">
          <CircleHelp className="w-5 h-5 text-slate-600" />
        </button>
        <button onClick={() => navigate('settings')} className="w-9 h-9 rounded-full bg-royal text-white font-extrabold text-sm shrink-0 flex items-center justify-center" aria-label="Super Admin profile" title="Super Admin profile">
          SA
        </button>
      </div>
    </header>
  )
}

export default function Layout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { settings } = useSuperAdmin()
  return (
    <div className="min-h-dvh bg-[#F8FAFC] flex">
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar onMenu={() => setMobileOpen(true)} />
        {settings.maintenanceBanner && (
          <div className="bg-amber-50 border-b border-amber-200 text-amber-800 px-4 sm:px-6 py-2.5 text-xs sm:text-sm font-semibold text-center">
            Maintenance notice for all Hospital Admin dashboards: {settings.maintenanceMessage}
          </div>
        )}
        <main className="flex-1 px-3 sm:px-5 py-4 sm:py-6 max-w-[1440px] w-full mx-auto">{children}</main>
        <footer className="px-5 pb-5 text-center text-[11px] text-slate-400">
          ORDINENS TECH · Office Super Admin · Coimbatore HQ · Local demo store — connect Supabase via <span className="font-mono">src/superAdminApi.js</span>
        </footer>
      </div>
    </div>
  )
}
