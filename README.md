# Shivtech Publications store

Online bookstore, checkout and admin for Shivtech Publications.

**Built with** Next.js 16 (App Router), TypeScript, MySQL or MariaDB with Drizzle ORM, Tailwind CSS 4, Razorpay.

## Run it

Needs Node.js 22 and MySQL 8 or MariaDB 10.6 or newer.

```bash
npm install
cp .env.example .env          # fill in the database, SITE_URL and the first admin
npm run dev                   # http://localhost:3000, admin at /admin
```

When the server starts it prepares the database by itself: it creates or updates the tables, loads the 22-book catalogue into an empty database, and creates the first admin from `ADMIN_EMAIL` and `ADMIN_PASSWORD`. The same steps by hand: `npm run db:migrate`, `npm run db:seed`, `npm run admin:create -- you@example.com "Your Name"`.

For production: `npm run build && npm start`, with the same variables set on the host.

The last version that used PostgreSQL is kept on the `postgres-version` branch.

## Put it on Hostinger (Unlimited plan)

1. In hPanel create a MySQL database. Note its name, user and password.
2. Add a website, choose **Node.js web app**, and connect this GitHub repository and branch. Choose Node.js 22, build command `npm run build`, start command `npm start`. Choose India as the server location.
3. Add the environment variables: `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `SITE_URL` (with `https://`), `ADMIN_EMAIL`, `ADMIN_PASSWORD` (10 characters or more), and `SITE_PASSWORD` to keep the site private while testing.
4. Deploy, open the site, log in at `/admin`, then remove `ADMIN_PASSWORD` from the variables.
5. Create a mailbox and set `SMTP_HOST=smtp.hostinger.com`, `SMTP_PORT=465`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`.
6. Add the Razorpay test keys, then the live keys. To open the store to everyone, remove `SITE_PASSWORD` and restart the app.

Hostinger's build servers need the webpack build for this Next.js version, which `npm run build` already uses. These steps follow Hostinger's help pages and have not been run on a real account yet.

## Test it free on GoDaddy Node.js Hosting

The free preview needs no card, is visible only to the signed-in owner, and is removed after 30 days (GoDaddy's help page). GoDaddy builds the code itself and fills in the `DB_*` values.

1. `scripts/package-source.sh store.zip` packs the committed code. Upload it as a new Node.js app, or connect this repository.
2. Add the secrets `ADMIN_EMAIL` and `ADMIN_PASSWORD`, then restart the app. Once the preview address is known, add it as `SITE_URL` too.

GoDaddy blocks outside email servers, so order emails do not go out there. Leave the `SMTP_*` values empty.

## Put it on a host with cPanel (MilesWeb and others)

`scripts/package.sh store.zip` builds the store and packs it ready to run, so nothing is built on the host (a build needs about 1 GB of memory; the running store used 110 MB idle and about 530 MB under heavy load).

1. Create a MySQL database and user in cPanel.
2. Upload the zip to a new folder in the home directory (not `public_html`) and extract it.
3. In **Setup Node.js App** create an app: Node.js 22, mode Production, that folder as the application root, startup file `app.js`. Do not press "Run NPM Install".
4. Add the variables listed in the Hostinger steps, then restart the app.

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

Use a separate, empty, throwaway database: the tests place orders.

```bash
npx playwright install chromium
npm run build && npm run test:e2e
```
