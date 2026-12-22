import { test } from 'node:test';
import assert from 'node:assert/strict';
import { phoneDigits, isValidIndianMobile, formatIndianPhone, digitsOnly, isValidEmail } from './phone.js';

test('phoneDigits strips +91 / leading 0 and caps at 10 digits', () => {
  assert.equal(phoneDigits('+91 98422 11409'), '9842211409');
  assert.equal(phoneDigits('9198422114099'), '9842211409');
  assert.equal(phoneDigits('09842211409'), '9842211409');
  assert.equal(phoneDigits('98422'), '98422');
  assert.equal(phoneDigits(''), '');
});

test('isValidIndianMobile requires 10 digits starting 6-9', () => {
  assert.equal(isValidIndianMobile('+91 98422 11409'), true);
  assert.equal(isValidIndianMobile('9842211409'), true);
  assert.equal(isValidIndianMobile('1234567890'), false);
  assert.equal(isValidIndianMobile('98422'), false);
  assert.equal(isValidIndianMobile('98422114099'), true); // over-length trimmed then checked
});

test('formatIndianPhone renders +91 XXXXX XXXXX', () => {
  assert.equal(formatIndianPhone('9842211409'), '+91 98422 11409');
  assert.equal(formatIndianPhone('98422'), '+91 98422');
  assert.equal(formatIndianPhone(''), '');
});

test('digitsOnly keeps OTP numeric and capped', () => {
  assert.equal(digitsOnly('4a2b18xy9', 4), '4218');
  assert.equal(digitsOnly('abcdef'), '');
});

test('isValidEmail basic checks', () => {
  assert.equal(isValidEmail('patient@example.com'), true);
  assert.equal(isValidEmail('patient@'), false);
  assert.equal(isValidEmail('not-an-email'), false);
});
