import { test } from 'node:test';
import assert from 'node:assert/strict';
import { deriveMilestones, previousVisitsForPatient } from './milestones.js';

const entry = (over = {}) => ({
  token: '#99',
  doctorName: 'Dr. Test',
  status: 'waiting',
  is_near: false,
  ...over,
});

test('queue joined only: stage 1 done, stage 2 active', () => {
  const s = deriveMilestones(entry(), [], []);
  assert.equal(s[0].state, 'done');
  assert.equal(s[1].state, 'active');
  assert.equal(s[8].state, 'upcoming');
});

test('arrived + consulting: with-doctor active/done correctly', () => {
  const s = deriveMilestones(entry({ status: 'consulting', is_near: true }), [], []);
  assert.equal(s[1].state, 'done');
  assert.equal(s[2].state, 'done'); // With Doctor
  assert.equal(s[3].state, 'active'); // Consultation Completed is next
});

test('completed with paid collected prescription closes the visit', () => {
  const rx = { token: '#99', status: 'COLLECTED', paymentStatus: 'Paid', items: [{ name: 'X', qty: 1 }], testsOrdered: [] };
  const s = deriveMilestones(entry({ status: 'completed', is_near: true }), [rx], []);
  assert.equal(s[3].state, 'done');
  assert.equal(s[4].state, 'done');
  assert.equal(s[6].state, 'done');
  assert.equal(s[7].state, 'done');
  assert.equal(s[8].state, 'done');
});

test('no prescription is invented when doctor prescribed nothing', () => {
  const s = deriveMilestones(entry({ status: 'completed', is_near: true }), [], []);
  assert.notEqual(s[4].state, 'done'); // not invented; it is the next pending stage
  assert.match(s[4].note, /No prescription/);
});

test('previous visits filter by patient and exclude active token', () => {
  const queue = [
    entry({ id: '1', token: '#1', name: 'Vignesh K.', phone: '+91 98422 11409', status: 'completed' }),
    entry({ id: '2', token: '#2', name: 'Someone Else', phone: '+91 99999 99999', status: 'completed' }),
    entry({ id: '3', token: '#99', name: 'Vignesh K.', phone: '+91 98422 11409', status: 'waiting' }),
  ];
  const prev = previousVisitsForPatient(queue, { name: 'Vignesh K.', phone: '+91 98422 11409' }, '#99');
  assert.equal(prev.length, 1);
  assert.equal(prev[0].token, '#1');
});
