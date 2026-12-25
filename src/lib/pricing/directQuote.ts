/**
 * The direct-booking price, computed on the server from Beds24 only.
 *
 * The full price is what Airbnb and Booking.com show: the Beds24 nightly price
 * (price1), plus the extra-guest charges of the room's Beds24 price rule. The direct
 * booking discount (directDiscount.ts) comes off that total. Every route that quotes
 * or charges a stay uses this module, so the total and the card charge agree.
 */
import { fetchWithTokenRefresh } from '@/lib/beds24/tokenManager'
import { applyDirectDiscount } from './directDiscount'

const getBaseUrl = () => process.env.BEDS24_API_BASE_URL ?? 'https://api.beds24.com/v2'
export const getPropertyId = () => process.env.BEDS24_PROPERTY_ID || '306559'
export const getRoomId = () => process.env.BEDS24_ROOM_ID || '638851'

// ─── Dates (calendar dates as YYYY-MM-DD, computed in UTC so the server time zone never shifts a day) ───

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

export function isIsoDate(value: unknown): value is string {
  if (typeof value !== 'string' || !ISO_DATE.test(value)) return false
  const d = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value
}

export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

/** Every date from `from` to `to`, both included. */
export function dateRange(from: string, to: string): string[] {
  const out: string[] = []
  for (let d = from; d <= to && out.length < 1000; d = addDays(d, 1)) out.push(d)
  return out
}

// ─── Beds24 calendar ───

export interface CalendarDay {
  date: string
  price?: number
  numAvail?: number
  override?: string
  minStay?: number
}

const num = (value: unknown): number | undefined => {
  const n = typeof value === 'string' && value.trim() !== '' ? Number(value) : value
  return typeof n === 'number' && Number.isFinite(n) ? n : undefined
}

/** Reads a Beds24 /inventory/rooms/calendar response (range entries or one row per day). */
export function parseCalendar(data: unknown): CalendarDay[] {
  const days: CalendarDay[] = []
  const root = data as { data?: unknown; calendar?: unknown } | null
  const rooms = Array.isArray(root?.data) ? root.data : root?.calendar ? [{ calendar: root.calendar }] : []
  for (const room of rooms as Array<{ calendar?: unknown }>) {
    for (const entry of (Array.isArray(room?.calendar) ? room.calendar : []) as Array<Record<string, unknown>>) {
      const rows = Array.isArray(entry.rows) ? (entry.rows as Array<Record<string, unknown>>) : null
      const items = rows ?? [entry]
      for (const item of items) {
        const fields = {
          price: num(item.price1) ?? num(item.price),
          numAvail: num(item.numAvail),
          override: typeof item.override === 'string' ? item.override.toLowerCase() : undefined,
          minStay: num(item.minStay),
        }
        const single = item.date ?? item.day
        if (isIsoDate(single)) days.push({ date: single, ...fields })
        else if (isIsoDate(item.from) && isIsoDate(item.to)) {
          for (const date of dateRange(item.from, item.to)) days.push({ date, ...fields })
        }
      }
    }
  }
  return days
}

export const isClosed = (day: CalendarDay) => day.override === 'blackout' || day.numAvail === 0

export async function fetchCalendar(startDate: string, endDate: string): Promise<CalendarDay[] | null> {
  const url = new URL(`${getBaseUrl()}/inventory/rooms/calendar`)
  url.searchParams.set('propertyId', getPropertyId())
  url.searchParams.set('roomId', getRoomId())
  url.searchParams.set('startDate', startDate)
  url.searchParams.set('endDate', endDate)
  url.searchParams.set('includePrices', '1')
  url.searchParams.set('includeNumAvail', '1')
  url.searchParams.set('includeOverrides', '1')
  // Without this Beds24 omits minStay and every night reads as a one-night minimum.
  url.searchParams.set('includeMinStay', '1')
  try {
    const response = await fetchWithTokenRefresh(url.toString())
    if (!response.ok) {
      console.error(`[directQuote] calendar request failed: ${response.status}`)
      return null
    }
    return parseCalendar(await response.json())
  } catch (err) {
    console.error('[directQuote] calendar request threw:', err)
    return null
  }
}

