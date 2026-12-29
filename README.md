# Shivtech Publications store

Online bookstore, checkout and admin for Shivtech Publications.

**Built with** Next.js 16 (App Router), TypeScript, PostgreSQL with Drizzle ORM, Tailwind CSS 4, Razorpay.

## Run it

Needs Node.js 22 and PostgreSQL 14 or newer.

```bash
npm install
cp .env.example .env          # fill in DATABASE_URL and SITE_URL
npm run db:migrate            # creates the tables
npm run db:seed               # loads the 22-book catalogue and homepage banners
npm run admin:create -- you@example.com "Your Name"   # prints a password
npm run dev                   # http://localhost:3000, admin at /admin
```

For production: `npm run build && npm start`, with the same variables set on the host. Run `npm run db:migrate` on each release.

## Settings

| Where | What |
| --- | --- |
| Server environment (`.env.example`) | Database, site address, Razorpay keys, email server. Never commit these. |
| Admin > Settings | Delivery fee and free delivery value (off by default), cash on delivery, contact details, top bar message, ERP portal links |
| Admin > Books, Banners | Prices, stock, covers, sample pages, homepage banners |
| `src/lib/catalogue.ts` | Series names, colours and text; classes; subjects |
| `src/lib/policies.ts` | Draft shipping, returns, privacy and terms text. Review before launch. |

### Razorpay

Set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` (test keys first). In the Razorpay dashboard add a webhook to `{SITE_URL}/api/razorpay/webhook` for `payment.captured` and `order.paid`, and put its secret in `RAZORPAY_WEBHOOK_SECRET`. Without keys, online payment is hidden.

## How it is organised

```
src/app/(shop)     store pages          src/app/admin     admin pages
src/app/actions    form actions         src/app/api       cart pricing, search, webhook
src/db             tables               src/lib           orders, payment, auth, catalogue
src/components     shared interface     scripts           migrate, seed, create admin
```

Rules worth keeping:

- The browser sends only book ids and quantities. Prices, delivery and stock are always worked out on the server (`src/lib/orders.ts`).
- Stock is taken when an order is placed. Unpaid online orders give it back after 45 minutes.
- An online order is confirmed only after Razorpay itself reports the payment as captured.
- Every admin page and action calls `requireAdmin()`.
- Shiva is always the official artwork from `public/mascot`. Do not redraw or recolour him.

## Tests

Use a separate, throwaway database: the tests place orders.

```bash
ADMIN_PASSWORD=admin-test-123 npm run admin:create -- admin@example.com Admin
npx playwright install chromium
npm run build && npm run test:e2e
```
