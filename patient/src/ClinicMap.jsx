import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Real map (OpenStreetMap tiles via Leaflet). Clinic markers come from
// each clinic's lat/lng in seedData; the blue dot is replaced by a green
// "you are here" marker when browser geolocation is granted.
export default function ClinicMap({ clinics, selectedClinicId, onSelect, userLocation }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef([]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const center = userLocation || [11.02, 76.99];
    const map = L.map(containerRef.current).setView(center, 12);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap contributors',
    }).addTo(map);
    mapRef.current = map;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    markersRef.current.forEach((m) => map.removeLayer(m));
    markersRef.current = [];
    const bounds = [];

    if (userLocation) {
      const you = L.circleMarker(userLocation, {
        radius: 8,
        color: '#047857',
        weight: 2,
        fillColor: '#059669',
        fillOpacity: 0.9,
      })
        .addTo(map)
        .bindPopup('You are here');
      markersRef.current.push(you);
      bounds.push(userLocation);
    }

    (clinics || []).forEach((clinic) => {
      if (clinic.lat == null || clinic.lng == null) return;
      const active = clinic.id === selectedClinicId;
      const marker = L.circleMarker([clinic.lat, clinic.lng], {
        radius: active ? 11 : 9,
        color: '#047857',
        weight: 2,
        fillColor: active ? '#059669' : '#ffffff',
        fillOpacity: 0.95,
      })
        .addTo(map)
        .bindPopup(
          `<b>${clinic.name}</b><br/>${clinic.distanceKm} km away · ~${clinic.waitMins} min wait`
        );
      marker.on('click', () => onSelect?.(clinic.id));
      markersRef.current.push(marker);
      bounds.push([clinic.lat, clinic.lng]);
    });

    if (bounds.length) map.fitBounds(bounds, { padding: [32, 32] });
  }, [clinics, selectedClinicId, userLocation, onSelect]);

  return (
    <div
      ref={containerRef}
      className="h-56 lg:h-[460px] w-full rounded-3xl overflow-hidden border border-emerald-100 shadow-inner z-0"
    />
  );
}
