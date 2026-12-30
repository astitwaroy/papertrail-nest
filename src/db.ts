import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import type { Order } from './rules.js';

export const cleanEmail = (email: string) => email.trim().toLowerCase();

/** Opens the database. The first time, it creates the tables and loads the sample orders. */
export function openDatabase(file: string) {
  const db = new DatabaseSync(file);
  db.exec(`
    CREATE TABLE IF NOT EXISTS orders (
      reference TEXT PRIMARY KEY,
      customerName TEXT NOT NULL,
      email TEXT NOT NULL,
      service TEXT NOT NULL,
      receivedOn TEXT NOT NULL,
      stage TEXT NOT NULL,
      stageSince TEXT NOT NULL,
      neededBy TEXT,
      heldFrom TEXT,
      holdReason TEXT
    );
    CREATE TABLE IF NOT EXISTS history (
      id INTEGER PRIMARY KEY,
      reference TEXT NOT NULL REFERENCES orders (reference),
      change TEXT NOT NULL,
      changedBy TEXT NOT NULL,
      changedAt TEXT NOT NULL
    );
  `);

  if (!db.prepare('SELECT 1 FROM orders').get()) {
    const orders: Order[] = JSON.parse(readFileSync('orders.json', 'utf8'));
    const insert = db.prepare(`
      INSERT INTO orders VALUES (@reference, @customerName, @email, @service, @receivedOn,
        @stage, @stageSince, @neededBy, @heldFrom, @holdReason)
    `);
    for (const order of orders) insert.run({ ...order, email: cleanEmail(order.email) });
  }
  return db;
}