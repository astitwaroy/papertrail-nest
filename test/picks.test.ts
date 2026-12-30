import { expect, test } from 'vitest';
import type { OrderView } from '../src/orders.service.js';
import { pickTen } from '../src/picks.js';
import { addWorkingDays } from '../src/rules.js';

const TODAY = '2027-01-11';

const order = (changes: Partial<OrderView>): OrderView => ({
  reference: 'PT-1',
  customerName: 'Test',
  email: 'test@example.com',
  service: 'APOSTILLE',
  receivedOn: '2027-01-08',
  stage: 'RECEIVED',
  stageSince: '2027-01-08',
  neededBy: null,
  heldFrom: null,
  holdReason: null,
  dueOn: '2027-01-19',
  timing: 'ON_TRACK',
  duplicates: [],
  ...changes,
});

const picked = (...orders: OrderView[]) => pickTen(orders, TODAY).map((o) => o.reference);

test('picks the 10 earliest deadlines out of 40', () => {
  const orders = Array.from({ length: 40 }, (_, i) =>
    order({ reference: `PT-${i}`, dueOn: addWorkingDays('2027-01-01', 40 - i) }),
  );
  expect(picked(...orders)).toEqual(
    [39, 38, 37, 36, 35, 34, 33, 32, 31, 30].map((i) => `PT-${i}`),
  );
});

test("uses the customer's date only when it is earlier than ours", () => {
  const sooner = order({ reference: 'SOONER', neededBy: '2027-01-14' });
  const later = order({ reference: 'LATER', dueOn: '2027-01-15', neededBy: '2027-01-29' });
  expect(picked(later, sooner)).toEqual(['SOONER', 'LATER']);
});

test('leaves out orders that work today would not help', () => {
  expect(
    picked(
      order({ reference: 'DONE', stage: 'DELIVERED' }),
      order({ reference: 'HELD', stage: 'ON_HOLD', heldFrom: 'RECEIVED', holdReason: 'Bad scan' }),
      order({ reference: 'WAITING', stage: 'SUBMITTED' }),
      order({ reference: 'HELD-NO-REASON', stage: 'ON_HOLD', heldFrom: 'RECEIVED' }),
      order({ reference: 'CHASE', stage: 'SUBMITTED', dueOn: '2027-01-12' }),
    ),
  ).toEqual(['CHASE', 'HELD-NO-REASON']);
});