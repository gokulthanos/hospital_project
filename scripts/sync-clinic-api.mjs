// Keeps the two clinicApi.js copies in sync (they are duplicated because
// the apps must stay independent and use different localStorage keys).
// Source of truth: hospital-overall/src/clinicApi.js
// Run: node scripts/sync-clinic-api.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'hospital-overall', 'src', 'clinicApi.js');
const dst = path.join(root, 'patient', 'src', 'clinicApi.js');

let content = fs.readFileSync(src, 'utf8');
content = content
  .replaceAll('hospital_clinic_state_v1', 'patient_clinic_state_v1')
  .replaceAll('hospital_clinic_auth_v1', 'patient_clinic_auth_v1');

fs.writeFileSync(dst, content, 'utf8');
console.log(`synced ${src} -> ${dst} (storage keys adjusted for patient app)`);
