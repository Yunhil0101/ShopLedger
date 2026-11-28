# ShopLedger

## Stack

- Node.js with CommonJS, Express 4 (`^4.17.1`), and `body-parser` (`^1.19.0`).
- `server.js` serves plain HTML, CSS, and JavaScript from `public/` and mounts the routers under `/api`.
- `config.js` holds shop and application settings. The app persists state in `data/db.json`.

## Module map

- `routes/customers.js` lists Khata customers and recent settlements and records payments.
- `routes/orders.js` lists, fetches, places, and cancels orders.
- `routes/products.js` lists products with sellable stock and exposes active coupons.
- `routes/reports.js` serves dashboard and GST reconciliation data, cart previews, and admin export.
- `lib/coupons.js` normalizes and validates coupon codes and calculates discounts.
- `lib/dates.js` formats dates, normalizes date strings, and derives fiscal years.
- `lib/inventory.js` looks up products, checks sellable stock, updates stock or reservations, and summarizes inventory.
- `lib/invoice.js` computes invoice figures and renders printable GST invoice HTML.
- `lib/ledger.js` lists customer balances, charges and reverses Khata debits, and records settlements.
- `lib/orders.js` creates, retrieves, filters, and cancels orders.
- `lib/pricing.js` computes checkout totals using coupon discounts and per-line GST.
- `lib/reports.js` builds dashboard summaries and compares invoice figures with saved order figures.
- `lib/store.js` reads and writes the JSON data file synchronously and maintains the audit log.
- `lib/tax.js` resolves GST rates and splits GST into CGST and SGST.

## Commands

- Start the app with `node server.js` or `npm start`.
- Run tests with `node --test` from the repo root. The `npm test` script is a failing placeholder.

## Rules

1. Write characterization tests before changing behaviour.
2. Change only the module(s) the ticket is about.
3. Use in-memory data in tests. Tests must never read or write `data/db.json`.
4. Add no dependencies.
5. Make the smallest fix that works.

## Current ticket

The invoice total and GST breakdown do not match what the customer was billed.
Allowed files are `lib/invoice.js` and, only if truly needed, `lib/tax.js`.
