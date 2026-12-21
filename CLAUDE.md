# CLAUDE.md

## Project
Website + direct booking for **נוף הרים בדפנה** (mountain-view-dafna.co.il), a vacation rental in Dafna.
The same codebase also serves **Hostly** (hostly.co.il): a multi-tenant platform for hosts with an owner dashboard, admin panel and subdomain landing pages (`<name>.hostly.co.il`).
UI is Hebrew / RTL.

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
- `src/app/api/public/payment/webhook`: legacy endpoint that only logs; it does no processing
- `src/app/api/webhook/route.ts`: Beds24 webhook (bookings from other channels) → WhatsApp to the guest and the owner. The payload may or may not have a `booking` wrapper
- `src/app/dashboard/*`, `src/app/admin/*`: owner dashboard and admin panel
- `src/app/[site]`, `src/app/sites/[site]`: subdomain landing pages
- `src/middleware.ts`: hostly.co.il `/` → `/dashboard`; template demo paths (`/shop`, `/blog`, `/portfolio`, `/home`, `/about`, `/contact`, `/service`) → 301 to `/`; hostly subdomain rewrite; `/admin` requires the admin role
- `src/lib/`: service clients: `cardcom`, `invoice4u`, `beds24/tokenManager` (auto token refresh, use `fetchWithTokenRefresh`), `whatsapp` (provider factory: whapi/mock), `reviews`, `bookings`, `payment-audit`

## Booking / payment flow
1. The guest picks dates → `availability` + `calculate-price`
2. `payment/init` inserts a `pending_bookings` row (`status: pending`), creates a Cardcom LowProfile, and returns `paymentUrl` (full-page redirect)
3. Cardcom → `POST /api/cardcom/webhook` (lookup by `cardcom_low_profile_id`). The webhook verifies via `GetLpResult` (server-to-server, without trusting the payload), is idempotent on the transaction id, and then runs:
   Invoice4U receipt (emailed to the guest and the owner) → Beds24 booking create → WhatsApp notifications
4. Every stage is logged with `logPaymentEvent()` to `payment_audit_logs`. Keep this convention when adding steps.

Test switches (env):
- `CARDCOM_TEST_TOKEN`: a request with a matching `?test=` token charges a **real ₪1**
- `CARDCOM_MOCK_MODE=true`: skips Cardcom entirely (local only)
- `INVOICE4U_SKIP`: skips receipt creation
- `WHATSAPP_PROVIDER`: `whapi` | `mock` | `auto`

## Gotchas
- Env vars live in `.env.local` (never commit it). The Vercel env is documented in `VERCEL_ENV_VARS.md`
- Guest phone numbers must be converted to international format for WhatsApp (05X → 9725X)
- Migrations are split across `supabase/migrations/` and `supabase-migrations/`, with duplicate numbers. Check both
- The ~50 root `*.md` docs are partly outdated (e.g. `TECH_STACK.md` still says UltraMsg and Next 15). Trust the code over them
- There are three lockfiles (npm, yarn, bun). Keep `package-lock.json` and `yarn.lock` in sync when changing dependencies
- Commit style: conventional commits (`feat(scope): …`, `fix: …`)
