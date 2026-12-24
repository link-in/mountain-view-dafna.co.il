/**
 * Turns the reviews that Beds24 returns for Airbnb and Booking.com into rows for the site.
 *
 * A review without a score or without text is left out: a score is never made up.
 * This file has no imports, so that the tests can run it directly.
 */

export interface ReviewRow {
  external_id: string
  user_name: string
  user_image: string
  location: string
  rating: number
  review_date: Date
  comment: string
  source: 'airbnb' | 'booking' | 'google'
  host_response?: string
  raw_data: unknown
}

/** Names that start with this are placeholders, and a later sync may replace them. */
export const UNNAMED_AIRBNB_GUEST = 'Airbnb Guest'

/* eslint-disable @typescript-eslint/no-explicit-any */

const avatar = (name: string, background: string) =>
  `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=${background}&color=fff&size=128`

function parseDate(...values: unknown[]): Date | null {
  for (const value of values) {
    const date = value ? new Date(value as string) : null
    if (date && !Number.isNaN(date.getTime())) return date
  }
  return null
}

/** `guestNames` maps an Airbnb confirmation code to the guest's first name. */
export function mapAirbnbReviews(data: any[], guestNames: Map<string, string>): ReviewRow[] {
  return data.flatMap((review) => {
    const rating = Math.round(Number(review.overall_rating))
    const date = parseDate(review.submitted_at, review.first_completed_at)
    const comment = String(review.public_review ?? '').trim()
    // Airbnb also lists what the host wrote about the guest, and reviews that aren't public yet
    const isPublicGuestReview = review.reviewer_role !== 'host' && review.hidden !== true
    if (!review.id || !(rating >= 1 && rating <= 5) || !date || !comment || !isPublicGuestReview) return []

    const suffix = String(review.reviewer_id ?? review.id).slice(-4)
    const name = guestNames.get(review.reservation_confirmation_code) ?? `${UNNAMED_AIRBNB_GUEST} ${suffix}`
    return [
      {
        external_id: `airbnb_${review.id}`,
        user_name: name,
        user_image: avatar(name, 'FF5A5F'),
        location: 'Airbnb',
        rating,
        review_date: date,
        comment,
        source: 'airbnb' as const,
        host_response: review.reviewee_response || undefined,
        raw_data: review,
      },
    ]
  })
}

export function mapBookingReviews(data: any[]): ReviewRow[] {
  return data.flatMap((review) => {
    // Booking.com scores are out of 10
    const rating = Math.round(Number(review.scoring?.review_score) / 2)
    const date = parseDate(review.created_timestamp)
    const positive = String(review.content?.positive ?? '').trim()
    const negative = String(review.content?.negative ?? '').trim()
    const comment = [positive, negative && `נקודות לשיפור: ${negative}`].filter(Boolean).join('\n\n')
    if (!review.review_id || !(rating >= 1 && rating <= 5) || !date || !comment) return []

    const name = review.reviewer?.name || 'אנונימי'
    const country = review.reviewer?.country_code?.toUpperCase() || 'IL'
    return [
      {
        external_id: `booking_${review.review_id}`,
        user_name: name,
        user_image: avatar(name, '003580'),
        location: country === 'IL' ? 'ישראל' : country,
        rating,
        review_date: date,
        comment,
        source: 'booking' as const,
        host_response: review.reply?.content || undefined,
        raw_data: review,
      },
    ]
  })
}

/** Confirmation code → first name only, which is what Airbnb itself shows next to a review. */
export function guestNamesByCode(bookings: any[]): Map<string, string> {
  const names = new Map<string, string>()
  for (const booking of bookings) {
    const firstName = String(booking.firstName ?? '').trim()
    if (booking.apiReference && firstName) names.set(String(booking.apiReference), firstName)
  }
  return names
}