// ─── Extra guests: the room's Beds24 price rule ───

export interface GuestRule {
  /** Guests included in the nightly price (Beds24 priceFor.upToPersonValue). */
  includedGuests: number
  /** Per night, for each adult beyond the included guests (Beds24 extraPerson). */
  extraAdult: number
  /** Per night, for each child beyond the included guests (Beds24 extraChild). */
  extraChild: number
  maxGuests: number
}

const RULE_TTL_MS = 10 * 60 * 1000
let cachedRule: { rule: GuestRule; at: number } | null = null

/** Reads the room's first price rule from Beds24, cached for 10 minutes per server instance. */
export async function getGuestRule(): Promise<GuestRule | null> {
  if (cachedRule && Date.now() - cachedRule.at < RULE_TTL_MS) return cachedRule.rule
  try {
    const url = new URL(`${getBaseUrl()}/properties`)
    url.searchParams.set('id', getPropertyId())
    url.searchParams.set('includeAllRooms', 'true')
    url.searchParams.set('includePriceRules', 'true')
    const response = await fetchWithTokenRefresh(url.toString())
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const body = (await response.json()) as { data?: Array<{ roomTypes?: Array<Record<string, any>> }> }
    const room = body.data?.[0]?.roomTypes?.find((r) => String(r.id) === getRoomId())
    const priceRule = (room?.priceRules as Array<Record<string, any>> | undefined)?.find((r) => r?.priceFor) ?? room?.priceRules?.[0]
    if (!room || !priceRule) throw new Error('room or price rule not found')
    const rule: GuestRule = {
      includedGuests: num(priceRule.priceFor?.upToPersonValue) ?? 2,
      extraAdult: num(priceRule.extraPerson) ?? 0,
      extraChild: num(priceRule.extraChild) ?? 0,
      maxGuests: num(room.maxPeople) ?? 10,
    }
    cachedRule = { rule, at: Date.now() }
    return rule
  } catch (err) {
    console.error('[directQuote] price rule request failed:', err instanceof Error ? err.message : err)
    // A stale rule is better than refusing every booking while Beds24 is briefly unreachable.
    return cachedRule?.rule ?? null
  }
}

/**
 * Adults fill the included guests first, then children. Each guest beyond them is
 * charged per night: an adult at extraAdult, a child at extraChild.
 */
export function extraGuests(rule: GuestRule, numAdult: number, numChild: number) {
  const extraAdults = Math.max(0, numAdult - rule.includedGuests)
  const freeSlotsForChildren = Math.max(0, rule.includedGuests - numAdult)
  const extraChildren = Math.max(0, numChild - freeSlotsForChildren)
  return { extraAdults, extraChildren }
}

// ─── The quote ───

export interface Quote {
  checkIn: string
  checkOut: string
  nights: number
  nightly: Array<{ date: string; price: number }>
  basePrice: number
  numAdult: number
  numChild: number
  extraAdults: number
  extraChildren: number
  adultSurcharge: number
  childSurcharge: number
  totalSurcharge: number
  /** Nights and extra guests, before the direct booking discount. */
  fullPrice: number
  discount: number
  /** What the guest pays. */
  total: number
  minStay: number
}

export type QuoteResult =
  | { ok: true; quote: Quote }
  | { ok: false; status: number; code: 'invalid' | 'min_stay' | 'unavailable' | 'no_price' | 'beds24'; error: string; minStay?: number }

const fail = (status: number, code: Extract<QuoteResult, { ok: false }>['code'], error: string, minStay?: number): Extract<QuoteResult, { ok: false }> =>
  ({ ok: false, status, code, error, ...(minStay ? { minStay } : {}) })

export interface QuoteInput {
  checkIn: unknown
  checkOut: unknown
  numAdult?: unknown
  numChild?: unknown
}

