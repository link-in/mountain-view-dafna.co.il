/**
 * Daily reviews sync: reads the reviews of every platform and saves them in the `reviews` table.
 * A platform that fails is reported in `errors` and doesn't stop the others.
 */

import { createAdminClient } from '@/lib/supabase/server'
import { fetchAirbnbReviews, fetchBookingReviews } from './beds24-reviews'
import { fetchGoogleReviews, isGoogleConfigured } from './google-places-service'
import { UNNAMED_AIRBNB_GUEST, type ReviewRow } from './mapReviews'

export interface SyncStats {
  saved: Record<string, number>
  skipped: string[]
  errors: string[]
}

export async function syncAllReviews(): Promise<SyncStats> {
  const stats: SyncStats = { saved: {}, skipped: [], errors: [] }
  const sources: [string, () => Promise<ReviewRow[]>][] = [
    ['airbnb', fetchAirbnbReviews],
    ['booking', fetchBookingReviews],
  ]
  if (isGoogleConfigured()) sources.push(['google', fetchGoogleReviews])
  else stats.skipped.push('google: GOOGLE_PLACES_API_KEY and GOOGLE_PLACE_ID are not configured')

  await Promise.all(
    sources.map(async ([source, fetchReviews]) => {
      try {
        const reviews = await fetchReviews()
        await saveReviews(reviews)
        stats.saved[source] = reviews.length
      } catch (error) {
        stats.errors.push(`${source}: ${error instanceof Error ? error.message : String(error)}`)
      }
    }),
  )
  return stats
}

/**
 * Keeps what the owner changed by hand: a name that was corrected, and `is_active` of a review
 * that was hidden. New rows get `is_active = true` from the table's default.
 */
async function saveReviews(reviews: ReviewRow[]): Promise<void> {
  if (reviews.length === 0) return
  const supabase = createAdminClient()

  const { data: existing, error: readError } = await supabase
    .from('reviews')
    .select('external_id, user_name')
    .in('external_id', reviews.map((review) => review.external_id))
  if (readError) throw new Error(`reading reviews: ${readError.message}`)

  const names = new Map((existing ?? []).map((row) => [row.external_id as string, row.user_name as string]))
  const rows = reviews.map((review) => {
    const savedName = names.get(review.external_id)
    const keepName = savedName && !savedName.startsWith(UNNAMED_AIRBNB_GUEST)
    return {
      ...review,
      user_name: keepName ? savedName : review.user_name,
      review_date: review.review_date.toISOString(),
      host_response: review.host_response ?? null,
    }
  })

  const { error } = await supabase.from('reviews').upsert(rows, { onConflict: 'external_id' })
  if (error) throw new Error(`saving reviews: ${error.message}`)
}
