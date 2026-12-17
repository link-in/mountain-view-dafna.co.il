import { NextResponse } from 'next/server'
import { quoteStay } from '@/lib/pricing/directQuote'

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
