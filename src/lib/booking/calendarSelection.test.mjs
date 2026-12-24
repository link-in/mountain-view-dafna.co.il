// Run with `npm test`: Node's built-in test runner, no extra dependency (needs Node 22.18 or newer).
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getDayAction } from './calendarSelection.ts'

const free = (minStay = 2) => ({ available: true, minStay })
const taken = (minStay = 1) => ({ available: false, minStay })

// The live calendar on 24.12.2026, around the reported bug.
const nights = {
  '2026-12-26': taken(),
  '2026-12-27': free(),
  '2026-12-28': free(),
  '2026-12-29': taken(),
  '2026-12-30': taken(),
  '2026-12-31': taken(2),
  '2027-01-01': free(1),
  '2027-01-02': taken(),
  '2027-01-03': free(),
  '2027-01-04': free(),
  '2027-01-05': free(),
  '2027-01-30': free(),
  '2027-01-31': free(),
  '2027-02-01': free(),
  '2027-02-02': free(),
  '2027-02-03': free(),
  '2027-02-04': taken(2),
}
const act = (date, checkIn = null, checkOut = null, overrides = {}) =>
  getDayAction(date, { today: '2026-12-24', checkIn, checkOut, nights, ...overrides })

test('free nights, check-out on a taken day: allowed', () => {
  assert.deepEqual(act('2026-12-29', '2026-12-27'), { type: 'check-out' })
  assert.deepEqual(act('2027-01-02', '2027-01-01'), { type: 'check-out' })
  assert.deepEqual(act('2027-02-04', '2027-02-02'), { type: 'check-out' })
})

test('a taken night inside the stay: never a check-out', () => {
  assert.deepEqual(act('2026-12-30', '2026-12-27'), { type: 'blocked' })
  // A free day beyond the taken night starts a new stay, as before.
  assert.deepEqual(act('2027-01-03', '2026-12-27'), { type: 'check-in' })
})

test('a taken day is never a check-in', () => {
  assert.deepEqual(act('2026-12-29'), { type: 'blocked' })
  assert.deepEqual(act('2026-12-26', '2026-12-27'), { type: 'blocked' })
  assert.deepEqual(act('2026-12-29', '2026-12-29'), { type: 'blocked' })
  assert.deepEqual(act('2026-12-29', '2027-01-03', '2027-01-05'), { type: 'blocked' })
})

test('a taken check-in night (a link with old dates) allows no check-out', () => {
  assert.deepEqual(act('2026-12-31', '2026-12-30'), { type: 'blocked' })
  assert.deepEqual(act('2027-01-01', '2026-12-31'), { type: 'check-in' })
})

test('fewer nights than the minimum: refused with the required number, on a taken or a free day', () => {
  assert.deepEqual(act('2026-12-29', '2026-12-28'), { type: 'min-stay', requiredNights: 2 })
  assert.deepEqual(act('2027-01-04', '2027-01-03'), { type: 'min-stay', requiredNights: 2 })
})

test('the strictest minimum of any night applies, but not the minimum of the check-out day', () => {
  const custom = { '2027-03-01': free(1), '2027-03-02': free(3), '2027-03-03': taken(7), '2027-03-04': free(1) }
  assert.deepEqual(act('2027-03-03', '2027-03-01', null, { nights: custom }), { type: 'min-stay', requiredNights: 3 })
  assert.deepEqual(act('2027-03-02', '2027-03-01', null, { nights: custom }), { type: 'check-out' })
})

test('check-out on a free day works as before', () => {
  assert.deepEqual(act('2027-01-05', '2027-01-03'), { type: 'check-out' })
})

test('a stay across months, with both months loaded', () => {
  assert.deepEqual(act('2027-02-01', '2027-01-30'), { type: 'check-out' })
  assert.deepEqual(act('2027-02-04', '2027-01-31'), { type: 'check-out' })
  assert.deepEqual(act('2027-02-01', '2027-01-31'), { type: 'min-stay', requiredNights: 2 })
})

test('a free day before the check-in, or after a finished selection, starts over', () => {
  assert.deepEqual(act('2026-12-27', '2027-01-03'), { type: 'check-in' })
  assert.deepEqual(act('2026-12-27', '2027-01-03', '2027-01-05'), { type: 'check-in' })
})

test('past days and days without data are blocked', () => {
  assert.deepEqual(act('2026-12-27', null, null, { today: '2026-12-28' }), { type: 'blocked' })
  assert.deepEqual(act('2027-06-01'), { type: 'blocked' })
})
