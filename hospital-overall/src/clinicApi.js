import { CLINIC_CONFIG } from './seedData';

// Clean persistence & API abstraction layer.
// Currently backed by localStorage (with cross-tab storage event sync).
// Swap these functions with Supabase PostgreSQL + Realtime calls later.

const STORAGE_KEY = 'hospital_clinic_state_v1';
const AUTH_KEY = 'hospital_clinic_auth_v1';

// Optional local demo sync (see repo-root sync-server.mjs).
// Patient (5175) and Hospital (5174) are different origins, so their
// localStorage is separate; this relay shares the clinic state document.
// If the server is not running, everything silently stays local-only.
const SYNC_URL = 'http://localhost:5199/state';
let syncRev = 0;
let pushTimer = null;
let suppressNextPush = false;

function queuePush(state) {
  if (suppressNextPush) {
    suppressNextPush = false;
    return;
  }
  clearTimeout(pushTimer);
  pushTimer = setTimeout(() => {
    fetch(SYNC_URL, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ state }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (j && typeof j.rev === 'number') syncRev = j.rev;
      })
      .catch(() => {
        // sync server offline — localStorage remains the source of truth
      });
  }, 300);
}

export const clinicApi = {
  loadState() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  saveState(state) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors in restricted browsers
    }
    queuePush(state);
  },

  // Poll the demo sync server; calls onRemote(state) when another
  // app/tab pushed a newer revision. Returns a cleanup function.
  startStateSync(onRemote) {
    let stopped = false;
    const poll = async () => {
      try {
        const r = await fetch(SYNC_URL);
        if (!r.ok) return;
        const j = await r.json();
        if (!stopped && j.state && typeof j.rev === 'number' && j.rev !== syncRev) {
          syncRev = j.rev;
          suppressNextPush = true;
          onRemote(j.state);
        }
      } catch {
        // offline — ignore
      }
    };
    poll();
    const timer = setInterval(poll, 3000);
    return () => {
      stopped = true;
      clearInterval(timer);
    };
  },

  clearState() {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  },

  loadSession() {
    try {
      const raw = window.localStorage.getItem(AUTH_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  saveSession(user) {
    try {
      if (user) {
        window.localStorage.setItem(AUTH_KEY, JSON.stringify(user));
      } else {
        window.localStorage.removeItem(AUTH_KEY);
      }
    } catch {
      // ignore
    }
  },

  // Utility: export array of objects as downloadable CSV
  exportCsv(filename, rows) {
    if (!rows || !rows.length) return;
    const headers = Object.keys(rows[0]);
    const escape = (val) => {
      const s = String(val ?? '');
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const csv = [
      headers.join(','),
      ...rows.map((r) => headers.map((h) => escape(r[h])).join(',')),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  },

  getStorageKey() {
    return STORAGE_KEY;
  },

  // Super Admin clinic config stub (seedData CLINIC_CONFIG).
  // Replace with a Super Admin DB table read when migrating to Supabase.
  getClinicConfig() {
    return { ...CLINIC_CONFIG };
  },
};
