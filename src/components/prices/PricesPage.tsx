import type { Metadata } from 'next'
import Link from 'next/link'
import LanguageLink from '@/components/layout/LanguageLink'
import { dirOf, guestsText, homePath, intlLocale, languageAlternates, nightsText, pricesPath, stayProblemText, type Locale } from '@/lib/i18n'
import { property, SITE_URL } from '@/lib/property'
import { directDiscountText } from '@/lib/pricing/directDiscount'
import { addDays } from '@/lib/pricing/directQuote'
import type { GuestRule, Quote } from '@/lib/pricing/directQuote'
import { closestStays, getPublicRates, priceRange, quoteFromRates, ratePeriods, todayInIsrael } from '@/lib/pricing/publicRates'
import styles from './prices.module.css'

const shekels = (amount: number) => `₪${amount.toLocaleString('en-US')}`

const TEXT = {
  he: {
    name: property.name,
    metaTitle: 'מחירים, זמינות והזמנה | נוף הרים בדפנה, יחידת אירוח בגליל העליון',
    metaDescription: 'מחיר ללילה וזמינות מעודכנת ביחידת האירוח נוף הרים בקיבוץ דפנה, בגליל העליון. בוחרים תאריכים ומספר אורחים רואים מחיר סופי, מזמינים ומשלמים באתר.',
    shareTitle: 'מחירים וזמינות | נוף הרים בדפנה',
    photoAlt: 'המטבח ופינת האוכל',
    home: `לדף הבית של ${property.name}`,
    title: `מחירים וזמינות: ${property.name}`,
    description: property.description,
    families: 'למה זה מתאים למשפחות',
    booking: 'איך מזמינים',
    checkIn: 'כניסה',
    checkOut: 'יציאה',
    adults: 'מבוגרים',
    children: 'ילדים',
    show: 'הצגת מחיר',
    free: 'פנוי. מחיר סופי:',
    to: 'עד',
    surcharge: 'תוספת אורחים לכל השהייה:',
    beforeDiscount: 'מחיר לפני הנחה:',
    less: 'פחות',
    book: 'הזמנה ותשלום לתאריכים האלה',
    closest: (guests: string) => `תאריכים פנויים קרובים, ${guests}:`,
    howTitle: 'איך מחושב המחיר',
    how: (range: { min: number; max: number }, rule: GuestRule) => [
      `${shekels(range.min)} עד ${shekels(range.max)} ללילה, לפי התאריך. המחיר ללילה כולל ${rule.includedGuests} אורחים.`,
      `תוספת ללילה: ${shekels(rule.extraAdult)} לכל מבוגר נוסף ו-${shekels(rule.extraChild)} לכל ילד נוסף, עד ${rule.maxGuests} אורחים ביחידה.`,
      'המחיר הסופי נבדק שוב מול לוח ההזמנות לפני התשלום.',
    ],
    tableTitle: 'מחירים וזמינות לחצי השנה הקרובה',
    nights: 'לילות',
    perNight: 'מחיר ללילה',
    minStay: 'מינימום לילות',
    taken: 'תפוס',
    noPrices: 'לא ניתן להציג מחירים כרגע. אפשר לנסות שוב בעוד רגע, או לשאול בוואטסאפ.',
    amenities: 'מה יש ביחידה',
    beds: 'איפה ישנים',
    nearby: 'מה קרוב',
    drive: (minutes: number) => `${minutes} דק' נסיעה`,
    rules: 'שעות וכללי הבית',
    cancellation: 'מדיניות ביטולים',
    questions: 'לשאלות:',
    or: 'או',
    whatsapp: 'וואטסאפ',
  },
  en: {
    name: property.nameEn,
    metaTitle: 'Prices, availability and booking | Mountain View Dafna, Upper Galilee',
    metaDescription: 'Nightly prices and up-to-date availability at Mountain View Dafna, a holiday apartment in Kibbutz Dafna, Upper Galilee. Choose dates and guests to see the final price, then book and pay online.',
    shareTitle: 'Prices and availability | Mountain View Dafna',
    photoAlt: 'The kitchen and dining area',
    home: `${property.nameEn} home page`,
    title: `Prices and availability: ${property.nameEn}`,
    description: property.descriptionEn,
    families: 'Why it suits families',
    booking: 'How to book',
    checkIn: 'Check-in',
    checkOut: 'Check-out',
    adults: 'Adults',
    children: 'Children',
    show: 'Show price',
    free: 'Available. Final price:',
    to: 'to',
    surcharge: 'Extra guests, for the whole stay:',
    beforeDiscount: 'Price before the discount:',
    less: 'off',
    book: 'Book and pay for these dates',
    closest: (guests: string) => `Closest available dates, ${guests}:`,
    howTitle: 'How the price is calculated',
    how: (range: { min: number; max: number }, rule: GuestRule) => [
      `${shekels(range.min)} to ${shekels(range.max)} per night, depending on the date. The nightly price includes ${rule.includedGuests} guests.`,
      `Extra guests, per night: ${shekels(rule.extraAdult)} for each additional adult and ${shekels(rule.extraChild)} for each additional child, up to ${rule.maxGuests} guests.`,
      'All prices are in Israeli shekels (ILS). The final price is checked again against the booking calendar before you pay.',
    ],
    tableTitle: 'Prices and availability for the next six months',
    nights: 'Nights',
    perNight: 'Price per night',
    minStay: 'Minimum nights',
    taken: 'Taken',
    noPrices: 'We can’t show prices right now. Please try again in a moment, or ask us on WhatsApp.',
    amenities: 'What the apartment has',
    beds: 'Where you sleep',
    nearby: 'What is nearby',
    drive: (minutes: number) => `${minutes} minutes by car`,
    rules: 'Hours and house rules',
    cancellation: 'Cancellation policy',
    questions: 'Questions?',
    or: 'or',
    whatsapp: 'WhatsApp',
  },
}

