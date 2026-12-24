import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createPaidBooking } from './createPaidBooking.ts'

const booking = { roomId: 1, arrival: '2027-01-10', departure: '2027-01-12', notes: 'txId=77, authNum=1' }
const json = (body, status = 200, headers = {}) => new Response(JSON.stringify(body), { status, headers })
const created = (id = 500) => json([{ success: true, new: { id } }], 201)
const found = (...data) => json({ success: true, data })
const stay = (id, notes) => ({ id, arrival: booking.arrival, departure: booking.departure, status: 'confirmed', notes })

/** Plays the replies in order. A reply that is an Error is thrown. */
async function run(replies) {
  const calls = []
  const waits = []
  let clock = 0
  const result = await createPaidBooking(booking, {
    baseUrl: 'http://beds24.test',
    marker: 'txId=77,',
    now: () => clock,
    sleep: async (ms) => {
      waits.push(ms)
      clock += ms
    },
    request: async (_url, init) => {
      calls.push(init.method)
      const reply = replies.shift()
      assert.ok(reply, `unexpected ${init.method}`)
      if (reply instanceof Error) throw reply
      return reply
    },
  })
  assert.equal(replies.length, 0, 'every reply is used')
  return { result, calls: calls.join(' '), waits }
}

test('a booking that is recorded at once is sent once', async () => {
  const { result, calls } = await run([created()])
  assert.deepEqual(result, { ok: true, bookingId: '500', attempts: 1, foundExisting: false })
  assert.equal(calls, 'POST')
})

test('quota used up: waits until it resets, then sends again', async () => {
  const { result, calls, waits } = await run([json({}, 429, { 'x-five-min-limit-resets-in': '90' }), created()])
  assert.equal(result.ok, true)
  assert.equal(calls, 'POST POST')
  assert.deepEqual(waits, [92_000])
})

test('quota that resets too late: fails without waiting', async () => {
  const { result, waits } = await run([json({}, 429, { 'x-five-min-limit-resets-in': '290' })])
  assert.equal(result.ok, false)
  assert.equal(result.reason, 'quota')
  assert.equal(result.mayExist, false)
  assert.deepEqual(waits, [])
})

test('timeout after Beds24 recorded the booking: finds it and does not send again', async () => {
  const { result, calls } = await run([new Error('timeout'), found(stay(501, 'x | txId=77, authNum=1'))])
  assert.deepEqual(result, { ok: true, bookingId: '501', attempts: 1, foundExisting: true })
  assert.equal(calls, 'POST GET')
})

test('timeout before Beds24 recorded it: sends again only after checking', async () => {
  const { result, calls } = await run([new Error('timeout'), found(), created()])
  assert.equal(result.ok, true)
  assert.equal(calls, 'POST GET POST')
})

test('502 counts as unknown, not as a refusal', async () => {
  const { calls } = await run([json({}, 502), found(stay(502, 'txId=77, '))])
  assert.equal(calls, 'POST GET')
})

test('unknown result and the lookup fails too: never sends again', async () => {
  const { result, calls } = await run([new Error('timeout'), json({}, 500), json({}, 500), json({}, 500)])
  assert.equal(result.ok, false)
  assert.equal(result.mayExist, true)
  assert.equal(calls, 'POST GET GET GET')
})

test('another booking on the same dates: stops and does not claim it', async () => {
  // txId=770 must not match txId=77
  const { result, calls } = await run([new Error('timeout'), found(stay(503, 'txId=770, '))])
  assert.equal(result.ok, false)
  assert.equal(result.reason, 'dates_taken')
  assert.equal(result.mayExist, true)
  assert.equal(calls, 'POST GET')
})

test('a refusal inside a 201 is a failure, not booking "N/A"', async () => {
  const refused = () => json([{ success: false, errors: [{ field: 'status', message: 'invalid' }] }], 201)
  const { result, calls } = await run([refused(), refused(), refused()])
  assert.equal(result.ok, false)
  assert.equal(result.reason, 'rejected')
  assert.equal(result.mayExist, false)
  assert.match(result.details, /invalid/)
  assert.equal(calls, 'POST POST POST')
})

test('an id with a refused sub-item still counts as recorded', async () => {
  const { result } = await run([json([{ success: false, new: { id: 9 }, errors: [{}] }], 201)])
  assert.equal(result.ok && result.bookingId, '9')
})

test('last attempt times out but was recorded: the final lookup finds it', async () => {
  const { result, calls } = await run([json({}, 400), json({}, 400), new Error('timeout'), found(stay(504, 'txId=77, '))])
  assert.equal(result.ok && result.bookingId, '504')
  assert.equal(calls, 'POST POST POST GET')
})
