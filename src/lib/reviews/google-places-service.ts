/** Google reviews, through the Places API. Google returns five reviews at most. */

import type { ReviewRow } from './mapReviews'

export const isGoogleConfigured = () => Boolean(process.env.GOOGLE_PLACES_API_KEY && process.env.GOOGLE_PLACE_ID)

interface PlaceReview {
  time: number
  author_name: string
  profile_photo_url?: string
  rating: number
  text?: string
}

export async function fetchGoogleReviews(): Promise<ReviewRow[]> {
  const query = new URLSearchParams({
    place_id: process.env.GOOGLE_PLACE_ID!,
    key: process.env.GOOGLE_PLACES_API_KEY!,
    fields: 'reviews',
    language: 'he',
    reviews_sort: 'newest',
    reviews_no_translations: 'true',
  })
  const response = await fetch(`https://maps.googleapis.com/maps/api/place/details/json?${query}`, {
    signal: AbortSignal.timeout(20_000),
  })
  const data = await response.json()
  if (data.status !== 'OK') throw new Error(`Google Places: ${data.status}`)

  const reviews: PlaceReview[] = data.result?.reviews ?? []
  return reviews
    .filter((review) => review.text?.trim())
    .map((review) => ({
      external_id: `google_places_${review.time}_${review.author_name}`,
      user_name: review.author_name,
      user_image: review.profile_photo_url ?? '',
      location: 'Google',
      rating: review.rating,
      review_date: new Date(review.time * 1000),
      comment: review.text!.trim(),
      source: 'google' as const,
      raw_data: review,
    }))
}
