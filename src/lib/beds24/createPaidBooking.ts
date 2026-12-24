/**
 * Records a booking that the guest has already paid for in Beds24.
 *
 * Beds24 has no idempotency key, and it saves an overlapping booking without complaint. So after
 * an attempt whose result is unknown (timeout, 5xx, unreadable reply), the booking is looked up
 * first and is sent again only when Beds24 confirms that it isn't there.
 *
 * This file has no imports, so that the tests can run it directly with stubs.
 */

const MAX_ATTEMPTS = 3
const RETRY_DELAYS_MS = [3_000, 10_000]
const POST_TIMEOUT_MS = 20_000
const LOOKUP_TIMEOUT_MS = 10_000
/** Waiting time when Beds24 reports that its quota is used up but not when it resets. */
const DEFAULT_QUOTA_WAIT_MS = 60_000
/** No attempt starts later than this, so that the alert still fits in the function's time limit. */
const RETRY_BUDGET_MS = 200_000

export type FailureReason = 'quota' | 'rejected' | 'unreachable' | 'dates_taken' | 'not_configured'

export type PaidBookingResult =
  | { ok: true; bookingId: string; attempts: number; foundExisting: boolean }
  | {
      ok: false
      reason: FailureReason
      /** Beds24 may hold the booking even though it was not confirmed. */
      mayExist: boolean
      attempts: number
      details: string
    }

export interface PaidBookingDeps {
  baseUrl: string
  /** Must not repeat a POST by itself after a 5xx, or it could create the booking twice. */
  request: (url: string, init: RequestInit) => Promise<Response>
  /** Text in the booking's notes that no other booking has. */
  marker: string
  onAttemptFailed?: (info: { attempt: number; step: 'create' | 'lookup'; details: string }) => Promise<void>
  sleep?: (ms: number) => Promise<void>
  now?: () => number
}

type Failure = { details: string; reason: FailureReason; waitMs?: number }
type CreateOutcome = { kind: 'created'; id: string } | ({ kind: 'not_created' | 'unknown' } & Failure)
type LookupOutcome = { kind: 'found'; id: string } | { kind: 'absent' } | ({ kind: 'conflict' | 'error' } & Failure)

type Json = Record<string, unknown>
const asObject = (value: unknown): Json => (value && typeof value === 'object' ? (value as Json) : {})
const errorText = (err: unknown) => (err instanceof Error ? err.message : String(err))

function quotaWaitMs(response: Response): number {
  // Beds24 sends the first name; its OpenAPI file documents the second.
  const header =
    response.headers.get('x-five-min-limit-resets-in') ?? response.headers.get('x-fivemincreditlimit-resetsin')
  const seconds = Number(header)
  return header && Number.isFinite(seconds) && seconds >= 0 ? (seconds + 2) * 1000 : DEFAULT_QUOTA_WAIT_MS
}

async function httpFailure(response: Response): Promise<Failure> {
  const body = await response.text().catch(() => '')
  const details = `Beds24 HTTP ${response.status}: ${body.slice(0, 500)}`
  if (response.status === 429) return { details, reason: 'quota', waitMs: quotaWaitMs(response) }
  return { details, reason: response.status >= 500 || response.status === 408 ? 'unreachable' : 'rejected' }
}

async function create(booking: Json, deps: PaidBookingDeps): Promise<CreateOutcome> {
  try {
    const response = await deps.request(`${deps.baseUrl}/bookings`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify([booking]),
      signal: AbortSignal.timeout(POST_TIMEOUT_MS),
    })
    if (!response.ok) {
      const failure = await httpFailure(response)
      return { kind: failure.reason === 'unreachable' ? 'unknown' : 'not_created', ...failure }
    }

    const body: unknown = await response.json()
    const item = asObject(Array.isArray(body) ? body[0] : body)
    const id = asObject(item.new).id ?? item.bookingId
    // An id means that the booking exists, even if one of its sub-items was refused.
    if (id) return { kind: 'created', id: String(id) }

    const details = `Beds24 reply without a booking id: ${JSON.stringify(body).slice(0, 500)}`
    return item.success === false
      ? { kind: 'not_created', reason: 'rejected', details }
      : { kind: 'unknown', reason: 'unreachable', details }
  } catch (err) {
    return { kind: 'unknown', reason: 'unreachable', details: errorText(err) }
  }
}

