import type { OrderView } from './orders.service.js';
import { addWorkingDays, STAGES } from './rules.js';

/** The earlier of our due date and the date the customer needs it. */
const deadline = (order: OrderView) =>
  order.neededBy && order.neededBy < order.dueOn ? order.neededBy : order.dueOn;

/** False for orders where working on them today wouldn't help. */
function canHelpToday(order: OrderView, today: string) {
  if (order.stage === 'DELIVERED') return false;
  // A known problem is being waited on. With no reason recorded, someone must find out why.
  if (order.stage === 'ON_HOLD') return order.holdReason === null;
  // A submitted order can only be chased, which is worth it once the deadline is close.
  if (order.stage === 'SUBMITTED') return deadline(order) <= addWorkingDays(today, 2);
  return true;
}

/** The 10 orders to work on first: earliest deadline, then most stages left. */
export function pickTen(orders: OrderView[], today: string) {
  const stagesDone = (order: OrderView) => STAGES.indexOf(order.heldFrom ?? order.stage);
  return orders
    .filter((order) => canHelpToday(order, today))
    .sort((a, b) => deadline(a).localeCompare(deadline(b)) || stagesDone(a) - stagesDone(b))
    .slice(0, 10)
    .map((order) => ({ ...order, deadline: deadline(order) }));
}