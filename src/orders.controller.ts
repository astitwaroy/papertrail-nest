import { BadRequestException, Body, Controller, Get, Param, Post } from '@nestjs/common';
import { TODAY } from './config.js';
import { OrdersService } from './orders.service.js';
import { pickTen } from './picks.js';
import type { Move } from './rules.js';

/** Anything that isn't text becomes "", so the checks below reject it. */
const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

@Controller('api/orders')
export class OrdersController {
  constructor(private orders: OrdersService) {}

  @Get()
  list() {
    return this.orders.list();
  }

  // This must stay above ':reference', or Nest would look for an order called "picks".
  @Get('picks')
  picks() {
    return pickTen(this.orders.list(), TODAY);
  }

  @Get(':reference')
  get(@Param('reference') reference: string) {
    return { order: this.orders.get(reference), history: this.orders.history(reference) };
  }

  @Post(':reference/move')
  move(@Param('reference') reference: string, @Body() body: Record<string, unknown> = {}) {
    const changedBy = text(body.changedBy);
    if (!changedBy) throw new BadRequestException('Enter your name.');

    let move: Move;
    if (body.action === 'next') move = { action: 'next', to: text(body.to) };
    else if (body.action === 'hold') move = { action: 'hold', reason: text(body.reason) };
    else if (body.action === 'resume') move = { action: 'resume' };
    else throw new BadRequestException('The action must be next, hold or resume.');

    this.orders.move(reference, move, changedBy);
    return this.get(reference);
  }
}