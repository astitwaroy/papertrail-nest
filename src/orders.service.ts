import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { now, TODAY } from './config.js';
import { openDatabase } from './db.js';
import { applyMove, dueDate, timing, type Move, type Order } from './rules.js';

@Injectable()
export class OrdersService {
  private db = openDatabase(process.env.DB_FILE ?? 'papertrail.db');

  /** Every order with its due date and timing, earliest due date first. */
  list() {
    const orders = this.db.prepare('SELECT * FROM orders').all() as Order[];
    return orders
      .map((order) => ({
        ...order,
        dueOn: dueDate(order),
        timing: timing(order, TODAY),
        // Same customer, service and day: a person should check these.
        duplicates: orders
          .filter(
            (other) =>
              other.reference !== order.reference &&
              other.email === order.email &&
              other.service === order.service &&
              other.receivedOn === order.receivedOn,
          )
          .map((other) => other.reference),
      }))
      .sort((a, b) => a.dueOn.localeCompare(b.dueOn));
  }

  get(reference: string) {
    const order = this.list().find((o) => o.reference === reference);
    if (!order) throw new NotFoundException(`There is no order ${reference}.`);
    return order;
  }

  history(reference: string) {
    return this.db
      .prepare('SELECT * FROM history WHERE reference = ? ORDER BY id DESC')
      .all(reference) as HistoryEntry[];
  }

  /** Checks the move against the rules, then saves it together with a history entry. */
  move(reference: string, move: Move, changedBy: string) {
    const order = this.get(reference);
    let after;
    try {
      after = applyMove(order, move);
    } catch (error) {
      throw new ConflictException((error as Error).message);
    }

    const reason = after.holdReason ? ` (${after.holdReason})` : '';
    const change = `${order.stage} to ${after.stage}${reason}`;

    this.db.exec('BEGIN');
    try {
      this.db
        .prepare(
          `UPDATE orders SET stage = @stage, heldFrom = @heldFrom, holdReason = @holdReason,
           stageSince = @today WHERE reference = @reference`,
        )
        .run({ ...after, today: TODAY, reference });
      this.db
        .prepare('INSERT INTO history (reference, change, changedBy, changedAt) VALUES (?, ?, ?, ?)')
        .run(reference, change, changedBy, now());
      this.db.exec('COMMIT');
    } catch (error) {
      this.db.exec('ROLLBACK');
      throw error;
    }
  }
}

export type HistoryEntry = { id: number; change: string; changedBy: string; changedAt: string };

/** An order as the pages receive it. */
export type OrderView = ReturnType<OrdersService['list']>[number];