import { test } from 'node:test'
import assert from 'node:assert/strict'
import { guestNamesByCode, mapAirbnbReviews, mapBookingReviews } from './mapReviews.ts'

const airbnb = (over = {}) => ({
  id: 9,
  reviewer_id: '55551234',
  overall_rating: 4,
  submitted_at: '2026-11-02T10:00:00Z',
  public_review: ' מקום נעים ',
  reservation_confirmation_code: 'HMABC',
  ...over,
})

test('an Airbnb review gets the first name from its booking, and its real score', () => {
  const names = guestNamesByCode([{ apiReference: 'HMABC', firstName: 'Dana', lastName: 'Levi' }])
  const [review] = mapAirbnbReviews([airbnb()], names)
  assert.equal(review.external_id, 'airbnb_9')
  assert.equal(review.user_name, 'Dana')
  assert.equal(review.rating, 4)
  assert.equal(review.comment, 'מקום נעים')
})

test('an Airbnb review without a booking gets a placeholder name', () => {
  assert.equal(mapAirbnbReviews([airbnb()], new Map())[0].user_name, 'Airbnb Guest 1234')
})

test('Airbnb reviews that must not be shown are left out', () => {
  const rows = [
    airbnb({ overall_rating: null }),
    airbnb({ public_review: '' }),
    airbnb({ submitted_at: null }),
    airbnb({ hidden: true }),
    airbnb({ reviewer_role: 'host' }),
  ]
  assert.deepEqual(mapAirbnbReviews(rows, new Map()), [])
})

test('a Booking.com score out of 10 becomes stars, and both texts are kept', () => {
  const review = {
    review_id: 'x1',
    scoring: { review_score: 8 },
    created_timestamp: '2026-10-01 09:00:00',
    content: { positive: 'נוף יפה', negative: 'רעש' },
    reviewer: { name: 'טל', country_code: 'il' },
  }
  const [row] = mapBookingReviews([review])
  assert.equal(row.rating, 4)
  assert.equal(row.location, 'ישראל')
  assert.equal(row.comment, 'נוף יפה\n\nנקודות לשיפור: רעש')
  assert.deepEqual(mapBookingReviews([{ ...review, scoring: {} }, { ...review, content: {} }]), [])
})
