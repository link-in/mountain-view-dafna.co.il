/**
 * The site in two languages: Hebrew at / and English at /en.
 * Texts sit next to the component that shows them, as { he, en }.
 */
export type Locale = 'he' | 'en'

export const dirOf = (locale: Locale) => (locale === 'he' ? 'rtl' : 'ltr')
export const homePath = (locale: Locale) => (locale === 'he' ? '/' : '/en')
export const pricesPath = (locale: Locale) => (locale === 'he' ? '/prices' : '/en/prices')
/** For Intl. British English writes 27 December, so nobody reads the month as the day. */
export const intlLocale = (locale: Locale) => (locale === 'he' ? 'he-IL' : 'en-GB')

/** hreflang links, the same on both versions of a page. */
export const languageAlternates = (path: (locale: Locale) => string) => ({
  he: path('he'),
  en: path('en'),
  'x-default': path('en'),
})

export const nightsText = (locale: Locale, count: number) =>
  locale === 'he'
    ? count === 1 ? 'לילה אחד' : `${count} לילות`
    : count === 1 ? '1 night' : `${count} nights`

export const guestsText = (locale: Locale, adults: number, children: number) =>
  locale === 'he'
    ? `${adults === 1 ? 'מבוגר אחד' : `${adults} מבוגרים`}${children === 0 ? '' : children === 1 ? ' וילד אחד' : ` ו-${children} ילדים`}`
    : `${adults === 1 ? '1 adult' : `${adults} adults`}${children === 0 ? '' : children === 1 ? ' and 1 child' : ` and ${children} children`}`

export interface StayProblem {
  code?: string
  /** The server's message, in Hebrew. */
  error?: string
  minStay?: number
  price?: number
}

/** Why a stay can't be priced or booked. The server answers in Hebrew with a code, and the code gives the English text. */
export function stayProblemText(locale: Locale, problem: StayProblem | null | undefined, fallback: string): string {
  if (locale === 'he') return problem?.error || fallback
  switch (problem?.code) {
    case 'invalid':
      return 'Please check the dates and the number of guests.'
    case 'min_stay':
      return problem.minStay ? `The minimum stay on these dates is ${nightsText('en', problem.minStay)}.` : 'This stay is shorter than the minimum for these dates.'
    case 'unavailable':
      return 'Some of these nights are no longer available.'
    case 'no_price':
      return 'Some of these nights have no price yet.'
    case 'beds24':
      return 'We can’t show a price right now. Please try again in a moment.'
    case 'price_changed':
      return `The price is now ₪${problem.price?.toLocaleString('en-US')}. Please check the new total and try again.`
    default:
      return fallback
  }
}

/** The payment pages have one address for both languages, so the booking form leaves the guest's language here. */
const BOOKING_LOCALE_KEY = 'booking-locale'

export function rememberBookingLocale(locale: Locale) {
  try {
    sessionStorage.setItem(BOOKING_LOCALE_KEY, locale)
  } catch {
    // Storage can be blocked. The payment pages then show Hebrew.
  }
}

export function readBookingLocale(): Locale {
  try {
    return sessionStorage.getItem(BOOKING_LOCALE_KEY) === 'en' ? 'en' : 'he'
  } catch {
    return 'he'
  }
}
