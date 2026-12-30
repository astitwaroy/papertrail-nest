

export const STAGES = ['RECEIVED', 'DOCS_CHECKED', 'SUBMITTED', 'ISSUED', 'DELIVERED'];
export const TARGET_DAYS = { POLICE_CERT: 10, APOSTILLE: 7, FINGERPRINT: 3 };

export type Order = {
  reference: string;
  customerName: string;
  email: string;
  service: keyof typeof TARGET_DAYS;
  receivedOn: string;
  stage: string;
  stageSince: string;
  neededBy: string | null;
  heldFrom: string | null;
  holdReason: string | null;
};

/** Day 1 is the first Monday-to-Friday day after `date`. */
export function addWorkingDays(date: string, days: number): string {
  const day = new Date(date); // a date without a time is read as UTC, so use the UTC methods
  while (days > 0) {
    day.setUTCDate(day.getUTCDate() + 1);
    const isWeekend = day.getUTCDay() === 0 || day.getUTCDay() === 6;
    if (!isWeekend) days--;
  }
  return day.toISOString().slice(0, 10);
}

export function dueDate(order: Order): string {
  return addWorkingDays(order.receivedOn, TARGET_DAYS[order.service]);
}

/** A hold does not stop the clock: the customer is still waiting. */
export function timing(order: Order, today: string) {
  if (order.stage === 'DELIVERED') return 'DELIVERED';
  if (dueDate(order) < today) return 'LATE';
  if (dueDate(order) <= addWorkingDays(today, 2)) return 'AT_RISK';
  return 'ON_TRACK';
}

export type Move =
  | { action: 'next'; to: string }
  | { action: 'hold'; reason: string }
  | { action: 'resume' };

/** Returns the order's new stage fields, or throws an Error saying why the move isn't allowed. */
export function applyMove(order: Order, move: Move) {
  const onHold = order.stage === 'ON_HOLD';

  if (move.action === 'resume') {
    if (!onHold) throw new Error('This order is not on hold.');
    return { stage: order.heldFrom!, heldFrom: null, holdReason: null };
  }

  if (onHold) throw new Error('This order is on hold. Take it off hold first.');
  if (order.stage === 'DELIVERED') throw new Error('This order is already delivered.');

  if (move.action === 'hold') {
    if (!move.reason) throw new Error('A hold needs a reason.');
    return { stage: 'ON_HOLD', heldFrom: order.stage, holdReason: move.reason };
  }

  const next = STAGES[STAGES.indexOf(order.stage) + 1];
  if (move.to !== next) throw new Error(`The next stage for this order is ${next}.`);
  return { stage: next, heldFrom: null, holdReason: null };
}