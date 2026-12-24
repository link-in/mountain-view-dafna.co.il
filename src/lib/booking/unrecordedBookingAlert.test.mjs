import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildUnrecordedBookingMessage, sendOwnerAlert } from './unrecordedBookingAlert.ts'

const details = {
  guest: { firstName: 'דנה', lastName: 'כהן', phone: '0501234567', email: 'dana@example.com', checkIn: '2027-01-10', checkOut: '2027-01-12', numAdult: 2, numChild: 1 },
  amountShekels: 1800,
  transactionId: '77',
  reason: 'quota',
  mayExist: false,
}

test('the message has the guest, the dates, the amount and the transaction', () => {
  const message = buildUnrecordedBookingMessage(details)
  for (const part of ['דנה כהן', '0501234567', 'dana@example.com', '2027-01-10', '2027-01-12', '1,800', '77', 'ילדים: 1', 'לא נרשמה']) {
    assert.ok(message.includes(part), part)
  }
})

test('an unclear result asks the owner to check before recording by hand', () => {
  assert.match(buildUnrecordedBookingMessage({ ...details, mayExist: true }), /לבדוק ב-Beds24/)
})

test('the alert is tried again once, and a second failure is reported', async () => {
  let calls = 0
  const secondWorks = async () => ({ success: ++calls === 2, provider: 'stub', error: 'down' })
  assert.deepEqual(await sendOwnerAlert('1', 'm', secondWorks), { sent: true })
  assert.equal(calls, 2)
  const throws = async () => { throw new Error('network') }
  assert.deepEqual(await sendOwnerAlert('1', 'm', throws), { sent: false, error: 'network' })
})
