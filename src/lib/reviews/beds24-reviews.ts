/** Airbnb and Booking.com reviews, through Beds24. Every function throws when Beds24 doesn't answer properly. */

import { fetchWithTokenRefresh } from '../beds24/tokenManager'
import { guestNamesByCode, mapAirbnbReviews, mapBookingReviews, type ReviewRow } from './mapReviews'

const BEDS24_API_BASE = process.env.BEDS24_API_BASE_URL || 'https://api.beds24.com/v2'
const MAX_PAGES = 10

async function fetchAll(path: string, params: Record<string, string>): Promise<unknown[]> {
  const rows: unknown[] = []
  for (let page = 1; page <= MAX_PAGES; page++) {
    const query = new URLSearchParams(page === 1 ? params : { ...params, page: String(page) })
    const response = await fetchWithTokenRefresh(`${BEDS24_API_BASE}${path}?${query}`, {
      signal: AbortSignal.timeout(20_000),
    })
    const result = await response.json().catch(() => null)
    if (!response.ok || !Array.isArray(result?.data)) {
      throw new Error(`Beds24 ${path}: ${response.status} ${result?.error ?? 'unexpected reply'}`)
    }
    rows.push(...result.data)
    if (!result.pages?.nextPageExists) break
  }
  return rows
}

const yearsAgo = (years: number) => {
  const date = new Date()
  date.setUTCFullYear(date.getUTCFullYear() - years)
  return date.toISOString().slice(0, 10)
}

function requiredEnv(name: string): string {
  const value = process.env[name]
  if (!value) throw new Error(`${name} is not configured`)
  return value
}

export async function fetchAirbnbReviews(): Promise<ReviewRow[]> {
  const reviews = await fetchAll('/channels/airbnb/reviews', { roomId: requiredEnv('BEDS24_ROOM_ID') })
  if (reviews.length === 0) return []

  // Airbnb sends reviews without a name, so it comes from the booking with the same confirmation code
  let names = new Map<string, string>()
  try {
    names = guestNamesByCode(
      await fetchAll('/bookings', {
        propertyId: requiredEnv('BEDS24_PROPERTY_ID'),
        arrivalFrom: yearsAgo(3),
        arrivalTo: new Date().toISOString().slice(0, 10),
      }),
    )
  } catch (error) {
    console.warn('[reviews] guest names are unavailable, saving without them:', error)
  }
  return mapAirbnbReviews(reviews, names)
}

export async function fetchBookingReviews(): Promise<ReviewRow[]> {
  return mapBookingReviews(
    await fetchAll('/channels/booking/reviews', { propertyId: requiredEnv('BEDS24_PROPERTY_ID'), from: yearsAgo(2) }),
  )
}
