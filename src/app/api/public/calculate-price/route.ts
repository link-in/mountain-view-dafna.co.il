import { NextResponse } from 'next/server'
import { quoteStay } from '@/lib/pricing/directQuote'
import type { QuoteResult } from '@/lib/pricing/directQuote'
import { getPublicRates, quoteFromRates } from '@/lib/pricing/publicRates'

export const dynamic = 'force-dynamic'
export const revalidate = 0

/**
 * Public API endpoint: the exact price for dates and guests, the same as on
 * Airbnb and Booking.com (Beds24 price + the room's extra-guest charges).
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

/**
 * The same quote as a plain link, for AI assistants and other readers that can only open URLs:
 * ?checkIn=YYYY-MM-DD&checkOut=YYYY-MM-DD&numAdult=2&numChild=0
 * Read only, and served from a calendar cached for up to 10 minutes.
 */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams
  return respond(
    quoteFromRates(await getPublicRates(), {
      checkIn: params.get('checkIn'),
      checkOut: params.get('checkOut'),
      numAdult: params.get('numAdult') || undefined,
      numChild: params.get('numChild') || undefined,
    }),
  )
}

function respond(result: QuoteResult) {
  if (!result.ok) {
    return NextResponse.json(
      { error: result.error, code: result.code, ...(result.minStay ? { minStay: result.minStay } : {}) },
      { status: result.status },
    )
  }

  const q = result.quote
  return NextResponse.json({
    success: true,
    price: q.total,
    currency: 'ILS',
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
      minStay: q.minStay,
    },
  })
}
