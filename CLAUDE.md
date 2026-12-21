# CLAUDE.md

## Project
Website + direct booking for **נוף הרים בדפנה** (mountain-view-dafna.co.il), a vacation rental in Dafna.
The repo still contains leftover code from **Hostly** (a multi-tenant host platform: `/dashboard`, `/admin`, NextAuth login, subdomain landing pages, subscriptions, hostly.co.il handling). **Hostly has moved to a separate system and is unrelated to this site.** That code is being removed (phase 2 of the refresh plan). Don't extend it or preserve its abstractions; the goal is a repo that contains only the cabin's showcase + direct-booking site.
UI is Hebrew / RTL.

## Active work: site refresh
A multi-phase refresh is in progress. **Read `docs/REFRESH_PLAN.md` first.** It holds the decisions (Hostly is being removed), the phase status, the open questions and the work log. Update its status table and log when a phase step is done.
The user writes in Hebrew; reply in Hebrew.

## Stack
- Next.js 16 (App Router), React 19, TypeScript, Bootstrap 5 + SCSS (`src/assets/scss`)
- Supabase (Postgres): `src/lib/supabase/{client,server}.ts`. Use `createAdminClient()` (service role) in server routes
- NextAuth Credentials + JWT (`src/lib/auth/authOptions.ts`); users live in the Supabase `users` table; roles are `admin` and `owner`
- Deployed on Vercel. `vercel.json` defines a daily cron at `/api/cron/sync-reviews`
- External services: Beds24 v2 (bookings/inventory), Cardcom LowProfile v11 (payments), Invoice4U (receipts), Whapi (WhatsApp), Google Places (reviews)

## Commands
- `npm run dev`: dev server on port 3000
- `npm run build`: production build (the main correctness check; there are **no tests**)
- `npm run format`: prettier

## Layout
- `src/app/page.tsx`: homepage, built from `src/components/home/*`
- `src/app/api/public/*`: public API (`availability`, `calculate-price`, `booking`, `payment/init`, `payment/verify`)
- `src/app/api/cardcom/webhook/route.ts`: **the real payment webhook** (see flow below)
- `src/app/api/webhook/route.ts`: Beds24 webhook (bookings from other channels) → WhatsApp to the guest and the owner. The payload may or may not have a `booking` wrapper
- `src/app/dashboard/*`, `src/app/admin/*`: owner dashboard and admin panel
- `src/app/[site]`, `src/app/sites/[site]`: subdomain landing pages
- `src/middleware.ts`: hostly.co.il `/` → `/dashboard`; old template paths (`/shop`, `/blog`, `/portfolio`, `/home`, `/about`, `/contact`, `/service`; the pages are deleted, the redirects stay for Google) → 301 to `/`; hostly subdomain rewrite; `/admin` requires the admin role
- `src/lib/`: service clients: `pricing/directQuote` (all price calculation), `cardcom`, `invoice4u`, `beds24/tokenManager` (auto token refresh, use `fetchWithTokenRefresh`), `whatsapp` (provider factory: whapi/mock), `reviews`, `bookings`, `payment-audit`

## Booking / payment flow
1. The guest picks dates → `availability` (calendar prices + `minStay`) + `calculate-price` (quote)
2. `payment/init` re-computes the amount on the server with `quoteStay()`; a mismatch with the browser's `totalPrice` (> ₪0.5) returns 409 `price_changed` with the new price. It then inserts a `pending_bookings` row (`status: pending`), creates a Cardcom LowProfile, and returns `paymentUrl` (full-page redirect)
3. Cardcom → `POST /api/cardcom/webhook` (lookup by `cardcom_low_profile_id`). The webhook verifies via `GetLpResult` (server-to-server, without trusting the payload), is idempotent on the transaction id, and then runs:
   Invoice4U receipt (emailed to the guest and the owner) → Beds24 booking create → WhatsApp notifications
4. Every stage is logged with `logPaymentEvent()` to `payment_audit_logs`. Keep this convention when adding steps.

## Pricing (owner decision 17.12.2026, details in `docs/PRICING.md`)
- The site price **equals Airbnb and Booking.com**: the Beds24 nightly `price1`, with **no markup** (the old 16% markup was removed). Never trust a price sent by the browser
- `src/lib/pricing/directQuote.ts` is the single source: `quoteStay()` reads the Beds24 calendar (price, availability, `minStay`) and the room's price rule (cached for 10 min)
- Extra guests are charged per night beyond `priceFor.upToPersonValue`: `extraPerson` for each adult and `extraChild` for each child. Adults fill the included slots first
- Minimum stay is the strictest `minStay` of any night in the stay. Always request `includeMinStay=1` from Beds24, or it omits the field
- Errors: 400 invalid input, 409 unavailable or no price, 422 `min_stay`, 502 Beds24 unreachable. Stays are capped at 60 nights
- `availability` and `hotel-feed` (Google Hotels) still parse Beds24 prices on their own. A pricing change must be applied to `quoteStay`, `availability` and `hotel-feed` together
- Dates are `YYYY-MM-DD` and computed in UTC (`addDays`, `dateRange` in `directQuote.ts`)

Test switches (env):
- `CARDCOM_TEST_TOKEN`: a request with a matching `?test=` token charges a **real ₪1**
- `CARDCOM_MOCK_MODE=true`: skips Cardcom entirely (local only)
- `INVOICE4U_SKIP`: skips receipt creation
- `WHATSAPP_PROVIDER`: `whapi` | `mock` | `auto`

## Gotchas
- Env vars live in `.env.local` (never commit it); every key is listed with placeholders in `.env.example`. **Never write real secret values into any tracked file**: a past `VERCEL_ENV_VARS.md` leaked keys in this public repo
- Guest phone numbers must be converted to international format for WhatsApp (05X → 9725X)
- Migrations are split across `supabase/migrations/` and `supabase-migrations/`, with duplicate numbers. Check both
- Docs live in `docs/` (SETUP, DEPLOY, INTEGRATIONS, PRICING, REFRESH_PLAN). Keep them short and current; don't add new root-level `*.md` files
- npm only: `package-lock.json` is the single lockfile
- Commit style: conventional commits (`feat(scope): …`, `fix: …`)
