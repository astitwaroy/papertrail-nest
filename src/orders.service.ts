import { Injectable, NotFoundException } from '@nestjs/common';
import { TODAY } from './config.js';
import { openDatabase } from './db.js';
import { dueDate, timing, type Order } from './rules.js';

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
}

/** An order as the pages receive it. */
export type OrderView = ReturnType<OrdersService['list']>[number];