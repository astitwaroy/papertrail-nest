import type { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { AppModule } from '../src/app.module.js';

// Each test starts the real server with fresh sample data in memory.
let app: INestApplication;
let url: string;

beforeEach(async () => {
  process.env.DB_FILE = ':memory:';
  app = await NestFactory.create(AppModule, { logger: false });
  await app.listen(0); // 0 means any free port
  url = await app.getUrl();
});
afterEach(() => app.close());

async function post(path: string, body?: object) {
  const response = await fetch(url + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return { status: response.status, body: await response.json() };
}

test('a move is saved with who made it, and cannot be made twice', async () => {
  const move = { action: 'next', to: 'DOCS_CHECKED', changedBy: 'Ravi' };
  const first = await post('/api/orders/PT-1003/move', move);
  expect(first.body.order.stage).toBe('DOCS_CHECKED');
  expect(first.body.history).toMatchObject([
    { change: 'RECEIVED to DOCS_CHECKED', changedBy: 'Ravi' },
  ]);
  expect((await post('/api/orders/PT-1003/move', move)).status).toBe(409);
});

test('the server rejects bad moves and changes nothing', async () => {
  const path = '/api/orders/PT-1003/move';
  expect((await post(path, { action: 'next', to: 'ISSUED', changedBy: 'Ravi' })).status).toBe(409);
  expect((await post(path, { action: 'hold', reason: ' ', changedBy: 'Ravi' })).status).toBe(409);
  expect((await post(path, { action: 'next', to: 'DOCS_CHECKED' })).status).toBe(400); // no name
  expect((await post(path)).status).toBe(400); // no body
  expect((await post('/api/orders/PT-9/move', { action: 'resume', changedBy: 'R' })).status).toBe(404);

  const after = await (await fetch(`${url}/api/orders/PT-1003`)).json();
  expect(after.order.stage).toBe('RECEIVED');
  expect(after.history).toEqual([]);
});
test('customers see only their reference and a message, never the hold reason', async () => {
  const paused = await post('/api/track', { reference: 'PT-1004', email: 'lucas.pereira@example.com' });
  expect(Object.keys(paused.body)).toEqual(['reference', 'message']);
  expect(paused.body.message).not.toContain('Passport');
});

test('tracking ignores case and spaces, and never says which detail was wrong', async () => {
  const untidy = { reference: ' pt-1003', email: 'MEI.tanaka@example.com ' };
  expect((await post('/api/track', untidy)).body.reference).toBe('PT-1003');

  const wrongEmail = await post('/api/track', { reference: 'PT-1003', email: 'x@example.com' });
  const wrongReference = await post('/api/track', { reference: 'PT-9', email: 'x@example.com' });
  expect(wrongEmail.status).toBe(404);
  expect(wrongEmail).toEqual(wrongReference);
});