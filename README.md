# Nova — MEAN stack e-commerce store

A complete e-commerce store: a customer storefront with a searchable catalogue, wishlist, cart and
cash-on-delivery checkout, and an admin dashboard for products, categories, brands and orders. Built on
the MEAN stack (Angular, Express, MongoDB) and deployed on Vercel.

**Live:** https://nova-store-five-blond.vercel.app · **API:** https://nova-api-ahmed-zakaria2.vercel.app/api/health

- **Front end:** Angular 22.3 — standalone components, zoneless change detection, signals, built-in
  control flow (`@if` / `@for`), lazy-loaded routes, Angular Material 22 with a Material 3 theme, Tailwind CSS 4.
- **API:** Node.js 22, Express 5.3, Mongoose 9.13, JWT auth, bcrypt password hashing.
- **Database:** MongoDB Atlas (free M0 tier).
- **Deployment:** API as a Vercel serverless function, front end as a static Vercel build.

![Storefront, desktop](docs/screenshots/storefront-desktop.png)

| Mobile storefront | Admin dashboard (desktop) | Admin dashboard (mobile) |
| --- | --- | --- |
| ![Storefront, mobile](docs/screenshots/storefront-mobile.png) | ![Admin dashboard, desktop](docs/screenshots/admin-desktop.png) | ![Admin dashboard, mobile](docs/screenshots/admin-mobile.png) |

## Try it

The storefront is live and open to browse. The admin dashboard is shown in the screenshots above; the
admin account on the deployed store is not published here, and its password is not in this repo.

For a store you control, seed your own copy:

```bash
npm run seed --prefix backend
```

That creates an admin account (`admin@nova.store`) and a customer account (`sara@example.com`) with
passwords generated for that run and printed once in the terminal. Set `SEED_ADMIN_PASSWORD` and
`SEED_CUSTOMER_PASSWORD` to choose them yourself.

## Features

Customer side

- Browse the home page with a rotating featured banner, featured products and new arrivals
- Product catalogue with keyword search, category and brand filters, sorting and pagination
- Product detail page with an image gallery, quantity picker and similar products
- Register / sign in, profile page
- Wishlist (add and remove)
- Cart with quantity controls and a live total
- Three-step checkout: cart, delivery address, cash-on-delivery payment
- Order history with live status

Admin side (`/admin`, admin accounts only)

- Dashboard with product, category, brand and order counts, revenue and recent orders
- Create, edit and delete categories and brands (a category or brand still in use cannot be deleted)
- Create, edit and delete products, with multiple image URLs, price, discount and feature flags
- All orders with customer, address and items, and a status dropdown (In Progress, Dispatched, Shipped, Delivered)

## Tests

```bash
npm install --prefix backend && npm install --prefix web-app   # once
npm test                                                       # from the repo root
```

`npm test` runs both suites in order. `npm run test:api` and `npm run test:web` run one at a time.

