# PhoneStore — Full Stack Phone E-Commerce

Next.js storefront for selling smartphones, with authentication, cart/checkout, order history, and an admin panel for products and orders.

## Stack

- Next.js (App Router) + React + TypeScript + Tailwind CSS
- Prisma + SQLite
- Auth.js (NextAuth v5) credentials + Google OAuth providers
- Zod validation

## Setup

```bash
npm install
npx prisma db push
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Demo accounts

| Role     | Email                   | Password     |
|----------|-------------------------|--------------|
| Admin    | admin@phonestore.com    | admin123     |
| Customer | customer@phonestore.com | customer123  |

## Features

### Storefront
- Home page with featured phones and brand links
- Product catalog with search and filters (brand, price, storage)
- Product detail with specs and add-to-cart
- Email/password auth plus optional Google sign-in
- Server-side cart (login required)
- Checkout with COD or bank transfer (mock payment)
- Order history and order detail pages

### Admin (`/admin`)
- Dashboard with product/order stats and low-stock alerts
- Product create / edit / delete
- Order list with status updates (`PENDING`, `PAID`, `SHIPPED`, `CANCELLED`)

## Useful scripts

```bash
npm run dev        # start development server
npm run db:push    # sync Prisma schema to SQLite
npm run db:seed    # reset and seed demo data
npm run db:studio  # open Prisma Studio
```

## Environment

Configured in `.env`:

- `DATABASE_URL` — SQLite file path (`file:./dev.db`)
- `AUTH_SECRET` — Auth.js secret
- `AUTH_TRUST_HOST=true` — local/dev host trust
- `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` — Google OAuth (optional)

### Google sign-in setup

1. Create an OAuth client in [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
2. Set the authorized redirect URI to `http://localhost:3000/api/auth/callback/google`
3. Copy the client ID and secret into `.env` as `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET`
4. Restart the dev server

Google accounts are linked by email: an existing credentials user can also sign in with Google using the same address. Google-only users have no password until they register one separately.
