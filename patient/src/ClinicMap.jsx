import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// FREE delivery-app style map — no API key, no billing:
//  - OpenStreetMap standard tiles as the default layer (no key ever;
//    CARTO was removed because it started serving "API key required"
//    tiles), with tile-error fallback to the satellite layer
//  - Free satellite layer toggle (Esri World Imagery)
//  - Wait-time pill markers, pulsing "you are here" dot
//  - Route line user -> selected clinic via free OSRM routing
//    (falls back to a dashed straight line when offline)
// Google Maps can be swapped in later if budget allows (needs
// Google Cloud billing + API key) — this component's API stays same.
const TILE_DEFS = {
  osm: {
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    options: { maxZoom: 19, attribution: '© OpenStreetMap contributors' },
  },
  satellite: {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    options: { maxZoom: 19, attribution: 'Tiles © Esri — Source: Esri, Maxar, Earthstar Geographics' },
  },
};

export default function ClinicMap({ clinics, selectedClinicId, onSelect, userLocation }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef([]);
  const routeRef = useRef(null);
  const baseLayerRef = useRef(null);
  const tileErrorsRef = useRef(0);
  const [layerMode, setLayerMode] = useState('map'); // 'map' | 'satellite'

  const addBaseLayer = (map, mode) => {
    if (baseLayerRef.current) map.removeLayer(baseLayerRef.current);
    const def = TILE_DEFS[mode] || TILE_DEFS.osm;
    const layer = L.tileLayer(def.url, def.options).addTo(map);
    layer.on('tileerror', () => {
      tileErrorsRef.current += 1;
      // Free-access safety net: if the current free tile source fails
      // repeatedly, automatically fall back to the other free source.
      if (tileErrorsRef.current > 5) {
        tileErrorsRef.current = 0;
        addBaseLayer(map, mode === 'osm' ? 'satellite' : 'osm');
      }
    });
    baseLayerRef.current = layer;
    return layer;
  };

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const center = userLocation || [11.02, 76.99];
    const map = L.map(containerRef.current, { zoomControl: false }).setView(center, 13);
    L.control.zoom({ position: 'bottomright' }).addTo(map);
    addBaseLayer(map, 'osm');
    mapRef.current = map;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Map / Satellite toggle
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    tileErrorsRef.current = 0;
    addBaseLayer(map, layerMode === 'satellite' ? 'satellite' : 'osm');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layerMode]);

  // Markers
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    markersRef.current.forEach((m) => map.removeLayer(m));
    markersRef.current = [];
    const bounds = [];

    if (userLocation) {
      const you = L.marker(userLocation, {
        icon: L.divIcon({
          className: '',
          html: '<div class="me-pin"><span class="me-pin-dot"></span></div>',
          iconSize: [36, 36],
          iconAnchor: [18, 18],
        }),
      })
        .addTo(map)
        .bindPopup('You are here')
        .bindTooltip('You are here', {
          permanent: true,
          direction: 'top',
          offset: [0, -22],
          opacity: 1,
          className: 'you-are-here-tip',
        });
      markersRef.current.push(you);
      const accuracy = L.circle(userLocation, {
        radius: 250,
        color: '#2563eb',
        weight: 1,
        fillColor: '#3b82f6',
        fillOpacity: 0.08,
      }).addTo(map);
      markersRef.current.push(accuracy);
      bounds.push(userLocation);
    }

    (clinics || []).forEach((clinic) => {
      if (clinic.lat == null || clinic.lng == null) return;
      const active = clinic.id === selectedClinicId;
      const marker = L.marker([clinic.lat, clinic.lng], {
        icon: L.divIcon({
          className: '',
          html: `<div class="clinic-pill${active ? ' clinic-pill-active' : ''}"><span class="clinic-pill-wait">${clinic.waitMins}m</span><span class="clinic-pill-name">${clinic.name.split(' ')[0]}</span></div>`,
          iconSize: [64, 30],
          iconAnchor: [32, 30],
        }),
      })
        .addTo(map)
        .bindPopup(
          `<b>${clinic.name}</b><br/>${clinic.distanceKm} km away · ~${clinic.waitMins} min wait<br/><span style="color:#0F766E;font-weight:700">Tap View Doctors below to join the queue</span>`
        );
      marker.on('click', () => onSelect?.(clinic.id));
      markersRef.current.push(marker);
      bounds.push([clinic.lat, clinic.lng]);
    });

    if (bounds.length && !selectedClinicId) map.fitBounds(bounds, { padding: [32, 32] });
  }, [clinics, selectedClinicId, userLocation, onSelect]);

  // Route: user -> selected clinic (OSRM; dashed fallback)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (routeRef.current) {
      map.removeLayer(routeRef.current);
      routeRef.current = null;
    }
    const clinic = (clinics || []).find((c) => c.id === selectedClinicId);
    if (!clinic || clinic.lat == null || !userLocation) {
      if (clinic && clinic.lat != null) map.setView([clinic.lat, clinic.lng], 14);
      return;
    }

    map.fitBounds([userLocation, [clinic.lat, clinic.lng]], { padding: [44, 44] });
    let cancelled = false;
    const [uLat, uLng] = userLocation;
    fetch(
      `https://router.project-osrm.org/route/v1/driving/${uLng},${uLat};${clinic.lng},${clinic.lat}?overview=full&geometries=geojson`
    )
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (cancelled) return;
        const coords = j?.routes?.[0]?.geometry?.coordinates;
        if (coords?.length) {
          const latlngs = coords.map(([lng, lat]) => [lat, lng]);
          routeRef.current = L.polyline(latlngs, {
            color: '#0F766E',
            weight: 5,
            opacity: 0.75,
            lineCap: 'round',
          }).addTo(map);
        } else {
          routeRef.current = L.polyline([userLocation, [clinic.lat, clinic.lng]], {
            color: '#94a3b8',
            weight: 3,
            dashArray: '6 8',
          }).addTo(map);
        }
      })
      .catch(() => {
        if (!cancelled) {
          routeRef.current = L.polyline([userLocation, [clinic.lat, clinic.lng]], {
            color: '#94a3b8',
            weight: 3,
            dashArray: '6 8',
          }).addTo(map);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [clinics, selectedClinicId, userLocation]);

  const locateMe = () => {
    const map = mapRef.current;
    if (!map) return;
    if (userLocation) {
      map.setView(userLocation, 15);
    } else {
      map.locate({ setView: true, maxZoom: 15 });
    }
  };

  return (
    <div className="relative h-full w-full">
      <div
        ref={containerRef}
        className="h-full w-full overflow-hidden z-0"
      />
      {/* Map / Satellite toggle (free layers) */}
      <div className="absolute top-3 right-3 z-[1000] flex bg-white rounded-full shadow-lg border border-teal-100 p-0.5">
        {[
          { id: 'map', label: 'Map' },
          { id: 'satellite', label: 'Satellite' },
        ].map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => setLayerMode(opt.id)}
            className={`min-h-[40px] px-3 py-1.5 rounded-full text-[11px] font-bold transition-all ${
              layerMode === opt.id ? 'bg-teal-600 text-white shadow-sm' : 'text-teal-800 hover:bg-teal-50'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={locateMe}
        className="absolute bottom-24 lg:bottom-20 right-3 z-[1000] inline-flex items-center gap-1.5 min-h-[44px] bg-white text-teal-800 text-xs font-bold px-3.5 py-2 rounded-full shadow-lg border border-teal-100 hover:bg-teal-50 active:scale-95 transition-all"
      >
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.2">
          <circle cx="12" cy="12" r="3.2" fill="currentColor" stroke="none" />
          <path d="M12 2v3M12 19v3M2 12h3M19 12h3" strokeLinecap="round" />
          <circle cx="12" cy="12" r="7.5" />
        </svg>
        Locate me
      </button>
    </div>
  );
}
