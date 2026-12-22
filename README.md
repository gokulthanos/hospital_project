# ORDINENS TECH — Hospital Queue & Care Platform (V1 Pilot, Coimbatore)

React + Tailwind CSS (`lucide-react`) web platform organized into **two source folders** inside `src/` (`src/hospital-overall/` and `src/patient/`) with **independent Vite entry points & build scripts** plus a combined preview mode.

## Commands

| Command | Description | Output / Port |
|---|---|---|
| `npm run dev` | Combined demo preview (with switcher bar) | `localhost:5173` |
| `npm run dev:hospital` | Standalone `hospital-overall/` Staff & Admin app | `localhost:5174/hospital.html` |
| `npm run dev:patient` | Standalone `patient/` Mobile + Desktop web app | `localhost:5175/patient.html` |
| `npm run build` | Build combined preview bundle | `dist/` |
| `npm run build:hospital` | Build standalone Staff & Admin bundle | `dist-hospital/` |
| `npm run build:patient` | Build standalone Patient bundle | `dist-patient/` |

## Structure

```text
src/
├── App.jsx                         # Combined demo router + switcher bar
├── ClinicContext.jsx               # Centralized localStorage-backed store + RBAC + CRUD
├── clinicApi.js                    # Persistence & CSV export abstraction (Supabase-ready)
├── seedData.js                     # Coimbatore mock data + staffAccounts + EN/தமிழ் strings
├── hospital-overall/               # APP 1: Staff & Admin Web App
│   ├── main.jsx                    # Standalone entry (hospital.html)
│   ├── StaffLoginPage.jsx          # Common login authenticating against live staffAccounts
│   ├── HospitalAdminDashboard.jsx  # /admin — Royal Blue (#1E40AF) dashboard & navigation
│   ├── AdminStaffManager.jsx       # Staff Directory + Admin-only User Accounts & Credentials
│   ├── AdminPatientDrawer.jsx      # Patient Registry right-side View / Edit slide-over drawer
│   ├── AdminDoctorManager.jsx      # Doctor Schedules Add / Edit / Delete (with validations)
│   ├── AdminBillingStats.jsx       # Detailed Billing & Statistics table + filters + CSV export
│   ├── DoctorInterface.jsx         # /doctor — Deep Navy + Teal consultation suite
│   ├── PharmacyCounterDashboard.jsx# /pharmacy — 3-column dispensing, GST billing & stock CRUD
│   └── HallTokenDisplay.jsx        # /hall-display — Full-screen TV waiting hall board
└── patient/                        # APP 2: Responsive Patient Web App
    ├── main.jsx                    # Standalone entry (patient.html)
    ├── PatientApp.jsx              # OTP entry, mobile 5-tab bottom bar & desktop top nav
    ├── SearchMapTab.jsx            # Split map/list on desktop, stacked on mobile
    ├── MyQueueTab.jsx              # Hero token card + 5-step milestone tracker
    ├── PrescriptionsTab.jsx        # Medicines (qty/dose/duration) + Lab Status
    ├── LabReportsTab.jsx           # Lab orders grid + Lab Helpdesk
    └── ProfileTab.jsx              # 2-col settings grid: EN/தமிழ், Alerts, Rebook, DPDP, Wipe
```

## Default Demo Staff Credentials

- **Hospital Admin:** `admin@cauveryclinic.in` / `admin`
- **Doctor:** `dr.rajesh@cauveryclinic.in` / `doc` (Dr. Rajesh Kumar)
- **Doctor 2:** `dr.priya@cauveryclinic.in` / `doc` (Dr. Priya Selvam)
- **Pharmacy Counter Admin:** `anbu@cauveryclinic.in` / `rx` (Anbu S.)

New accounts created or passwords reset under **Admin → Staff Directory → Staff User Accounts** take effect immediately on the login page.

---

## Current layout (post-restructure)

The two apps are **independent top-level apps in this single git repo** (the
`src/` combined-preview structure above is legacy documentation):

- `hospital-overall/` — Staff & Admin app. Run: `cd hospital-overall && npm install && npm run dev` (port 5174).
- `patient/` — Patient app. Run: `cd patient && npm install && npm run dev` (port 5175, Leaflet/OpenStreetMap clinic map).

### Optional local demo sync

The two apps are different origins, so browser `localStorage` is not shared.
To demo Patient ⇄ Hospital sync locally, also run (from repo root):

```bash
node sync-server.mjs   # http://localhost:5199, state in sync-data.json (gitignored)
```

Both apps push/pull clinic state through it when it is running, and work
standalone (localStorage only) when it is not. This is a demo relay, not a
production backend — replace `clinicApi.js` with the real API (Supabase-ready
by design) for production.

### Shared-code copies

`clinicApi.js`, `ClinicContext.jsx` and `seedData.js` exist in both apps
(each app must stay independently runnable). `clinicApi.js` has a sync
script — `hospital-overall` is the source of truth; after editing it, run:

```bash
node scripts/sync-clinic-api.mjs
```

`ClinicContext.jsx` / `seedData.js` copies have intentionally diverged
(Hospital-only lab/billing helpers, Patient-only map coordinates), so sync
those manually when a change is meant for both apps.

### Tests & demo flags

- Milestone logic tests: `node --test patient/src/milestones.test.mjs`
- Hide demo logins/OTP demo access: set `VITE_SHOW_DEMO=false` in the
  relevant app's `.env` (see `.env.example` pattern in `.gitignore`).
- Patient OTPs are generated per attempt and shown in a toast in demo
  mode (no SMS/email provider yet).
