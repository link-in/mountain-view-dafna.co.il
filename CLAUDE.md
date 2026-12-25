# CLAUDE.md

## Project
Website + direct booking for **נוף הרים בדפנה** (mountain-view-dafna.co.il), a vacation rental in Dafna.
The repo contains only the cabin's showcase + direct-booking site: no login, no dashboard, no admin. **Hostly**, a multi-tenant host platform that used to live here, moved to a separate system, and its code was removed in refresh phase 2. Don't reintroduce multi-tenant logic. The Supabase project is **shared with the new Hostly system**: never drop or alter tables you didn't create.
UI is Hebrew / RTL.

## Active work: site refresh
A multi-phase refresh is in progress. **At the start of a session, read `docs/HANDOFF.md` (where we stopped, next step) and `docs/REFRESH_PLAN.md` (decisions, phase status, open questions, log).** Also check for open PRs: an unmerged phase branch may hold newer plan updates than `main`. Update the plan's status/log when a step is done, and update `HANDOFF.md` at the end of a work session.

## Working with this user
- The user writes in Hebrew; reply in Hebrew (keep code, paths and identifiers in English)
- For decisions, ask with the multiple-choice question tool rather than open questions in chat
- Work per phase on a branch, then open the PR **and merge it yourself** once checks pass. If `gh` is missing, use the GitHub REST API with the token from `git credential fill` (never print it). Vercel previews are behind SSO: smoke-test locally (`npm run build` + `npx next start`) and re-check the live site after merging
- Don't merge without explicit confirmation when a change can break payments, bookings or owner notifications in production
- The user works from more than one computer: keep everything needed to continue in git (plan, handoff), never secrets

## Stack
- Next.js 16 (App Router), React 19, TypeScript, Bootstrap 5 + SCSS (`src/assets/scss`)
- Supabase (Postgres): `src/lib/supabase/{client,server}.ts`. Use `createAdminClient()` (service role) in server routes
- Deployed on Vercel. `vercel.json` defines a daily cron at `/api/cron/sync-reviews`
- External services: Beds24 v2 (bookings/inventory), Cardcom LowProfile v11 (payments), Invoice4U (receipts), Whapi (WhatsApp), Google Places (reviews)

## Commands
- `npm run dev`: dev server on port 3000
- `npm run build`: production build (the main correctness check)
- `npm test`: unit tests with Node's built-in runner (Node 22.18+, no dependency). They cover the calendar date selection, recording a paid booking in Beds24, the owner alert, and the reviews mapping
- `npm run format`: prettier

