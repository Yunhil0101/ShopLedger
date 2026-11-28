# ShopLedger

## Stack

- Node.js with CommonJS, Express 4 (`^4.17.1`), and `body-parser` (`^1.19.0`).
- Plain HTML, CSS, and JavaScript in `public/`, with persistent state in `data/db.json`.

## Module map

- `server.js` serves the browser UI, mounts routers under `/api`, and serves printable invoices. `config.js` holds shop and application settings.
- `routes/products.js` serves the catalog and active coupons. `routes/orders.js` lists, retrieves, places, and cancels orders.
- `routes/customers.js` serves Khata accounts and records settlements. `routes/reports.js` serves dashboard data, GST reconciliation, cart previews, and admin export.
- `lib/inventory.js`, `lib/orders.js`, and `lib/ledger.js` handle stock, orders, and customer credit.
- `lib/pricing.js`, `lib/coupons.js`, and `lib/tax.js` calculate checkout totals, discounts, and GST.
- `lib/invoice.js` calculates and renders invoices. `lib/reports.js` builds summaries and reconciles invoice figures with saved orders.
- `lib/dates.js` handles dates and fiscal years. `lib/store.js` reads and writes the JSON store and maintains the audit log.

## Commands

- Start from the repository root with `node server.js` or `npm start`.
- Run tests from the repository root with `node --test`. The `npm test` script is a failing placeholder.

## Rules

1. Write characterization tests before changing behaviour.
2. Change only the module the ticket is about.
3. Tests must never read or write `data/db.json`.
4. Add no dependencies.
