import { test } from 'node:test';
import assert from 'node:assert/strict';
import { deriveMilestones, previousVisitsForPatient, MILESTONE_LABELS } from './milestones.js';

const entry = (over = {}) => ({
  token: '#99',
  doctorName: 'Dr. Test',
  status: 'waiting',
  is_near: false,
  ...over,
});

test('removed stages 4, 6 and 8 are absent; 6 stages remain in order', () => {
  assert.deepEqual(MILESTONE_LABELS, [
    'Queue Joined',
    'Arrived at Hospital',
    'With Doctor',
    'Prescription Created',
    'Ready for Collection',
    'Visit Completed',
  ]);
  assert.ok(!MILESTONE_LABELS.some((l) => /payment/i.test(l)));
  assert.ok(!MILESTONE_LABELS.some((l) => /laboratory/i.test(l)));
  assert.ok(!MILESTONE_LABELS.includes('Consultation Completed'));
});

test('queue joined only: stage 1 done, stage 2 active', () => {
  const s = deriveMilestones(entry(), [], []);
  assert.equal(s.length, 6);
  assert.equal(s[0].state, 'done');
  assert.equal(s[1].state, 'active');
  assert.equal(s[5].state, 'upcoming');
});

test('arrived + consulting: with-doctor is the active stage', () => {
  const s = deriveMilestones(entry({ status: 'consulting', is_near: true }), [], []);
  assert.equal(s[1].state, 'done');
  assert.equal(s[2].state, 'active'); // With Doctor (current stage while consulting)
  assert.equal(s[3].state, 'upcoming'); // Prescription Created
});

test('completed with paid collected prescription closes the visit', () => {
  const rx = { token: '#99', status: 'COLLECTED', paymentStatus: 'Paid', items: [{ name: 'X', qty: 1 }], testsOrdered: [] };
  const s = deriveMilestones(entry({ status: 'completed', is_near: true }), [rx], []);
  assert.equal(s[3].state, 'done'); // Prescription Created
  assert.equal(s[4].state, 'done'); // Ready for Collection
  assert.equal(s[5].state, 'done'); // Visit Completed
});

test('no prescription is invented when doctor prescribed nothing', () => {
  const s = deriveMilestones(entry({ status: 'completed', is_near: true }), [], []);
  assert.notEqual(s[3].state, 'done'); // not invented; it is the next pending stage
  assert.match(s[3].note, /No prescription/);
});

test('is_near (On My Way) alone does NOT complete Arrived; desk_arrived does', () => {
  const onMyWay = deriveMilestones(entry({ is_near: true, desk_arrived: false }), [], []);
  assert.notEqual(onMyWay[1].state, 'done');
  assert.match(onMyWay[1].note, /waiting for desk confirmation/);
  const atDesk = deriveMilestones(entry({ is_near: true, desk_arrived: true, desk_arrived_at: '2026-12-22T10:05:00.000Z' }), [], []);
  assert.equal(atDesk[1].state, 'done');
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