/**
 * Prices and availability without JavaScript: the form is a plain GET, so a guest, a crawler and
 * an AI agent all get the exact price from /prices (or /en/prices) ?checkin=YYYY-MM-DD&checkout=YYYY-MM-DD&adults=2&children=0.
 * Read only; booking and payment stay in the calendar on the homepage.
 */
export const pricesMetadata = (locale: Locale): Metadata => {
  const { metaTitle, metaDescription, shareTitle, photoAlt, name } = TEXT[locale]
  return {
    title: metaTitle,
    description: metaDescription,
    alternates: { canonical: pricesPath(locale), languages: languageAlternates(pricesPath) },
    openGraph: {
      type: 'website',
      locale: locale === 'he' ? 'he_IL' : 'en_US',
      url: pricesPath(locale),
      siteName: name,
      title: shareTitle,
      images: [{ url: property.photos[0], alt: photoAlt }],
    },
  }
}

export type SearchParams = Promise<Record<string, string | string[] | undefined>>

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) || undefined
const dateText = (iso: string, locale: Locale) =>
  new Intl.DateTimeFormat(intlLocale(locale), { weekday: locale === 'he' ? 'long' : 'short', day: 'numeric', month: locale === 'he' ? 'numeric' : 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`))
const stayQuery = (q: Quote) => `checkin=${q.checkIn}&checkout=${q.checkOut}&adults=${q.numAdult}&children=${q.numChild}`

export default async function PricesPage({ locale, searchParams }: { locale: Locale; searchParams: SearchParams }) {
  const text = TEXT[locale]
  const Day = ({ iso }: { iso: string }) => <time dateTime={iso}>{dateText(iso, locale)}</time>

  const params = await searchParams
  const checkIn = first(params.checkin ?? params.checkIn)
  const checkOut = first(params.checkout ?? params.checkOut)
  const adults = Number(first(params.adults) ?? 2)
  const children = Number(first(params.children) ?? 0)
  const today = todayInIsrael()

  const rates = await getPublicRates()
  const result = checkIn || checkOut ? quoteFromRates(rates, { checkIn, checkOut, numAdult: adults, numChild: children }) : null
  const range = rates && priceRange(rates)
  const alternatives = result ? closestStays(rates, result, { checkIn, checkOut, numAdult: adults, numChild: children }) : []

  // Switching language keeps the dates and guests
  const query = new URLSearchParams(
    Object.entries({ checkin: checkIn, checkout: checkOut, adults: first(params.adults), children: first(params.children) }).filter(
      (entry): entry is [string, string] => Boolean(entry[1]),
    ),
  ).toString()
  const otherLanguageQuery = query && `?${query}`

  return (
    <main className={styles.page} dir={dirOf(locale)}>
      <p className={styles.top}>
        <Link href={homePath(locale)}>{text.home}</Link>
        <LanguageLink locale={locale} href={`${pricesPath(locale === 'he' ? 'en' : 'he')}${otherLanguageQuery}`} />
      </p>
      <h1>{text.title}</h1>
      {directDiscountText && <p className={styles.discount}>{directDiscountText.short[locale]}</p>}
      <p>{text.description}</p>
      <h2>{text.families}</h2>
      <ul>
        {property.familyHighlights.map((highlight) => (
          <li key={highlight.en}>{highlight[locale]}</li>
        ))}
      </ul>

      <form action={pricesPath(locale)} method="get" className={styles.form}>
        <label>
          {text.checkIn}
          <input type="date" name="checkin" min={today} defaultValue={checkIn} required />
        </label>
        <label>
          {text.checkOut}
          <input type="date" name="checkout" min={addDays(today, 1)} defaultValue={checkOut} required />
        </label>
        <label>
          {text.adults}
          <select name="adults" defaultValue={String(adults)}>
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <label>
          {text.children}
          <select name="children" defaultValue={String(children)}>
            {[0, 1, 2, 3, 4].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <button type="submit">{text.show}</button>
      </form>

      {result?.ok && (
        <section className={styles.result}>
          <h2>
            {text.free} {shekels(result.quote.total)}
          </h2>
          <p>
            <Day iso={result.quote.checkIn} /> {text.to} <Day iso={result.quote.checkOut} />, {nightsText(locale, result.quote.nights)}, {guestsText(locale, adults, children)}.
          </p>
          <ul>
            {result.quote.nightly.map((night) => (
              <li key={night.date}>
                <Day iso={night.date} />: {shekels(night.price)}
              </li>
            ))}
            {result.quote.totalSurcharge > 0 && <li>{text.surcharge} {shekels(result.quote.totalSurcharge)}</li>}
            {directDiscountText && (
              <>
                <li>{text.beforeDiscount} {shekels(result.quote.fullPrice)}</li>
                <li>
                  <strong>{directDiscountText.line[locale]}: {shekels(result.quote.discount)} {text.less}</strong>
                </li>
              </>
            )}
          </ul>
          <a className={styles.book} href={`${homePath(locale)}?${stayQuery(result.quote)}`}>
            {text.book}
          </a>
        </section>
      )}
      {result && !result.ok && (
        <section className={styles.result}>
          <h2>{stayProblemText(locale, result, text.noPrices)}</h2>
          {alternatives.length > 0 && (
            <>
              <p>{text.closest(guestsText(locale, adults, children))}</p>
              <ul>
                {alternatives.map((q) => (
                  <li key={q.checkIn}>
                    <a href={`${pricesPath(locale)}?${stayQuery(q)}`}>
                      <Day iso={q.checkIn} /> {text.to} <Day iso={q.checkOut} />, {nightsText(locale, q.nights)}: {shekels(q.total)}
                    </a>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      )}

      {rates && range ? (
        <>
          <h2>{text.howTitle}</h2>
          <ul>
            {[...text.how(range, rates.rule), ...(directDiscountText ? [directDiscountText.explained[locale]] : [])].map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>

          <h2>{text.tableTitle}</h2>
          <div className={styles.tableWrap}>
            <table>
              <thead>
                <tr>
                  <th scope="col">{text.nights}</th>
                  <th scope="col">{text.perNight}</th>
                  <th scope="col">{text.minStay}</th>
                </tr>
              </thead>
              <tbody>
                {ratePeriods(rates).map((period) => (
                  <tr key={period.from} className={period.available ? undefined : styles.taken}>
                    <td>
                      <Day iso={period.from} />
                      {period.to !== period.from && (
                        <>
                          {' '}
                          {text.to} <Day iso={period.to} />
                        </>
                      )}
                    </td>
                    <td>{period.available ? shekels(period.price) : text.taken}</td>
                    <td>{period.available ? period.minStay : ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <p>{text.noPrices}</p>
      )}

      <h2>{text.booking}</h2>
      <p>{property.onlineBooking[locale]}:</p>
      <ol>
        {property.onlineBooking.steps.map((step) => (
          <li key={step.en}>{step[locale]}</li>
        ))}
      </ol>
      <h2>{text.amenities}</h2>
      <ul>
        {property.amenities.map((amenity) => (
          <li key={amenity.en}>{amenity[locale]}</li>
        ))}
      </ul>
      <h2>{text.beds}</h2>
      <ul>
        {property.beds.map((bed) => (
          <li key={bed.en}>{bed[locale]}</li>
        ))}
      </ul>
      <h2>{text.nearby}</h2>
      <ul>
        {property.nearby.map((place) => (
          <li key={place.en}>
            {place[locale]}: {text.drive(place.minutes)}
          </li>
        ))}
      </ul>
      <h2>{text.rules}</h2>
      <ul>
        {property.houseRules.map((rule) => (
          <li key={rule.en}>{rule[locale]}</li>
        ))}
      </ul>
      <h2>{text.cancellation}</h2>
      <ul>
        {property.cancellationPolicy.map((term) => (
          <li key={term.en}>{term[locale]}</li>
        ))}
      </ul>
      <p>
        {text.questions} <a href={`tel:${property.phoneIntl}`} dir="ltr">{locale === 'he' ? property.phone : property.phoneIntl}</a> {text.or} <a href={property.whatsappUrl}>{text.whatsapp}</a>.
      </p>
    </main>
  )
}