- **API — 24 tests** (`backend/test/api.test.js`, Node's built-in test runner against an in-memory MongoDB):
  health, product listing with pagination, category filter, keyword search, price sorting, an invalid filter
  id being ignored, featured/new endpoints, registration with a token, duplicate email, short password, wrong
  password, missing token, cart add/update/remove and per-user isolation, order creation with the total
  recalculated on the server (a client-sent total is ignored) and the cart cleared afterwards, empty-cart and
  missing-address rejection, customer blocked from admin routes and from creating products, admin order status
  change, invalid status rejected, and product validation.
- **Front end — 4 tests** (`web-app/src/app/shared/product-card.spec.ts`, Angular's Vitest runner): the card
  renders the name, discounted price, original price and discount badge; Add calls the cart service; the heart
  calls the wishlist service; a signed-out visitor is sent to sign in instead of adding to the cart.

The API suite starts its own in-memory MongoDB, so it needs no `.env` and touches no real database. The first
run downloads a MongoDB binary (~100 MB) and takes a minute; later runs take about two seconds.

## Repo layout

```
backend/            Express + Mongoose API
  api/index.js      Vercel serverless entry point
  src/app.js        Express app (routes, CORS, error handling)
  src/config/db.js  Cached Mongo connection (safe on serverless)
  src/models/       Mongoose schemas
  src/controllers/  Route handlers
  src/routes/       Route definitions
  src/seed.js       Sample data: categories, brands, products, users, orders
  test/             API tests (node --test + in-memory MongoDB)
web-app/            Angular front end
  src/app/core/     Auth service, guards, token interceptor
  src/app/services/ Catalog, cart, wishlist and order services (signal based)
  src/app/pages/    Storefront pages
  src/app/admin/    Admin dashboard and CRUD screens
  src/app/shared/   Product card (+ its component test), confirm dialog
docs/screenshots/   The images in this README
```

## Run it locally

Requirements: Node.js 22+ and a MongoDB connection string (local `mongod` or a free Atlas cluster).

### 1. API

```bash
cd backend
npm install
cp .env.example .env          # then fill in MONGODB_URI and JWT_SECRET
npm run seed                  # optional: loads the sample catalogue and demo users
npm run dev                   # http://localhost:3000
```

Environment variables:

| Variable      | Required | What it does                                                    |
| ------------- | -------- | --------------------------------------------------------------- |
| `MONGODB_URI` | yes      | MongoDB connection string                                       |
| `JWT_SECRET`  | yes      | Signing key for login tokens                                    |
| `PORT`        | no       | API port, default 3000                                          |
| `CORS_ORIGIN` | no       | Comma-separated allowed origins; omit to allow any origin        |

### 2. Front end

```bash
cd web-app
npm install
npm start                     # http://localhost:4200
```

`src/environments/environment.ts` points at `http://localhost:3000`; `environment.prod.ts` holds the
deployed API URL used by `npm run build`.

## API

Public reads (no token):

```
GET  /api/health
GET  /api/product?search=&categoryId=&brandId=&sortBy=&sortOrder=&page=&pageSize=
GET  /api/product/featured
GET  /api/product/new
GET  /api/product/:id
GET  /api/category
GET  /api/brand
```

Auth:

```
POST /api/register      { name, email, password }
POST /api/login         { email, password }  -> { token, user }
GET  /api/me            Authorization: Bearer <token>
```

Customer (token required):

```
GET    /api/customer/cart
POST   /api/customer/cart/:productId     { quantity }   adds to the current quantity
PUT    /api/customer/cart/:productId     { quantity }   sets the quantity
DELETE /api/customer/cart/:productId
DELETE /api/customer/cart
GET    /api/customer/wishlist
POST   /api/customer/wishlist/:productId
DELETE /api/customer/wishlist/:productId
GET    /api/customer/order
POST   /api/customer/order               { address }    totals are calculated server side
```

Admin (token of an admin user):

```
POST/PUT/DELETE /api/category/:id?
POST/PUT/DELETE /api/brand/:id?
POST/PUT/DELETE /api/product/:id?
GET   /api/admin/order
PATCH /api/admin/order/:id               { status }
```

## Implementation notes

This build targets current versions of the stack, so several things are done differently from the
Angular 18 / Express 4 patterns that most MEAN examples still show:

- Angular: standalone components only (no `standalone: true` flag), signals instead of manual
  subscriptions in the template, `@if` / `@for` instead of `*ngIf` / `*ngFor`, `input()` / `input.required()`
  instead of `@Input()`, `inject()` instead of constructor injection, lazy `loadComponent` routes and
  zoneless change detection (Angular 22's default). `ngx-owl-carousel-o` is replaced with a small
  signal-driven banner, so there is no jQuery-era dependency.
- Material: Material 3 theming through `mat.theme()`, system CSS variables, `mat.theme-overrides()` for the
  monochrome palette. Confirmations use `MatDialog` and `MatSnackBar` instead of `confirm()` / `alert()`.
- Express 5: async handlers no longer need try/catch (rejected promises reach the error middleware),
  a single error handler maps validation and duplicate-key errors to sensible status codes.
- Mongoose 9: schema validation on writes, unique indexes on email and on cart/wishlist pairs, and the
  cached-connection pattern so the API runs on a serverless host.
- Security: the JWT secret comes from the environment and never from source, passwords are hashed
  with bcrypt, the password field is stripped from every user response, admin routes check the token's
  admin claim.
- Orders: items store a snapshot of the product at purchase time (name, price, image), and the total is
  calculated on the server from the database, never trusted from the browser.
- Catalogue reads are public so a visitor can browse without an account; only cart, wishlist, orders and
  admin screens require a login.
- Deleting a category or brand that still has products is refused instead of leaving orphaned products.

## What I would change next

Roughly in the order I would do it, with the reason each one matters:

1. **Payments.** Cash on delivery is the only option, which is a toy model of the checkout. Real payment
   means a provider (Stripe, or Paymob for Egypt), a webhook that is the source of truth for the order state,
   idempotency keys so a retried webhook cannot double-charge, and an order that stays `Pending` until the
   provider confirms it. The current flow trusts the browser to reach the end of the checkout.
2. **Stock.** There is no inventory count, so two people can buy the last item. Products need a `stock`
   field with an atomic `findOneAndUpdate({ stock: { $gte: qty } }, { $inc: { stock: -qty } })` at order time,
   a reservation window before the order is confirmed, and a low-stock view in the admin.
3. **Auth hardening.** The JWT sits in `localStorage`, so any XSS reads it. I would move to an httpOnly,
   SameSite cookie with a short-lived access token plus a refresh token, add a logout that revokes the
   refresh token server-side, and add rate limiting on login and register (currently unlimited, which makes
   password guessing free).
4. **Product images.** They are hot-linked from Unsplash, which means the store depends on someone else's
   CDN, cannot serve consistent aspect ratios, and ships no `srcset`. I would upload to object storage
   (S3 or Cloudinary) from the admin form, store the keys, and serve resized variants with `srcset` and
   lazy loading.
5. **Search.** Keyword search is a case-insensitive regex across three fields: it cannot use an index, it
   does not rank results, and it gets slower as the catalogue grows. A MongoDB text index (or Atlas Search)
   with a relevance score and a debounced input would fix both the speed and the quality.
6. **Admin tables.** The product table loads up to 48 products and filters and paginates in the browser.
   That is fine for a demo and wrong for a real catalogue: it should page and filter on the server, reusing
   the pagination the public listing endpoint already has.
7. **Caching and cold starts.** Every catalogue read hits the database, and the serverless API takes about a
   second on a cold start. `ETag` / `Cache-Control` on the catalogue endpoints (with invalidation on product
   writes) would make repeat visits instant, and a scheduled ping or a small always-on host would remove the
   cold start.
8. **Tests in CI.** The unit and API tests are a good base; the flows that break in practice are the browser
   ones (checkout, admin edits, guards). I would add Playwright end-to-end tests against a seeded database
   and run all of it in GitHub Actions on every push, with the build as a required check.
9. **Observability.** Errors are `console.error` in the API and nothing in the browser. Sentry on both sides
   plus structured request logs (method, path, status, duration, user id) would turn "the site is broken"
   into a specific failing request.
10. **Accessibility and small UI debt.** The mobile header hides search below `sm` with no replacement
    entry point, the admin sidebar stacks above the content on phones, and I have not done a keyboard or
    contrast pass. Worth an audit with axe plus a keyboard-only run through checkout.

## Notes

- Product photos are hot-linked from Unsplash, so the site needs an internet connection to show them.
- This is a portfolio/demo project: no real payments, no stock tracking, no email notifications.
