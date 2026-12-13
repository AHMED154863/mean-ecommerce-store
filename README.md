# Nova — MEAN stack e-commerce store

A full-stack store built from the "MEAN Stack E-Commerce Project" tutorial series (13 parts), rebuilt on
current versions of the stack instead of the versions the videos pin.

- **Front end:** Angular 22.3 — standalone components, zoneless change detection, signals, built-in
  control flow (`@if` / `@for`), lazy-loaded routes, Angular Material 22 with a Material 3 theme, Tailwind CSS 4.
- **API:** Node.js 22, Express 5.3, Mongoose 9.13, JWT auth, bcrypt password hashing.
- **Database:** MongoDB Atlas (free M0 tier).
- **Deployment:** API as a Vercel serverless function, front end as a static Vercel build.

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
web-app/            Angular front end
  src/app/core/     Auth service, guards, token interceptor
  src/app/services/ Catalog, cart, wishlist and order services (signal based)
  src/app/pages/    Storefront pages
  src/app/admin/    Admin dashboard and CRUD screens
  src/app/shared/   Product card, confirm dialog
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

## Demo accounts (seeded)

| Role     | Email              | Password       |
| -------- | ------------------ | -------------- |
| Customer | `sara@example.com` | `Customer@123` |
| Admin    | `admin@nova.store` | `Admin@12345`  |

These exist only in the demo data. Change or remove them before using the project for anything real.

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

## What changed from the tutorial

The tutorial is a good walkthrough, but its code is written for Angular 18 / Express 4 and a local
`mongod`. This version keeps the same features and changes the parts that no longer fit the stack:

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
- Security: the JWT secret comes from the environment (the tutorial hardcodes it), passwords are hashed
  with bcrypt, the password field is stripped from every user response, admin routes check the token's
  admin claim.
- Orders: items store a snapshot of the product at purchase time (name, price, image), and the total is
  calculated on the server from the database, never trusted from the browser.
- Catalogue reads are public so a visitor can browse without an account; only cart, wishlist, orders and
  admin screens require a login.
- Deleting a category or brand that still has products is refused instead of leaving orphaned products.

## Notes

- Product photos are hot-linked from Unsplash, so the site needs an internet connection to show them.
- This is a portfolio/demo project: no real payments, no stock tracking, no email notifications.
