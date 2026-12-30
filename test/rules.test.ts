import { expect, test } from 'vitest';
import { addWorkingDays, applyMove, timing, type Order } from '../src/rules.js';

const TODAY = '2027-01-11'; // a Monday

// Fingerprinting has a target of 3 working days.
const order: Order = {
  reference: 'PT-1',
  customerName: 'Test',
  email: 'test@example.com',
  service: 'FINGERPRINT',
  receivedOn: '2027-01-08',
  stage: 'RECEIVED',
  stageSince: '2027-01-08',
  neededBy: null,
  heldFrom: null,
  holdReason: null,
};

test('working days skip weekends but not public holidays', () => {
  expect(addWorkingDays('2027-01-08', 3)).toBe('2027-01-13'); // Friday to Wednesday
  expect(addWorkingDays('2027-01-02', 1)).toBe('2027-01-04'); // Saturday to Monday
  expect(addWorkingDays('2026-12-24', 10)).toBe('2027-01-07'); // over 25 Dec and 1 Jan
});

test.each([
  ['2027-01-05', 'LATE'], // due Friday 8
  ['2027-01-06', 'AT_RISK'], // due today
  ['2027-01-08', 'AT_RISK'], // due in 2 working days
  ['2027-01-11', 'ON_TRACK'], // due in 3 working days
])('received %s is %s', (receivedOn, expected) => {
  expect(timing({ ...order, receivedOn }, TODAY)).toBe(expected);
});

test('a delivered order is never late, but an order on hold can be', () => {
  const old = { ...order, receivedOn: '2026-12-01' };
  expect(timing({ ...old, stage: 'DELIVERED' }, TODAY)).toBe('DELIVERED');
  expect(timing({ ...old, stage: 'ON_HOLD', heldFrom: 'RECEIVED' }, TODAY)).toBe('LATE');
});

test('an order moves one stage at a time', () => {
  expect(applyMove(order, { action: 'next', to: 'DOCS_CHECKED' }).stage).toBe('DOCS_CHECKED');
  expect(() => applyMove(order, { action: 'next', to: 'ISSUED' })).toThrow('next stage');
  const done = { ...order, stage: 'DELIVERED' };
  expect(() => applyMove(done, { action: 'next', to: 'RECEIVED' })).toThrow('already delivered');
});

test('a hold needs a reason and returns the order to the stage it left', () => {
  const submitted = { ...order, stage: 'SUBMITTED' };
  expect(() => applyMove(submitted, { action: 'hold', reason: '' })).toThrow('reason');

  const held = { ...submitted, ...applyMove(submitted, { action: 'hold', reason: 'Bad scan' }) };
  expect(() => applyMove(held, { action: 'next', to: 'ISSUED' })).toThrow('on hold');
  expect(() => applyMove(held, { action: 'hold', reason: 'Again' })).toThrow('on hold');
  expect(applyMove(held, { action: 'resume' }).stage).toBe('SUBMITTED');
});

test('a delivered order cannot go on hold, and only held orders can resume', () => {
  const done = { ...order, stage: 'DELIVERED' };
  expect(() => applyMove(done, { action: 'hold', reason: 'x' })).toThrow('already delivered');
  expect(() => applyMove(order, { action: 'resume' })).toThrow('not on hold');
});