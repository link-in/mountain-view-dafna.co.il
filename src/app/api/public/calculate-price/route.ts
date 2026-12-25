import { NextResponse } from 'next/server'
import { DIRECT_DISCOUNT_PERCENT } from '@/lib/pricing/directDiscount'
import { quoteStay } from '@/lib/pricing/directQuote'
import type { QuoteResult } from '@/lib/pricing/directQuote'
import { closestStays, getPublicRates, quoteFromRates, stayUrl } from '@/lib/pricing/publicRates'

export const dynamic = 'force-dynamic'
export const revalidate = 0

/**
 * Public API endpoint: the exact price for dates and guests (Beds24 price + the
 * room's extra-guest charges, minus the direct booking discount).
 * Answers 422 when the stay is shorter than the minimum stay, 409 when a
 * date is closed, 400 on bad input and 502 when Beds24 cannot be read.
 */
export async function POST(request: Request) {
  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 })
  }

  const result = await quoteStay({
    checkIn: body?.checkIn,
    checkOut: body?.checkOut,
    numAdult: body?.numAdult,
    numChild: body?.numChild,
  })
  return respond(result)
}

// GET readers are often not Hebrew speakers.
const REASONS_EN = {
  invalid: 'The dates or the number of guests are not valid',
  min_stay: 'The stay is shorter than the minimum stay for these dates',
  unavailable: 'Some of these nights are taken',
  no_price: 'Some of these nights have no price yet',
  beds24: 'Prices cannot be read right now, try again in a minute',
} as const

/**
 * The same quote as a plain link, for AI assistants and other readers that can only open URLs:
 * ?checkIn=YYYY-MM-DD&checkOut=YYYY-MM-DD&numAdult=2&numChild=0 (the names used by /prices work too).
 * Read only, and served from a calendar cached for up to 10 minutes.
 *
 * A stay that cannot be booked is an answer, not a failure, so it returns 200 with available: false:
 * most assistants drop the body of an error response and would only report that the link is broken.
 */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams
  const read = (...names: string[]) => names.map((name) => params.get(name)).find(Boolean)
  const input = {
    checkIn: read('checkIn', 'checkin'),
    checkOut: read('checkOut', 'checkout'),
    numAdult: read('numAdult', 'adults'),
    numChild: read('numChild', 'children'),
  }
  const rates = await getPublicRates()
  const result = quoteFromRates(rates, input)
  if (result.ok) return respond(result, { available: true, bookingUrl: stayUrl('/', result.quote) })

  const reason = { code: result.code, error: result.error, message: REASONS_EN[result.code] }
  if (result.code === 'invalid' || result.code === 'beds24') {
    return NextResponse.json(reason, { status: result.status })
  }
  return NextResponse.json({
    success: false,
    available: false,
    ...reason,
    ...(result.minStay ? { minStay: result.minStay } : {}),
    closestFreeDates: closestStays(rates, result, input).map((q) => ({
      checkIn: q.checkIn,
      checkOut: q.checkOut,
      price: q.total,
      currency: 'ILS',
      bookingUrl: stayUrl('/', q),
    })),
  })
}

function respond(result: QuoteResult, extra: Record<string, unknown> = {}) {
  if (!result.ok) {
    return NextResponse.json(
      { error: result.error, code: result.code, ...(result.minStay ? { minStay: result.minStay } : {}) },
      { status: result.status },
    )
  }

  const q = result.quote
  return NextResponse.json({
    success: true,
    ...extra,
    price: q.total,
    currency: 'ILS',
    priceBeforeDiscount: q.fullPrice,
    directBookingDiscount: q.discount,
    directBookingDiscountPercent: DIRECT_DISCOUNT_PERCENT,
    checkIn: q.checkIn,
    checkOut: q.checkOut,
    breakdown: {
      basePrice: q.basePrice,
      nights: q.nights,
      numAdult: q.numAdult,
      numChild: q.numChild,
      extraAdults: q.extraAdults,
      extraChildren: q.extraChildren,
      adultSurcharge: q.adultSurcharge,
      childSurcharge: q.childSurcharge,
      totalSurcharge: q.totalSurcharge,
      fullPrice: q.fullPrice,
      discount: q.discount,
      minStay: q.minStay,
    },
  })
}