/** The live quote. Everything that charges a card must use this one. */
export async function quoteStay(input: QuoteInput): Promise<QuoteResult> {
  const parsed = parseInput(input)
  if ('ok' in parsed) return parsed
  const [days, rule] = await Promise.all([fetchCalendar(parsed.checkIn, addDays(parsed.checkOut, -1)), getGuestRule()])
  return computeQuote(days, rule, input)
}

function parseInput(input: QuoteInput): Extract<QuoteResult, { ok: false }> | { checkIn: string; checkOut: string; numAdult: number; numChild: number; nights: string[] } {
  const { checkIn, checkOut } = input
  if (!isIsoDate(checkIn) || !isIsoDate(checkOut) || checkOut <= checkIn) {
    return fail(400, 'invalid', 'תאריכי ההגעה והעזיבה אינם תקינים')
  }
  const numAdult = input.numAdult === undefined || input.numAdult === null ? 2 : Number(input.numAdult)
  const numChild = input.numChild === undefined || input.numChild === null ? 0 : Number(input.numChild)
  if (!Number.isInteger(numAdult) || numAdult < 1 || !Number.isInteger(numChild) || numChild < 0) {
    return fail(400, 'invalid', 'מספר האורחים אינו תקין')
  }

  const lastNight = addDays(checkOut, -1)
  const nights = dateRange(checkIn, lastNight)
  if (nights.length > 60) return fail(400, 'invalid', 'לא ניתן להזמין יותר מ-60 לילות באתר')

  return { checkIn, checkOut, numAdult, numChild, nights }
}

/** The price of a stay from an already loaded calendar and price rule (null = Beds24 could not be read). */
export function computeQuote(days: CalendarDay[] | null, rule: GuestRule | null, input: QuoteInput): QuoteResult {
  const parsed = parseInput(input)
  if ('ok' in parsed) return parsed
  const { checkIn, checkOut, numAdult, numChild, nights } = parsed

  if (!days || !rule) return fail(502, 'beds24', 'לא ניתן לחשב מחיר כרגע. נסו שוב בעוד רגע.')
  if (numAdult + numChild > rule.maxGuests) {
    return fail(400, 'invalid', `הדירה מתאימה לעד ${rule.maxGuests} אורחים`)
  }

  const byDate = new Map(days.map((d) => [d.date, d]))
  const nightly: Quote['nightly'] = []
  let minStay = 1
  for (const date of nights) {
    const day = byDate.get(date)
    if (!day || isClosed(day)) return fail(409, 'unavailable', 'חלק מהתאריכים שנבחרו כבר אינם פנויים')
    if (day.price === undefined || day.price <= 0) return fail(409, 'no_price', 'אין מחיר לחלק מהתאריכים שנבחרו')
    // Beds24 checks every night of the stay against its own minimum, so the strictest one applies.
    minStay = Math.max(minStay, day.minStay ?? 1)
    nightly.push({ date, price: day.price })
  }
  if (nights.length < minStay) {
    return fail(422, 'min_stay', `בתאריכים האלה אפשר להזמין לפחות ${minStay} לילות`, minStay)
  }

  const { extraAdults, extraChildren } = extraGuests(rule, numAdult, numChild)
  const basePrice = nightly.reduce((sum, n) => sum + n.price, 0)
  const adultSurcharge = extraAdults * rule.extraAdult * nights.length
  const childSurcharge = extraChildren * rule.extraChild * nights.length
  const totalSurcharge = adultSurcharge + childSurcharge
  const fullPrice = Math.round((basePrice + totalSurcharge) * 100) / 100
  const { discount, total } = applyDirectDiscount(fullPrice)

  return {
    ok: true,
    quote: {
      checkIn, checkOut, nights: nights.length, nightly, basePrice, numAdult, numChild,
      extraAdults, extraChildren, adultSurcharge, childSurcharge, totalSurcharge, fullPrice, discount, total, minStay,
    },
  }
}