async function lookup(booking: Json, deps: PaidBookingDeps): Promise<LookupOutcome> {
  const query = new URLSearchParams({
    roomId: String(booking.roomId),
    arrival: String(booking.arrival),
    departure: String(booking.departure),
  })
  try {
    const response = await deps.request(`${deps.baseUrl}/bookings?${query}`, {
      method: 'GET',
      signal: AbortSignal.timeout(LOOKUP_TIMEOUT_MS),
    })
    if (!response.ok) return { kind: 'error', ...(await httpFailure(response)) }

    const body = asObject(await response.json())
    if (body.success === false || !Array.isArray(body.data)) {
      return { kind: 'error', reason: 'unreachable', details: `Unexpected lookup reply: ${JSON.stringify(body).slice(0, 500)}` }
    }
    const sameStay = body.data
      .map(asObject)
      .filter((b) => b.arrival === booking.arrival && b.departure === booking.departure && b.status !== 'cancelled')
    const ours = sameStay.find((b) => typeof b.notes === 'string' && b.notes.includes(deps.marker))
    if (ours?.id) return { kind: 'found', id: String(ours.id) }
    if (sameStay.length > 0) {
      return {
        kind: 'conflict',
        reason: 'dates_taken',
        details: `Beds24 already has a booking for these dates: ${sameStay.map((b) => b.id).join(', ')}`,
      }
    }
    return { kind: 'absent' }
  } catch (err) {
    return { kind: 'error', reason: 'unreachable', details: errorText(err) }
  }
}

export async function createPaidBooking(booking: Json, deps: PaidBookingDeps): Promise<PaidBookingResult> {
  const sleep = deps.sleep ?? ((ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms)))
  const now = deps.now ?? Date.now
  const startedAt = now()

  let last: Failure = { details: '', reason: 'unreachable' }
  let attempts = 0
  // True once an attempt may have reached Beds24. From then on, never send without looking first.
  let uncertain = false

  for (let round = 1; round <= MAX_ATTEMPTS; round++) {
    if (round > 1) {
      const waitMs = last.waitMs ?? RETRY_DELAYS_MS[round - 2]
      if (now() - startedAt + waitMs > RETRY_BUDGET_MS) break
      await sleep(waitMs)
    }

    if (uncertain) {
      const seen = await lookup(booking, deps)
      if (seen.kind === 'found') return { ok: true, bookingId: seen.id, attempts, foundExisting: true }
      if (seen.kind !== 'absent') {
        last = seen
        await deps.onAttemptFailed?.({ attempt: round, step: 'lookup', details: seen.details })
        if (seen.kind === 'conflict') {
          return { ok: false, reason: seen.reason, mayExist: true, attempts, details: seen.details }
        }
        continue
      }
    }

    attempts++
    const outcome = await create(booking, deps)
    if (outcome.kind === 'created') return { ok: true, bookingId: outcome.id, attempts, foundExisting: false }
    last = outcome
    if (outcome.kind === 'unknown') uncertain = true
    await deps.onAttemptFailed?.({ attempt: round, step: 'create', details: outcome.details })
  }

  // The last attempt may have been recorded too, so look once more before reporting a failure.
  let mayExist = uncertain
  if (uncertain) {
    await sleep(RETRY_DELAYS_MS[0])
    const seen = await lookup(booking, deps)
    if (seen.kind === 'found') return { ok: true, bookingId: seen.id, attempts, foundExisting: true }
    if (seen.kind === 'absent') mayExist = false
  }
  return { ok: false, reason: last.reason, mayExist, attempts, details: last.details }
}
