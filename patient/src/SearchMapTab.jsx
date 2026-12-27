import React, { useEffect, useState } from 'react';
import {
  MapPin,
  Search,
  Star,
  ExternalLink,
  ArrowLeft,
  Navigation,
  Check,
  Heart,
  Clock,
} from 'lucide-react';
import { useClinic } from './ClinicContext';
import ClinicMap from './ClinicMap';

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

  // Screen 2 ("Join Live Clinic Queue"): pick one doctor + short reason note.
  const [inJoinView, setInJoinView] = useState(false);
  const [selectedDoctorId, setSelectedDoctorId] = useState(null);
  const [reason, setReason] = useState('');

  useEffect(() => {
    if (preselectClinicId) {
      setSelectedClinicId(preselectClinicId);
      setSelectedDoctorId(preselectDoctorId || null);
      setInJoinView(true);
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

  useEffect(() => {
    if (selectedClinic && !selectedClinic.doctors?.some((d) => d.id === selectedDoctorId)) {
      setSelectedDoctorId(selectedClinic.doctors?.[0]?.id || null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedClinicId]);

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
      ? 'bg-teal-50 text-[#0B6B5E]'
      : waitMins <= 25
      ? 'bg-amber-50 text-[#D97706]'
      : 'bg-rose-50 text-rose-700';

  const selectClinic = (id) => {
    setSelectedClinicId(id);
    setInJoinView(false);
  };

  // List-row tap goes straight to Page 2 (Clinic Details & Join Queue).
  const openClinicDetails = (id) => {
    setSelectedClinicId(id);
    setInJoinView(true);
  };

  // Page 2 is a full screen on mobile — jump back to the top when it opens.
  useEffect(() => {
    if (inJoinView) window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [inJoinView]);

  const selectedDoctor =
    selectedClinic?.doctors?.find((d) => d.id === selectedDoctorId) || null;

  const handleJoin = () => {
    if (!selectedClinic || !selectedDoctor) return;
    joinPatientQueue(selectedClinic, selectedDoctor, reason);
    setInJoinView(false);
    setReason('');
    onJoinedQueue();
  };

  return (
    <div className="flex flex-col w-full min-w-0 lg:grid lg:grid-cols-12 lg:gap-5 lg:max-w-5xl lg:mx-auto lg:p-5">
      {/* ── Top half: live map with floating search + clinic card ─────── */}
      <section
        className={`relative overflow-hidden bg-slate-100 lg:col-span-7 lg:rounded-3xl lg:border lg:border-slate-100 lg:shadow-sm lg:sticky lg:top-[124px] lg:self-start lg:h-[calc(100dvh-150px)] lg:min-h-[480px] ${
          inJoinView ? 'hidden lg:block' : selectedClinic ? 'h-[46dvh] min-h-[300px] sm:h-[48dvh] sm:min-h-[340px]' : 'h-[54dvh] min-h-[340px] sm:h-[54dvh] sm:min-h-[340px]'
        }`}
      >
        <ClinicMap
          clinics={nearbyClinics}
          selectedClinicId={selectedClinicId}
          onSelect={selectClinic}
          userLocation={userCoords}
        />

        {/* Floating search pill + live badge (Screen 1) */}
        <div className="absolute top-3 left-3 right-3 z-[1000] flex items-start gap-2">
          <div className="relative flex-1 min-w-0 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              aria-label={t.searchPlaceholder}
              className="w-full min-h-[44px] pl-10 pr-4 py-2.5 text-[15px] bg-white text-slate-900 border border-transparent rounded-full shadow-md focus:outline-none focus:ring-2 focus:ring-[#0E8C7C]"
            />
          </div>
          <span className="shrink-0 inline-flex items-center gap-1.5 bg-white/95 px-2.5 py-1.5 rounded-full text-[11px] font-bold text-slate-700 shadow-sm mt-1">
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
            {t.liveQueueMap || 'Live Queue Map'}
          </span>
        </div>

        {locationState === 'granted' && !selectedClinic && (
          <div className="absolute top-[68px] left-3 z-[1000] max-w-[calc(100%-8.5rem)] truncate bg-white/95 px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-bold text-slate-700 shadow-sm pointer-events-none">
            {nearbyClinics.length} registered clinics within 30 km
          </div>
        )}

        {/* Detected-area pill — hidden while the clinic card is showing so
            the two don't overlap on small phones. */}
        {!selectedClinic && (
          <div className="absolute bottom-4 left-3 right-3 sm:right-auto z-[1000] min-w-0">
            {editingArea ? (
              <div className="flex flex-wrap items-center gap-2 bg-white rounded-full shadow-lg border border-slate-100 p-1.5 pl-4">
                <span className="w-2.5 h-2.5 rounded-full bg-[#0E8C7C] shrink-0" />
                <input
                  value={areaDraft}
                  onChange={(e) => setAreaDraft(e.target.value)}
                  autoFocus
                  className="flex-1 min-w-[120px] max-w-44 min-h-[44px] px-1 text-base font-semibold text-slate-900 bg-transparent focus:outline-none"
                  aria-label={t.detectedArea}
                />
                <button
                  onClick={handleSaveArea}
                  className="min-h-[44px] text-sm font-bold text-white bg-[#0E8C7C] px-4 rounded-full shrink-0"
                >
                  Save
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 bg-white rounded-full shadow-lg border border-slate-100 py-1.5 pl-4 pr-1.5 min-h-[48px] min-w-0">
                <span className="w-2.5 h-2.5 rounded-full bg-[#0E8C7C] shrink-0" />
                <span className="text-sm text-slate-500 shrink-0">{t.detectedArea}:</span>
                <span className="text-sm font-bold text-slate-900 truncate">
                  {patientProfile.area}, CBE
                </span>
                <button
                  onClick={startEditArea}
                  className="min-h-[44px] px-3.5 rounded-full text-sm font-extrabold text-[#0B6B5E] hover:bg-teal-50 shrink-0"
                >
                  [{t.change}]
                </button>
              </div>
            )}
          </div>
        )}

        {/* Selected-clinic card overlaid at the bottom of the map (Screen 1) */}
        {selectedClinic && !inJoinView && (
          <div className="absolute bottom-3 left-3 right-3 z-[1000] bg-white rounded-2xl shadow-[0_8px_28px_rgba(15,23,42,0.18)] p-3 sm:p-3.5 animate-page">
            <div className="flex items-start justify-between gap-3">
              <div className="font-extrabold text-sm text-slate-900 break-words min-w-0">
                {lang === 'ta' ? selectedClinic.nameTa : selectedClinic.name}
                <span className="font-semibold text-slate-500">
                  {' '}— {lang === 'ta' ? selectedClinic.doctors?.[0]?.specialtyTa : selectedClinic.doctors?.[0]?.specialty}
                </span>
              </div>
              <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-800 text-[11px] font-extrabold px-2 py-0.5 rounded-lg shrink-0 border border-amber-100">
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                {selectedClinic.rating}
              </span>
            </div>
            <p className="text-[11px] text-slate-600 mt-0.5">
              {selectedClinic.distanceKm} km away · {selectedClinic.travelMins} min · {selectedClinic.area}
            </p>
            <p className="text-[11px] text-slate-600 mt-0.5 break-words">
              Available Doctors: {selectedClinic.doctors.map((d) => d.name.replace('Dr. ', 'Dr. ')).join(', ')}
            </p>
            <p className="text-[11px] text-slate-700 mt-0.5 flex items-center gap-1.5 flex-wrap">
              <Clock className="w-4 h-4 text-[#0E8C7C] shrink-0" />
              <span>
                Queue: {(selectedClinic.doctors || []).reduce((n, d) => n + (d.queueCount || 0), 0)} {t.peopleWaiting || 'people waiting'} |{' '}
                {t.estWait || 'Est. wait'} ~{selectedClinic.waitMins} mins
              </span>
              <span className="inline-flex items-center gap-1 text-[#0B6B5E] font-bold">
                <span className="w-2 h-2 rounded-full bg-[#0E8C7C]" />
                {t.openNow || 'Open Now'}
              </span>
            </p>
            <button
              onClick={() => setInJoinView(true)}
              className="mt-2.5 w-full min-h-[42px] sm:min-h-[48px] bg-[#0E8C7C] hover:bg-[#0B6B5E] text-white font-extrabold text-xs sm:text-sm tracking-wide px-4 py-2.5 rounded-xl shadow-sm transition-colors"
            >
              {t.joinViewDetails || 'JOIN LIVE QUEUE / VIEW DETAILS'}
            </button>
          </div>
        )}
      </section>

      {/* ── Bottom half: list sheet / Join Queue (Screen 2) ───────────── */}
      <section
        className={
          inJoinView && selectedClinic
            ? 'relative z-10 flex-1 min-w-0 px-3 pt-3 sm:pt-4 pb-8 sm:px-4 max-w-xl w-full mx-auto lg:col-span-5 lg:p-0 lg:max-w-none lg:mx-0'
            : 'relative z-10 -mt-5 flex-1 min-w-0 rounded-t-3xl bg-[#EEF3F2] px-3 pt-3 sm:pt-4 pb-8 sm:px-4 lg:col-span-5 lg:mt-0 lg:rounded-none lg:bg-transparent lg:shadow-none lg:p-0'
        }
      >
        <h1 className="sr-only">{t.findClinic}</h1>

        {locationState === 'denied' && (
          <p className="text-sm text-slate-500 mb-3">
            Location access was denied. Showing registered clinics near{' '}
            <strong>{patientProfile.area}</strong> —{' '}
            <button onClick={startEditArea} className="text-[#0B6B5E] font-bold underline">
              enter your area manually
            </button>{' '}
            or{' '}
            <button onClick={requestLocation} className="text-[#0B6B5E] font-bold underline">
              try again
            </button>
            .
          </p>
        )}

        {inJoinView && selectedClinic ? (
          /* ── Screen 2: Join Live Clinic Queue ──────────────────────── */
          <div className="space-y-3 sm:space-y-4 animate-page lg:bg-transparent">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setInJoinView(false)}
                className="inline-flex items-center justify-center w-11 h-11 min-h-[44px] text-slate-700 bg-white border border-slate-200 px-0 rounded-full shrink-0 shadow-sm"
                aria-label={t.backToMap}
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h2 className="text-[16px] font-extrabold text-slate-900">
                {t.joinQueueTitle || 'Join Live Clinic Queue'}
              </h2>
            </div>

            <div className="bg-white rounded-2xl border border-teal-100 shadow-sm px-3.5 py-2.5 sm:px-4 sm:py-3">
              <div className="flex items-start justify-between gap-3">
                <div className="font-bold text-sm text-slate-900 break-words min-w-0">
                  {lang === 'ta' ? selectedClinic.nameTa : selectedClinic.name} — Coimbatore
                </div>
                <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-800 text-[11px] font-extrabold px-2 py-0.5 rounded-lg shrink-0 border border-amber-100">
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                  {selectedClinic.rating}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 flex items-start gap-1.5 mt-0.5">
                <MapPin className="w-4 h-4 text-[#0E8C7C] shrink-0 mt-0.5" />
                <span className="break-words">{selectedClinic.address} · {selectedClinic.distanceKm} km · ~{selectedClinic.waitMins} min wait</span>
              </p>
              <a
                href={selectedClinic.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] font-bold text-[#0B6B5E] hover:underline"
              >
                <Navigation className="w-4 h-4 shrink-0" />
                {t.getDirections}
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </a>
            </div>

            <div className="space-y-2.5" role="radiogroup" aria-label={t.joinQueueTitle || 'Doctors'}>
              {selectedClinic.doctors.map((doc) => {
                const active = doc.id === selectedDoctorId;
                return (
                  <button
                    key={doc.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setSelectedDoctorId(doc.id)}
                    className={`w-full text-left bg-white rounded-2xl border-2 p-3 sm:p-3.5 shadow-sm flex items-start gap-3 transition-all ${
                      active ? 'border-[#0E8C7C] bg-teal-50/60' : 'border-slate-100 hover:border-teal-200'
                    }`}
                  >
                    <span className="w-8 h-8 rounded-full bg-teal-50 text-[#0B6B5E] text-xs font-extrabold flex items-center justify-center shrink-0">
                      {clinicInitials(doc.name.replace(/^Dr\.\s*/, ''))}
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className="block font-extrabold text-sm text-slate-900 break-words">
                        {doc.name}
                        {preselectDoctorId === doc.id && (
                          <span className="ml-2 inline-block align-middle text-[10px] font-bold bg-white text-[#0B6B5E] border border-teal-200 px-2 py-0.5 rounded-full">
                            {t.yourPreviousDoctor || 'Your previous doctor'}
                          </span>
                        )}
                      </span>
                      <span className="block text-[11px] text-slate-500">
                        {lang === 'ta' ? doc.specialtyTa : doc.specialty} · {doc.exp} · Fee ₹{doc.fee}
                      </span>
                      <span className="flex items-center gap-1.5 text-[11px] text-slate-600 mt-0.5 flex-wrap">
                        <span className={`w-2 h-2 rounded-full shrink-0 ${doc.status === 'On Time' ? 'bg-[#0E8C7C]' : 'bg-amber-500'}`} />
                        <span>
                          Wait ~{selectedClinic.waitMins} mins | {doc.queueCount} ahead | {doc.status}
                        </span>
                      </span>
                    </span>
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 border-2 ${
                        active ? 'bg-[#0E8C7C] border-[#0E8C7C] text-white' : 'border-slate-300 text-transparent'
                      }`}
                    >
                      <Check className="w-4 h-4" />
                    </span>
                  </button>
                );
              })}
            </div>

            <div>
              <label htmlFor="reason-for-visit" className="block text-[13px] font-bold text-slate-800 mb-1">
                {t.reasonForVisit || 'Reason for Visit (Short note)'}
              </label>
              <textarea
                id="reason-for-visit"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder={t.reasonPlaceholder || 'e.g. Fever for 3 days, body ache, cough'}
                rows={3}
                className="w-full px-3.5 py-2.5 text-base bg-white text-slate-900 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0E8C7C] resize-y"
              />
            </div>

            <button
              onClick={handleJoin}
              disabled={!selectedDoctor}
              className="w-full min-h-[46px] sm:min-h-[52px] bg-[#0E8C7C] hover:bg-[#0B6B5E] disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-extrabold text-[13px] sm:text-sm tracking-wide px-4 py-2.5 rounded-xl shadow-sm transition-colors"
            >
              {t.joinWithEta || 'JOIN LIVE QUEUE (Token & ETA)'}
            </button>
          </div>
        ) : (
          /* ── Clinic list ───────────────────────────────────────────── */
          <div>
            <h2 className="text-[13px] font-bold text-slate-700 px-0.5">
              {t.nearbyClinics} ({filteredClinics.length})
            </h2>

            {filteredClinics.length === 0 ? (
              <p className="text-base text-slate-400 px-0.5 pt-3">No clinics match your search.</p>
            ) : (
              <div className="space-y-2.5 mt-3">
                {filteredClinics.map((clinic) => {
                  const saved = savedIds.includes(clinic.id);
                  const active = clinic.id === selectedClinicId;
                  return (
                    <div
                      key={clinic.id}
                      className={`flex items-stretch gap-1 bg-white rounded-2xl border shadow-sm p-2 ${
                        active ? 'border-[#0E8C7C]' : 'border-slate-100'
                      }`}
                    >
                      <button
                        onClick={() => openClinicDetails(clinic.id)}
                        className="flex flex-1 min-w-0 items-center gap-2.5 px-2 py-1 text-left min-h-[48px]"
                        aria-pressed={active}
                      >
                        <span className="w-8 h-8 rounded-full bg-teal-50 text-[#0B6B5E] flex items-center justify-center shrink-0">
                          <Clock className="w-4 h-4" />
                        </span>
                        <span className="flex-1 min-w-0">
                          <span className="font-extrabold text-[13px] text-slate-900 truncate block">
                            {lang === 'ta' ? clinic.nameTa : clinic.name}
                          </span>
                          <span className="block text-[11px] text-slate-500 break-words mt-0.5">
                            {lang === 'ta' ? clinic.areaTa : clinic.area} · {clinic.distanceKm} km · ★ {clinic.rating}
                          </span>
                          <span className="block text-[11px] text-slate-400 truncate">
                            {clinic.doctors.map((d) => d.name).join(', ')}
                          </span>
                        </span>
                      </button>

                      <span className={`self-center text-center px-2 py-1 rounded-xl shrink-0 ${waitPillCls(clinic.waitMins)}`}>
                        <span className="block text-xs font-extrabold leading-none">{clinic.waitMins}m</span>
                        <span className="block text-[9px] font-bold uppercase mt-0.5">{t.minWait}</span>
                      </span>

                      <button
                        onClick={() => toggleSaved(clinic.id)}
                        aria-pressed={saved}
                        aria-label={saved ? `Remove ${clinic.name} from saved` : `Save ${clinic.name}`}
                        className="min-w-[44px] min-h-[48px] flex items-center justify-center rounded-full shrink-0"
                      >
                        <Heart
                          className={`w-5 h-5 transition-colors ${
                            saved ? 'fill-rose-500 text-rose-500' : 'text-slate-300'
                          }`}
                        />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

      </section>
    </div>
  );
}
