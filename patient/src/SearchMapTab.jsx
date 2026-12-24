import React, { useEffect, useState } from 'react';
import {
  MapPin,
  Search,
  Star,
  ExternalLink,
  ArrowLeft,
  Navigation,
  Stethoscope,
  CheckCircle2,
  Heart,
  Clock,
} from 'lucide-react';
import { useClinic } from './ClinicContext';
import ClinicMap from './ClinicMap';
import FollowUpReminder from './FollowUpReminder';

// Thumbnail gradients for the horizontal clinic strip (no clinic photos in
// seed data — initials on a calm teal/amber/slate tile stand in).
const THUMB_GRADIENTS = [
  'from-[#0F766E] to-[#115E59]',
  'from-[#0891B2] to-[#155E75]',
  'from-[#D97706] to-[#92400E]',
  'from-[#475569] to-[#1E293B]',
];

function clinicInitials(name) {
  return (name || '?')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
}

export default function SearchMapTab({
  t,
  lang,
  preselectClinicId,
  preselectDoctorId,
  onClearPreselect,
  onJoinedQueue,
  onRebook,
}) {
  const { clinics, patientProfile, updatePatientProfile, joinPatientQueue, showToast } = useClinic();
  const [query, setQuery] = useState('');
  const [selectedClinicId, setSelectedClinicId] = useState(null);
  const [savedIds, setSavedIds] = useState([]);
  const [editingArea, setEditingArea] = useState(false);
  const [areaDraft, setAreaDraft] = useState(patientProfile.area);
  // 'prompt' | 'granted' | 'denied' — browser geolocation permission state
  const [locationState, setLocationState] = useState('prompt');
  const [userCoords, setUserCoords] = useState(null);

  const [highlightDoctorId, setHighlightDoctorId] = useState(null);

  useEffect(() => {
    if (preselectClinicId) {
      setSelectedClinicId(preselectClinicId);
      if (preselectDoctorId) setHighlightDoctorId(preselectDoctorId);
      onClearPreselect?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preselectClinicId]);

  const requestLocation = () => {
    if (!navigator.geolocation) {
      setLocationState('denied');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocationState('granted');
        setUserCoords([pos.coords.latitude, pos.coords.longitude]);
      },
      () => setLocationState('denied'),
      { timeout: 8000 }
    );
  };

  useEffect(() => {
    requestLocation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedClinic = clinics.find((c) => c.id === selectedClinicId) || null;

  // Only registered platform clinics within 30 km (seed data carries distanceKm)
  const nearbyClinics = clinics.filter((c) => !c.distanceKm || c.distanceKm <= 30);

  const filteredClinics = nearbyClinics.filter(
    (c) =>
      c.name.toLowerCase().includes(query.toLowerCase()) ||
      c.area.toLowerCase().includes(query.toLowerCase()) ||
      c.tags.some((tag) => tag.toLowerCase().includes(query.toLowerCase())) ||
      c.doctors.some(
        (d) =>
          d.name.toLowerCase().includes(query.toLowerCase()) ||
          d.specialty.toLowerCase().includes(query.toLowerCase())
      )
  );

  const handleSaveArea = () => {
    if (areaDraft.trim()) {
      updatePatientProfile({ area: areaDraft.trim() });
      showToast(`Area updated to ${areaDraft.trim()}, Coimbatore`);
    }
    setEditingArea(false);
  };

  const startEditArea = () => {
    setAreaDraft(patientProfile.area);
    setEditingArea(true);
  };

  const toggleSaved = (clinicId) => {
    setSavedIds((prev) =>
      prev.includes(clinicId) ? prev.filter((id) => id !== clinicId) : [...prev, clinicId]
    );
  };

  const waitPillCls = (waitMins) =>
    waitMins <= 15
      ? 'bg-teal-50 text-[#0F766E]'
      : waitMins <= 25
      ? 'bg-amber-50 text-[#D97706]'
      : 'bg-rose-50 text-rose-700';

  const langButtonCls = (active) =>
    `min-h-[44px] min-w-[46px] px-3 rounded-full text-base leading-normal font-extrabold transition-all ${
      active ? 'bg-[#0F766E] text-white shadow-sm' : 'text-slate-500 hover:text-[#0F766E]'
    }`;

  return (
    <div className="flex flex-col w-full min-w-0 lg:grid lg:grid-cols-12 lg:gap-6 lg:max-w-5xl lg:mx-auto lg:p-6">
      {/* ── Top half: full-bleed live map ─────────────────────────────── */}
      <section
        className={`relative overflow-hidden bg-slate-100 lg:col-span-7 lg:rounded-3xl lg:border lg:border-slate-100 lg:shadow-sm lg:sticky lg:top-[124px] lg:self-start lg:h-[calc(100dvh-150px)] lg:min-h-[480px] ${
          selectedClinic ? 'h-[30dvh] min-h-[220px]' : 'h-[46dvh] min-h-[300px]'
        }`}
      >
        <ClinicMap
          clinics={nearbyClinics}
          selectedClinicId={selectedClinicId}
          onSelect={setSelectedClinicId}
          userLocation={userCoords}
        />

        {locationState === 'granted' && (
          <div className="absolute top-3 left-3 z-[1000] max-w-[calc(100%-8.5rem)] truncate bg-white/95 px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-bold text-slate-700 shadow-sm pointer-events-none">
            {nearbyClinics.length} registered clinics within 30 km
          </div>
        )}

        {/* Floating address bar at the bottom edge of the map */}
        <div className="absolute bottom-9 left-3 right-3 sm:right-auto z-[1000] min-w-0">
          {editingArea ? (
            <div className="flex flex-wrap items-center gap-2 bg-white rounded-full shadow-lg border border-slate-100 p-1.5 pl-4">
              <span className="w-2.5 h-2.5 rounded-full bg-[#0F766E] shrink-0" />
              <input
                value={areaDraft}
                onChange={(e) => setAreaDraft(e.target.value)}
                autoFocus
                className="flex-1 min-w-[120px] max-w-44 min-h-[44px] px-1 text-base font-semibold text-slate-900 bg-transparent focus:outline-none"
                aria-label={t.detectedArea}
              />
              <button
                onClick={handleSaveArea}
                className="min-h-[44px] text-sm font-bold text-white bg-[#0F766E] px-4 rounded-full shrink-0"
              >
                Save
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 bg-white rounded-full shadow-lg border border-slate-100 py-1.5 pl-4 pr-1.5 min-h-[52px] min-w-0">
              <span className="w-2.5 h-2.5 rounded-full bg-[#0F766E] shrink-0" />
              <span className="text-sm text-slate-500 shrink-0">{t.detectedArea}:</span>
              <span className="text-sm font-bold text-slate-900 truncate">
                {patientProfile.area}, CBE
              </span>
              <button
                onClick={startEditArea}
                className="min-h-[44px] px-3.5 rounded-full text-sm font-extrabold text-[#0F766E] hover:bg-teal-50 shrink-0"
              >
                [{t.change}]
              </button>
            </div>
          )}
        </div>
      </section>

      {/* ── Bottom half: rounded white sheet ──────────────────────────── */}
      <section className="relative z-10 -mt-6 flex-1 min-w-0 rounded-t-3xl bg-white shadow-[0_-10px_36px_rgba(15,23,42,0.14)] px-4 pt-4 pb-8 sm:px-5 lg:col-span-5 lg:mt-0 lg:rounded-3xl lg:shadow-sm lg:border lg:border-slate-100 lg:p-5">
        {/* Search pill + language toggle */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1 min-w-0">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              aria-label={t.searchPlaceholder}
              className="w-full min-h-[52px] pl-12 pr-4 py-3 text-base bg-[#F8FAFC] text-slate-900 border border-slate-200 rounded-full focus:outline-none focus:ring-2 focus:ring-[#0F766E] focus:bg-white"
            />
          </div>
          <div className="flex bg-slate-100 rounded-full p-1 shrink-0" role="group" aria-label={t.language}>
            <button
              type="button"
              onClick={() => updatePatientProfile({ language: 'en' })}
              aria-pressed={lang === 'en'}
              className={langButtonCls(lang === 'en')}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => updatePatientProfile({ language: 'ta' })}
              aria-pressed={lang === 'ta'}
              className={langButtonCls(lang === 'ta')}
            >
              த
            </button>
          </div>
        </div>

        <h1 className="sr-only">{t.findClinic}</h1>

        {locationState === 'denied' && (
          <p className="text-sm text-slate-500 mt-3">
            Location access was denied. Showing registered clinics near{' '}
            <strong>{patientProfile.area}</strong> —{' '}
            <button onClick={startEditArea} className="text-[#0F766E] font-bold underline">
              enter your area manually
            </button>{' '}
            or{' '}
            <button onClick={requestLocation} className="text-[#0F766E] font-bold underline">
              try again
            </button>
            .
          </p>
        )}

        {selectedClinic ? (
          /* ── Clinic details sub-view ─────────────────────────────── */
          <div className="pt-5 space-y-4 animate-page">
            <button
              onClick={() => setSelectedClinicId(null)}
              className="inline-flex items-center gap-1.5 min-h-[48px] text-base font-bold text-[#0F766E] bg-teal-50 px-4 rounded-full"
            >
              <ArrowLeft className="w-5 h-5 shrink-0" />
              {t.backToMap}
            </button>

            <div>
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-xl font-extrabold text-slate-900 break-words min-w-0">
                  {lang === 'ta' ? selectedClinic.nameTa : selectedClinic.name}
                </h2>
                <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-800 text-base font-extrabold px-2.5 py-1 rounded-xl shrink-0 border border-amber-100">
                  <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                  {selectedClinic.rating}
                </span>
              </div>
              <p className="text-base text-slate-600 mt-1 flex items-start gap-1.5">
                <MapPin className="w-5 h-5 text-[#0F766E] shrink-0 mt-0.5" />
                {selectedClinic.address}
              </p>
            </div>

            <div className="flex flex-wrap gap-2 text-sm">
              <span className="bg-teal-50 text-[#0F766E] font-bold px-3 py-1.5 rounded-full">
                ~{selectedClinic.waitMins} {t.minWait} ({selectedClinic.waitRange})
              </span>
              <span className="bg-slate-100 text-slate-700 font-semibold px-3 py-1.5 rounded-full">
                {selectedClinic.distanceKm} km · {selectedClinic.travelMins} min drive
              </span>
              <span className="inline-flex items-center gap-1.5 bg-teal-50 text-[#0F766E] font-bold px-3 py-1.5 rounded-full">
                <span className="w-2 h-2 rounded-full bg-[#0F766E]" />
                {t.openNow || 'Open Now'}
              </span>
            </div>

            <a
              href={selectedClinic.mapsUrl}
              target="_blank"
              rel="noreferrer"
              className="w-full min-h-[48px] flex items-center justify-center gap-2 px-4 py-3 rounded-2xl border border-slate-200 text-base font-bold text-slate-800 hover:bg-[#F8FAFC]"
            >
              <Navigation className="w-5 h-5 text-[#0F766E] shrink-0" />
              {t.getDirections}
              <ExternalLink className="w-4 h-4 shrink-0" />
            </a>

            <div className="space-y-3">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Doctors ({selectedClinic.doctors.length})
              </h3>
              {selectedClinic.doctors.map((doc) => (
                <section
                  key={doc.name}
                  className={`bg-white rounded-2xl border p-4 shadow-sm space-y-4 ${
                    highlightDoctorId && doc.id === highlightDoctorId
                      ? 'border-[#0F766E] ring-2 ring-teal-100'
                      : 'border-slate-100'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-teal-50 text-[#0F766E] flex items-center justify-center shrink-0">
                      <Stethoscope className="w-6 h-6" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-extrabold text-base text-slate-900 break-words">
                        {doc.name}
                        {highlightDoctorId && doc.id === highlightDoctorId && (
                          <span className="ml-1 sm:ml-2 inline-block align-middle text-[11px] font-bold bg-teal-50 text-[#0F766E] border border-teal-100 px-2 py-0.5 rounded-full">
                            {t.yourPreviousDoctor || 'Your previous doctor'}
                          </span>
                        )}
                      </div>
                      <div className="text-base text-[#0F766E] font-semibold">
                        {lang === 'ta' ? doc.specialtyTa : doc.specialty} · {doc.exp}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-slate-600 mt-1 flex-wrap">
                        <span>Fee ₹{doc.fee}</span>
                        <span>·</span>
                        <span>{doc.queueCount} ahead</span>
                        <span>·</span>
                        <span
                          className={
                            doc.status === 'On Time'
                              ? 'text-[#0F766E] font-bold'
                              : 'text-[#D97706] font-bold'
                          }
                        >
                          {doc.status}
                        </span>
                      </div>
                    </div>
                    <span className={`text-center px-2.5 py-1.5 rounded-xl shrink-0 ${waitPillCls(selectedClinic.waitMins)}`}>
                      <span className="block text-sm font-extrabold leading-none">{selectedClinic.waitMins}m</span>
                    </span>
                  </div>

                  <button
                    onClick={() => {
                      joinPatientQueue(selectedClinic, doc);
                      onJoinedQueue();
                    }}
                    className="w-full min-h-[48px] bg-[#0F766E] hover:bg-[#115E59] text-white font-extrabold text-base px-4 py-3.5 rounded-2xl shadow-sm transition-colors"
                  >
                    {t.joinLiveQueue}
                  </button>
                </section>
              ))}
            </div>
          </div>
        ) : (
          /* ── Clinic list + horizontal strip ──────────────────────── */
          <div className="pt-4">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 px-0.5">
              {t.nearbyClinics} ({filteredClinics.length})
            </h2>

            {filteredClinics.length === 0 ? (
              <p className="text-base text-slate-400 px-0.5 pt-3">No clinics match your search.</p>
            ) : (
              <>
                <div>
                  {filteredClinics.map((clinic) => {
                    const saved = savedIds.includes(clinic.id);
                    return (
                      <div
                        key={clinic.id}
                        className="flex items-center gap-1 border-b border-slate-50 last:border-b-0"
                      >
                        <button
                          onClick={() => setSelectedClinicId(clinic.id)}
                          className="flex flex-1 min-w-0 items-center gap-3 py-3 text-left min-h-[56px] rounded-xl"
                        >
                          <span className="w-10 h-10 rounded-full bg-teal-50 text-[#0F766E] flex items-center justify-center shrink-0">
                            <Clock className="w-5 h-5" />
                          </span>
                          <span className="flex-1 min-w-0">
                            <span className="flex items-center gap-1.5 min-w-0">
                              <span className="font-extrabold text-base text-slate-900 truncate">
                                {lang === 'ta' ? clinic.nameTa : clinic.name}
                              </span>
                              {clinic.isPilot && (
                                <CheckCircle2 className="w-5 h-5 text-[#0F766E] shrink-0" />
                              )}
                            </span>
                            <span className="block text-sm text-slate-500 break-words mt-0.5">
                              {lang === 'ta' ? clinic.areaTa : clinic.area} · {clinic.distanceKm} km
                            </span>
                          </span>
                        </button>

                        <span
                          className={`text-center px-2.5 py-1.5 rounded-xl shrink-0 ${waitPillCls(clinic.waitMins)}`}
                        >
                          <span className="block text-sm font-extrabold leading-none">{clinic.waitMins}m</span>
                          <span className="block text-[9px] font-bold uppercase mt-0.5">{t.minWait}</span>
                        </span>

                        <button
                          onClick={() => toggleSaved(clinic.id)}
                          aria-pressed={saved}
                          aria-label={saved ? `Remove ${clinic.name} from saved` : `Save ${clinic.name}`}
                          className="min-w-[48px] min-h-[48px] flex items-center justify-center rounded-full shrink-0"
                        >
                          <Heart
                            className={`w-6 h-6 transition-colors ${
                              saved ? 'fill-rose-500 text-rose-500' : 'text-slate-300'
                            }`}
                          />
                        </button>
                      </div>
                    );
                  })}
                </div>

                {/* Compact horizontal strip */}
                <div className="flex gap-3 overflow-x-auto pt-4 pb-2 -mx-4 px-4 sm:-mx-5 sm:px-5 lg:-mx-1 lg:px-1 snap-x">
                  {filteredClinics.map((clinic, i) => (
                    <button
                      key={clinic.id}
                      onClick={() => setSelectedClinicId(clinic.id)}
                      className="w-[148px] shrink-0 snap-start text-left"
                    >
                      <span
                        className={`relative flex h-20 items-center justify-center rounded-2xl bg-gradient-to-br ${THUMB_GRADIENTS[i % THUMB_GRADIENTS.length]} text-white shadow-sm overflow-hidden`}
                      >
                        <MapPin className="absolute right-2 top-2 w-4 h-4 text-white/70" />
                        <span className="text-2xl font-black tracking-wide">
                          {clinicInitials(lang === 'ta' ? clinic.nameTa : clinic.name)}
                        </span>
                        <span className={`absolute left-2 bottom-2 text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-white/95 ${waitPillCls(clinic.waitMins)}`}>
                          {clinic.waitMins}m wait
                        </span>
                      </span>
                      <span className="block font-bold text-sm text-slate-900 truncate mt-2">
                        {lang === 'ta' ? clinic.nameTa : clinic.name}
                      </span>
                      <span className="block text-xs text-slate-500 truncate">
                        {clinic.distanceKm} km · ★ {clinic.rating}
                      </span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* Doctor-set Next Visit notification — below the map and the
            clinic list/details, so the patient sees the exact date the
            doctor asked them to come back. Renders nothing until a
            consultation records a date. */}
        <div className="mt-5">
          <FollowUpReminder
            t={t}
            onRebook={onRebook}
            title={t.upcomingVisitReminder || 'Upcoming Visit Reminder'}
            showEmpty
          />
        </div>
      </section>
    </div>
  );
}
