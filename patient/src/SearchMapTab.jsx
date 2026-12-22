import React, { useEffect, useState } from 'react';
import {
  MapPin,
  Search,
  Star,
  Clock,
  ExternalLink,
  ArrowLeft,
  Navigation,
  Stethoscope,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { useClinic } from './ClinicContext';
import ClinicMap from './ClinicMap';

export default function SearchMapTab({
  t,
  lang,
  preselectClinicId,
  preselectDoctorId,
  onClearPreselect,
  onJoinedQueue,
}) {
  const { clinics, patientProfile, updatePatientProfile, joinPatientQueue, showToast } = useClinic();
  const [query, setQuery] = useState('');
  const [selectedClinicId, setSelectedClinicId] = useState(null);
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

  const renderMap = () => (
    <div className="relative">
      <ClinicMap
        clinics={nearbyClinics}
        selectedClinicId={selectedClinicId}
        onSelect={setSelectedClinicId}
        userLocation={userCoords}
      />
      <div className="absolute top-3 left-3 z-[1000] bg-white/95 px-3 py-1 rounded-full text-[11px] font-bold text-slate-700 shadow-sm pointer-events-none">
        Registered clinics near you · OpenStreetMap
      </div>
    </div>
  );


  return (
    <div className="p-4 sm:p-6 space-y-5">
      {/* Page Title & Area Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 leading-tight">
            {t.findClinic}
          </h1>
          <div className="flex items-center gap-1.5 text-sm text-slate-600 mt-1 flex-wrap">
            <MapPin className="w-4 h-4 text-[#059669] shrink-0" />
            <span>{t.detectedArea}:</span>
            {editingArea ? (
              <div className="flex items-center gap-1.5">
                <input
                  value={areaDraft}
                  onChange={(e) => setAreaDraft(e.target.value)}
                  className="w-32 px-2 py-1 text-xs border border-[#059669] rounded-lg bg-white"
                />
                <button
                  onClick={handleSaveArea}
                  className="text-xs font-bold text-white bg-[#059669] px-2.5 py-1 rounded-lg"
                >
                  Save
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-slate-900">{patientProfile.area}, CBE</span>
                <button
                  onClick={() => {
                    setAreaDraft(patientProfile.area);
                    setEditingArea(true);
                  }}
                  className="text-[#059669] font-extrabold underline ml-1 text-xs"
                >
                  [{t.change}]
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full pl-11 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-2xl shadow-sm focus:outline-none focus:ring-2 focus:ring-[#059669]"
          />
        </div>
      </div>

      {/* Location permission / manual search */}
      <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 px-4 py-3 text-sm text-slate-700 flex flex-wrap items-center gap-2">
        <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
        {locationState === 'granted' ? (
          <span>
            Showing registered clinics within 30 km of your current location ({nearbyClinics.length} found).
          </span>
        ) : locationState === 'denied' ? (
          <span>
            Location access was denied. showing registered clinics near{' '}
            <strong>{patientProfile.area}</strong> — use the search bar or{' '}
            <button onClick={() => { setAreaDraft(patientProfile.area); setEditingArea(true); }} className="text-emerald-700 font-bold underline">
              enter your area manually
            </button>
            , or{' '}
            <button onClick={requestLocation} className="text-emerald-700 font-bold underline">
              try again
            </button>
            .
          </span>
        ) : (
          <span>
            Locating you… showing registered clinics within 30 km. You can also search by clinic name or area above.
          </span>
        )}
      </div>

      {/* Responsive Split Two-Column Layout on Desktop (Map left, List/Details right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-6 lg:sticky lg:top-20">{renderMap()}</div>

        <div className="lg:col-span-6 space-y-3.5">
          {selectedClinic ? (
            <>
              <button
                onClick={() => setSelectedClinicId(null)}
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#059669] bg-teal-50 px-3.5 py-2 rounded-full"
              >
                <ArrowLeft className="w-4 h-4" />
                {t.backToMap}
              </button>

              <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-xl font-extrabold text-slate-900">
                      {lang === 'ta' ? selectedClinic.nameTa : selectedClinic.name}
                    </h2>
                    <p className="text-sm text-slate-600 mt-1 flex items-start gap-1.5">
                      <MapPin className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                      {selectedClinic.address}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-800 text-sm font-extrabold px-2.5 py-1 rounded-xl shrink-0">
                    <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                    {selectedClinic.rating}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2 text-xs">
                  <span className="bg-teal-50 text-[#059669] font-bold px-3 py-1.5 rounded-full">
                    ~{selectedClinic.waitMins} {t.minWait} ({selectedClinic.waitRange})
                  </span>
                  <span className="bg-slate-100 text-slate-700 font-semibold px-3 py-1.5 rounded-full">
                    {selectedClinic.distanceKm} km · {selectedClinic.travelMins} min drive
                  </span>
                </div>

                <a
                  href={selectedClinic.mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl border border-slate-300 text-sm font-bold text-slate-800 hover:bg-slate-50"
                >
                  <Navigation className="w-4 h-4 text-[#059669]" />
                  {t.openInMaps}
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              <div className="space-y-3">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 px-1">
                  Doctors ({selectedClinic.doctors.length})
                </h3>
                {selectedClinic.doctors.map((doc) => (
                  <div
                    key={doc.name}
                    className={`bg-white rounded-3xl border p-4 shadow-sm space-y-3.5 ${
                      highlightDoctorId && doc.id === highlightDoctorId
                        ? 'border-emerald-500 ring-2 ring-emerald-200'
                        : 'border-slate-200'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-teal-50 text-[#059669] flex items-center justify-center shrink-0">
                        <Stethoscope className="w-6 h-6" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-extrabold text-base text-slate-900">
                          {doc.name}
                          {highlightDoctorId && doc.id === highlightDoctorId && (
                            <span className="ml-2 align-middle text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                              Your previous doctor
                            </span>
                          )}
                        </div>
                        <div className="text-sm text-[#059669] font-semibold">
                          {lang === 'ta' ? doc.specialtyTa : doc.specialty} · {doc.exp}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-600 mt-1 flex-wrap">
                          <span>Fee ₹{doc.fee}</span>
                          <span>·</span>
                          <span>{doc.queueCount} ahead</span>
                          <span>·</span>
                          <span
                            className={
                              doc.status === 'On Time'
                                ? 'text-emerald-700 font-bold'
                                : 'text-amber-700 font-bold'
                            }
                          >
                            {doc.status}
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        joinPatientQueue(selectedClinic, doc);
                        onJoinedQueue();
                      }}
                      className="w-full bg-[#059669] hover:bg-[#047857] text-white font-extrabold text-sm py-3.5 rounded-2xl shadow-sm transition-colors"
                    >
                      {t.joinLiveQueue}
                    </button>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <>
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 px-0.5">
                <Sparkles className="w-4 h-4 text-[#059669]" />
                {t.nearbyClinics} ({filteredClinics.length})
              </h2>

              {filteredClinics.map((clinic) => (
                <button
                  key={clinic.id}
                  onClick={() => setSelectedClinicId(clinic.id)}
                  className="w-full text-left bg-white rounded-3xl border border-slate-200 hover:border-[#059669] hover:shadow-md hover:-translate-y-0.5 p-4 shadow-sm transition-all space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h3 className="font-extrabold text-base text-slate-900 truncate">
                          {lang === 'ta' ? clinic.nameTa : clinic.name}
                        </h3>
                        {clinic.isPilot && (
                          <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0" />
                        )}
                      </div>
                      <p className="text-sm text-slate-600 mt-0.5">
                        {lang === 'ta' ? clinic.areaTa : clinic.area} · {clinic.distanceKm} km
                      </p>
                    </div>
                    <div
                      className={`text-center px-3 py-1.5 rounded-2xl shrink-0 ${
                        clinic.waitMins <= 15
                          ? 'bg-teal-50 text-[#059669]'
                          : clinic.waitMins <= 25
                          ? 'bg-amber-50 text-amber-800'
                          : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      <div className="text-base font-extrabold leading-none">{clinic.waitMins}m</div>
                      <div className="text-[10px] font-bold uppercase mt-0.5">Wait</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-0.5">
                    <div className="flex items-center gap-1.5 text-slate-600">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span className="font-bold text-slate-900">{clinic.rating}</span>
                      <span>({clinic.reviews})</span>
                      <span>·</span>
                      <span>₹{clinic.fee}</span>
                    </div>
                    <span className="font-extrabold text-[#059669]">View Doctors →</span>
                  </div>
                </button>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