## Layout
- `src/app/(he)`, `src/app/(en)/en`: the Hebrew pages (`/`, `/prices`) and the English ones (`/en`, `/en/prices`). Each group has its own root layout, so `<html lang dir>` is right. The page files only pass a `locale`; the pages themselves are `src/components/home/HomePage.tsx`, `src/components/prices/PricesPage.tsx` and `src/components/layout/SiteLayout.tsx`
- Texts sit in each component in a `TEXT = { he, en }` object, and `src/lib/i18n.ts` holds the shared helpers. **Change a text in both languages.** LTR style overrides: `src/assets/scss/_english.scss`
- `src/app/(he)/payment/*`: one URL for both languages. The guest's language is kept in `sessionStorage` (`useBookingLocale`), so the payment routes don't know about it. The Cardcom page, the WhatsApp messages and the invoice are still in Hebrew only
- `src/app/api/public/*`: public API (`availability`, `calculate-price`, `payment/init`, `payment/verify`)
- `/prices`, `/en/prices`, `src/app/llms.txt`: read-only prices and availability for guests, crawlers and AI assistants, rendered on the server. They use `src/lib/pricing/publicRates.ts` (Beds24 calendar cached for 10 min, so bots can't use up the Beds24 quota). Never charge from it: charging uses the live `quoteStay()`
- `src/lib/property.ts`: the facts about the unit (rooms, amenities, phone). Structured data, `/prices`, `llms.txt` and `hotel-feed` all read from it
- `src/app/api/cardcom/webhook/route.ts`: **the real payment webhook** (see flow below)
- `src/app/api/webhook/route.ts`: Beds24 webhook (bookings from other channels) → WhatsApp to the guest and the owner. The payload may or may not have a `booking` wrapper
- `src/app/api/webhook/route.ts` handles only property `BEDS24_PROPERTY_ID` (306559); bookings of other properties are ignored. The owner phone comes from `OWNER_WHATSAPP_NUMBER`
- `next.config.ts`: 301 redirects from old template paths (`/shop`, `/blog`, `/portfolio`, `/home`, `/about`, `/contact`, `/service`) to `/`. There is no middleware/proxy. Don't disallow these paths in `robots.ts`, or Google never sees the 301s
- `public/sw.js`: a retired service worker that unregisters itself (an old PWA registered one for every visitor). Delete it a few months after Dec 2026
- `src/lib/`: service clients: `pricing/directQuote` (all price calculation), `cardcom`, `invoice4u`, `beds24/tokenManager` (auto token refresh, use `fetchWithTokenRefresh`), `whatsapp` (provider factory: whapi/mock), `reviews`, `payment-audit`

## Booking / payment flow
1. The guest picks dates → `availability` (calendar prices + `minStay`) + `calculate-price` (quote)
2. `payment/init` re-computes the amount on the server with `quoteStay()`; a mismatch with the browser's `totalPrice` (> ₪0.5) returns 409 `price_changed` with the new price. It then inserts a `pending_bookings` row (`status: pending`), creates a Cardcom LowProfile, and returns `paymentUrl` (full-page redirect)
3. Cardcom → `POST /api/cardcom/webhook` (lookup by `cardcom_low_profile_id`). The webhook verifies via `GetLpResult` (server-to-server, without trusting the payload), is idempotent on the transaction id, and then runs:
   Invoice4U receipt (emailed to the guest and the owner) → Beds24 booking create → WhatsApp notifications.
   The Beds24 step is `src/lib/beds24/createPaidBooking.ts`: up to 3 attempts, and after an unclear reply (timeout, 5xx) it looks the booking up before sending again, because Beds24 has no idempotency key. If it still fails, the row becomes `paid_beds24_error` and the owner gets a WhatsApp alert. Never send this POST through a path that repeats it on 502
4. Every stage is logged with `logPaymentEvent()` to `payment_audit_logs`. Keep this convention when adding steps.

## Pricing (owner decisions 17.12.2026 and 25.12.2026, details in `docs/PRICING.md`)
- Nightly prices **equal Airbnb and Booking.com**: the Beds24 nightly `price1`, with **no markup**. A direct booking gets **15% off the total of the stay** (`src/lib/pricing/directDiscount.ts`, applied in `computeQuote()`); nightly prices are always shown before the discount. Never trust a price sent by the browser
- `src/lib/pricing/directQuote.ts` is the single source: `quoteStay()` reads the Beds24 calendar (price, availability, `minStay`) and the room's price rule (cached for 10 min)
- Extra guests are charged per night beyond `priceFor.upToPersonValue`: `extraPerson` for each adult and `extraChild` for each child. Adults fill the included slots first
- Minimum stay is the strictest `minStay` of any night in the stay. Always request `includeMinStay=1` from Beds24, or it omits the field
- Errors (the GET of `calculate-price`, for bots, answers 409 and 422 cases with 200 and `available: false`): 400 invalid input, 409 unavailable or no price, 422 `min_stay`, 502 Beds24 unreachable. Stays are capped at 60 nights
- `computeQuote()` holds the calculation, shared by `quoteStay` (live) and `publicRates` (cached). `availability` still parses Beds24 prices on its own, and `hotel-feed` prints the nightly price. A pricing change must be applied to `computeQuote`, `availability` and `hotel-feed` together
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
