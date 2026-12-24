/**
 * Prices and availability for readers that are not paying yet: /prices, llms.txt, the
 * structured data and GET /api/public/calculate-price.
 *
 * Bots can request any number of date combinations, and Beds24 limits API usage for the
 * whole account. So everything here is computed from one cached calendar (10 minutes),
 * and a crawl never uses up the quota that real bookings need. Charging a card still
 * goes through quoteStay(), which always reads Beds24 live.
 */
import { unstable_cache } from 'next/cache'
import { addDays, computeQuote, fetchCalendar, getGuestRule, isClosed, isIsoDate } from './directQuote'
import type { CalendarDay, GuestRule, Quote, QuoteInput, QuoteResult } from './directQuote'
import { SITE_URL } from '@/lib/property'

const CALENDAR_DAYS = 365

export interface PublicRates {
  /** First day of the calendar. */
  from: string
  days: CalendarDay[]
  rule: GuestRule
}

/** Today's date in Israel, YYYY-MM-DD. */
export const todayInIsrael = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jerusalem' }).format(new Date())

const loadRates = unstable_cache(
  async (from: string): Promise<PublicRates> => {
    const [days, rule] = await Promise.all([fetchCalendar(from, addDays(from, CALENDAR_DAYS)), getGuestRule()])
    // Throwing keeps the failure out of the cache.
    if (!days?.length || !rule) throw new Error('Beds24 calendar or price rule unavailable')
    return { from, days, rule }
  },
  ['public-rates'],
  { revalidate: 600 },
)

export async function getPublicRates(): Promise<PublicRates | null> {
  try {
    return await loadRates(todayInIsrael())
  } catch (err) {
    console.error('[publicRates]', err instanceof Error ? err.message : err)
    return null
  }
}

export function quoteFromRates(rates: PublicRates | null, input: QuoteInput): QuoteResult {
  if (isIsoDate(input.checkIn) && input.checkIn < todayInIsrael()) {
    return { ok: false, status: 400, code: 'invalid', error: 'תאריך ההגעה כבר עבר' }
  }
  return computeQuote(rates?.days ?? null, rates?.rule ?? null, input)
}

/** Up to `limit` free stays of the same length and guests, closest to the requested arrival. */
export function nearbyStays(rates: PublicRates, checkIn: string, nights: number, numAdult: number, numChild: number, limit = 3) {
  const found = []
  for (let distance = 1; distance <= 21 && found.length < limit; distance += 1) {
    for (const offset of [distance, -distance]) {
      const start = addDays(checkIn, offset)
      const result = quoteFromRates(rates, { checkIn: start, checkOut: addDays(start, nights), numAdult, numChild })
      if (result.ok && found.length < limit) found.push(result.quote)
    }
  }
  return found.sort((a, b) => a.checkIn.localeCompare(b.checkIn))
}

/** What to offer instead of a stay that cannot be booked: the closest free dates, long enough for the minimum stay. */
export function closestStays(rates: PublicRates | null, result: QuoteResult, input: QuoteInput) {
  if (!rates || result.ok || !['unavailable', 'no_price', 'min_stay'].includes(result.code)) return []
  const { checkIn, checkOut } = input
  if (!isIsoDate(checkIn) || !isIsoDate(checkOut)) return []
  const nights = Math.max(result.minStay ?? 1, Math.round((Date.parse(checkOut) - Date.parse(checkIn)) / 86_400_000))
  return nearbyStays(rates, checkIn, nights, Number(input.numAdult ?? 2), Number(input.numChild ?? 0))
}

/** A link to `path` with the dates and guests filled in. */
export const stayUrl = (path: string, q: Quote) =>
  `${SITE_URL}${path}?checkin=${q.checkIn}&checkout=${q.checkOut}&adults=${q.numAdult}&children=${q.numChild}`

const isFree = (day: CalendarDay) => !isClosed(day) && (day.price ?? 0) > 0

/** Lowest and highest price of a free night in the next `days` days, for the included guests. */
export function priceRange(rates: PublicRates, days = 180) {
  const end = addDays(rates.from, days)
  const prices = rates.days.filter((d) => d.date >= rates.from && d.date < end && isFree(d)).map((d) => d.price as number)
  return prices.length ? { min: Math.min(...prices), max: Math.max(...prices) } : null
}

export interface RatePeriod {
  from: string
  to: string
  price: number
  available: boolean
  minStay: number
}

/** The calendar as runs of consecutive nights with the same price, status and minimum stay. */
export function ratePeriods(rates: PublicRates, days = 180): RatePeriod[] {
  const end = addDays(rates.from, days)
  const periods: RatePeriod[] = []
  const sorted = rates.days.filter((d) => d.date >= rates.from && d.date < end).sort((a, b) => a.date.localeCompare(b.date))
  for (const day of sorted) {
    const next = { available: isFree(day), price: isFree(day) ? (day.price as number) : 0, minStay: isFree(day) ? (day.minStay ?? 1) : 1 }
    const last = periods[periods.length - 1]
    if (last && last.to === day.date) continue
    if (last && addDays(last.to, 1) === day.date && last.available === next.available && last.price === next.price && last.minStay === next.minStay) {
      last.to = day.date
    } else {
      periods.push({ from: day.date, to: day.date, ...next })
    }
  }
  return periods
}
