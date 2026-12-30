import { Body, Controller, NotFoundException, Post } from '@nestjs/common';
import { cleanEmail } from './db.js';
import { OrdersService } from './orders.service.js';

const MESSAGES: Record<string, string> = {
  RECEIVED: "We've received your order. Next, we'll check your documents.",
  DOCS_CHECKED: "Your documents have been checked. Next, we'll submit your application.",
  SUBMITTED: "Your application has been submitted. We're waiting for your document to be issued.",
  ISSUED: "Your document has been issued. We're getting it to you.",
  DELIVERED: 'Your order has been delivered.',
  ON_HOLD: 'Your order is paused. Please contact us and quote your reference to find out what we need.',
};

@Controller('api/track')
export class TrackController {
  constructor(private orders: OrdersService) {}

  /** A POST, so the email stays out of web addresses. Sends only what a customer should see. */
  @Post()
  track(@Body() body: Record<string, unknown> = {}) {
    const reference = String(body.reference).trim().toUpperCase();
    const email = cleanEmail(String(body.email));
    const order = this.orders.list().find((o) => o.reference === reference && o.email === email);

    // The same answer for a wrong reference or email, so nobody can find out which orders exist.
    if (!order) throw new NotFoundException('No order matches that reference and email.');

    let message = MESSAGES[order.stage];
    if (order.stage !== 'ON_HOLD') {
      if (order.timing === 'LATE') message += " It's taking longer than planned, and we're sorry.";
      else if (order.stage !== 'DELIVERED') message += ` We aim to deliver it by ${order.dueOn}.`;
    }
    return { reference: order.reference, message };
  }
}