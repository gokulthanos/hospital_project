// Clean persistence & API abstraction layer.
// Currently backed by localStorage (with cross-tab storage event sync).
// Swap these functions with Supabase PostgreSQL + Realtime calls later.

const STORAGE_KEY = 'ordinens_clinic_state_v1';
const AUTH_KEY = 'ordinens_clinic_auth_v1';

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
};
