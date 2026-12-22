// Indian mobile helpers used by every phone input in both apps.
// Rule: country code +91 is fixed; national number is exactly 10 digits
// (mobile numbers start 6-9). Stored/displayed as "+91 XXXXX XXXXX".

export function phoneDigits(input) {
  let d = String(input || '').replace(/\D/g, '');
  // Strip a leading country code or trunk 0 when over-length
  if (d.length > 10 && d.startsWith('91')) d = d.slice(2);
  if (d.length > 10 && d.startsWith('0')) d = d.slice(1);
  return d.slice(0, 10);
}

export function isValidIndianMobile(input) {
  return /^[6-9]\d{9}$/.test(phoneDigits(input));
}

export function formatIndianPhone(input) {
  const d = phoneDigits(input);
  if (!d) return '';
  return d.length > 5 ? `+91 ${d.slice(0, 5)} ${d.slice(5)}` : `+91 ${d}`;
}

export function isValidEmail(input) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(input || '').trim());
}

export function digitsOnly(input, maxLength = 4) {
  return String(input || '').replace(/\D/g, '').slice(0, maxLength);
}
