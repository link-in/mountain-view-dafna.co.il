/**
 * The WhatsApp message to the owner when a guest has paid but Beds24 did not record the booking.
 * The type imports are erased, so the tests can run this file directly.
 */
import type { FailureReason } from '@/lib/beds24/createPaidBooking'
import type { WhatsAppMessage, WhatsAppResponse } from '@/lib/whatsapp'

const SEND_ATTEMPTS = 2
const SEND_TIMEOUT_MS = 10_000

const REASONS: Record<FailureReason, string> = {
  quota: 'מכסת הפניות ל-Beds24 נגמרה',
  rejected: 'Beds24 דחה את ההזמנה',
  unreachable: 'לא התקבלה תשובה תקינה מ-Beds24',
  dates_taken: 'ב-Beds24 כבר יש הזמנה לתאריכים האלה',
  not_configured: 'חסרות הגדרות Beds24 באתר',
}

export interface UnrecordedBooking {
  guest: Record<string, unknown>
  amountShekels: number
  transactionId: string
  reason: FailureReason
  mayExist: boolean
}

export function buildUnrecordedBookingMessage({
  guest,
  amountShekels,
  transactionId,
  reason,
  mayExist,
}: UnrecordedBooking): string {
  const text = (value: unknown) => String(value ?? '').trim()
  const numChild = Number(guest.numChild) || 0
  const notes = text(guest.notes)

  return [
    mayExist
      ? '🚨 אורח שילם, ולא ברור אם ההזמנה נרשמה ב-Beds24!'
      : '🚨 אורח שילם, אבל ההזמנה לא נרשמה ב-Beds24!',
    '',
    `👤 אורח: ${`${text(guest.firstName)} ${text(guest.lastName)}`.trim() || 'לא צוין'}`,
    `📱 טלפון: ${text(guest.phone) || 'לא צוין'}`,
    `📧 אימייל: ${text(guest.email) || 'לא צוין'}`,
    `📅 כניסה: ${text(guest.checkIn)}`,
    `📅 יציאה: ${text(guest.checkOut)}`,
    `👥 מבוגרים: ${Number(guest.numAdult) || 1}`,
    ...(numChild > 0 ? [`👶 ילדים: ${numChild}`] : []),
    ...(notes ? [`📝 הערות: ${notes}`] : []),
    `💰 שולם: ₪${amountShekels.toLocaleString()}`,
    `💳 עסקה בקארדקום: ${transactionId}`,
    `⚠️ סיבה: ${REASONS[reason]}`,
    '',
    mayExist
      ? 'מה לעשות: לבדוק ב-Beds24 אם ההזמנה מופיעה. אם לא, לרשום אותה ידנית כדי שהתאריכים ייחסמו.'
      : 'מה לעשות: לרשום את ההזמנה ידנית ב-Beds24 כמה שיותר מהר. עד אז התאריכים עלולים להיות פנויים להזמנה.',
    'האורח לא קיבל הודעת אישור בוואטסאפ.',
  ].join('\n')
}

/** Sends the alert and tries once more if it fails. Never throws. */
export async function sendOwnerAlert(
  to: string,
  message: string,
  send: (message: WhatsAppMessage) => Promise<WhatsAppResponse>,
): Promise<{ sent: boolean; error?: string }> {
  let error: string | undefined
  for (let attempt = 1; attempt <= SEND_ATTEMPTS; attempt++) {
    let timer: ReturnType<typeof setTimeout> | undefined
    try {
      const result = await Promise.race([
        send({ to, message }),
        new Promise<never>((_, reject) => {
          timer = setTimeout(() => reject(new Error('WhatsApp timeout')), SEND_TIMEOUT_MS)
        }),
      ])
      if (result.success) return { sent: true }
      error = result.error
    } catch (err) {
      error = err instanceof Error ? err.message : String(err)
    } finally {
      clearTimeout(timer)
    }
  }
  return { sent: false, error }
}
