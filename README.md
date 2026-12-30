# PaperTrail

A small order tracker: pages for the operations team and a status page for customers.
Built with TypeScript, NestJS, React and SQLite.

## Run it

You need Node 22.13 or newer.

```bash
npm install
npm test
npm start
```

- Operations team: http://localhost:3000
- Customers: http://localhost:3000/track (try `PT-1004` with `lucas.pereira@example.com`)

The first start creates `papertrail.db` from `orders.json`. To reset it, stop the app and delete
`papertrail.db`. To change "today", edit `TODAY` in `src/config.ts`. Node may warn that SQLite is
experimental, which is harmless.

## Choices I made

- **A hold doesn't stop the clock.** The customer is still waiting, so an order on hold can be late.
- **Late and at risk use our target date only.** The customer's `neededBy` date is shown as a note and
  used in the "Work on these first" list.
- **A delivered order is never late,** even if it was delivered after its due date (PT-1005).
- **A move names the stage it goes to,** so a double click can't move an order twice.
- **Coming off hold** sets `stageSince` to today.
- **History** starts empty, because the sample data doesn't say who made earlier changes.
- **PT-1003:** the email has capitals and a space, so emails are tidied on loading and on lookup.
- **PT-1006:** it arrived on a Saturday, so day 1 is Monday.
- **PT-1007 and PT-1008:** they look like the same order. I flag them for a person to check.
- **PT-1009:** it's on hold with no reason. I show that and don't invent one. New holds need a reason.
- **Customers don't see** hold reasons, staff names, history, late labels or possible duplicates. A
  wrong reference and a wrong email get the same answer, so nobody can find out which orders exist.

## Part 2: which 10 orders?

**How it picks:** the operations page starts with up to 10 orders to work on. They're ranked by our due
date or the date the customer needs the document, whichever is earlier, because missing either one lets
the customer down. If two match, the order with more stages left goes first.

It leaves out orders where her time wouldn't help today: orders on hold for a known reason, and
submitted orders not due within 2 working days. An order on hold with no reason stays in, because
someone needs to find out why.

**Where it picks badly:** if an authority is slow, very late submitted orders fill the list every
morning, even if she chased them yesterday. They push out orders she could still deliver on time.

**What I'd ask her:**

- Is it better to finish an order that's already late, or save one that's about to be?
- How often is it worth chasing a submitted order?
- Who follows up orders on hold?

## The tool that was new to me: NestJS

- **How I learned it:** I had never used NestJS before. I spent about 3 hours reading about the stack
  online and asking AI questions, then learned the rest by building this app one commit at a time.
- **What confused me:** where `orders` comes from in `OrdersController`. The controller uses it but never
  creates it. Nest creates the `OrdersService` and passes it to the constructor, because it's listed
  under `providers` in `app.module.ts`.

## How I used AI

I used Claude heavily. It suggested the design and wrote the code, the tests and a draft of this README.
I added the code commit by commit and ran it myself.

- **What I checked:** I worked out PT-1006's due date by hand. It arrived on Saturday 2 January, so day 1
  is Monday 4 January and day 10 is Friday 15 January, which matches the app. I also ran the tests and
  tried the filters, moves, holds and customer page in the browser.
- **One thing it got wrong:** an earlier draft used the `better-sqlite3` package, which failed to install
  on a fresh clone because it needed a C++ compiler. It was replaced with Node's built-in SQLite.

## Unfinished, and what I'd do next

- There's no login, so anyone who can open the app can see and change orders.
- The customer page doesn't limit repeated guesses.
- A missing hold reason can only be fixed by taking the order off hold and putting it back on.
- The React pages have no automated tests.

I'd add staff login first, then record when an order was last chased so the list can skip it.

**Time spent:** about 3 hours studying the stack, then about 45-60 minutes adding, running and checking the code.