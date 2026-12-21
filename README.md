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
