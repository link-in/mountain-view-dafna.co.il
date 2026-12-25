import type { Metadata } from 'next'
import Link from 'next/link'
import { property, SITE_URL } from '@/lib/property'
import { addDays } from '@/lib/pricing/directQuote'
import type { Quote } from '@/lib/pricing/directQuote'
import { closestStays, getPublicRates, priceRange, quoteFromRates, ratePeriods, todayInIsrael } from '@/lib/pricing/publicRates'
import styles from './prices.module.css'

/**
 * Prices and availability without JavaScript: the form is a plain GET, so a guest, a crawler and
 * an AI agent all get the exact price from /prices?checkin=YYYY-MM-DD&checkout=YYYY-MM-DD&adults=2&children=0.
 * Read only; booking and payment stay in the calendar on the homepage.
 */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'מחירים וזמינות | נוף הרים בדפנה, יחידת אירוח בגליל העליון',
  description: 'מחיר ללילה וזמינות מעודכנת ביחידת האירוח נוף הרים בקיבוץ דפנה, בגליל העליון. בוחרים תאריכים ומספר אורחים ורואים מחיר סופי.',
  alternates: { canonical: '/prices' },
  openGraph: {
    type: 'website',
    locale: 'he_IL',
    url: '/prices',
    siteName: property.name,
    title: 'מחירים וזמינות | נוף הרים בדפנה',
    images: [{ url: property.photos[0], alt: 'המטבח ופינת האוכל' }],
  },
}

type SearchParams = Promise<Record<string, string | string[] | undefined>>

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) || undefined
const shekels = (amount: number) => `₪${amount.toLocaleString('en-US')}`
const nightsText = (n: number) => (n === 1 ? 'לילה אחד' : n === 2 ? '2 לילות' : `${n} לילות`)
const guestsText = (adults: number, children: number) =>
  `${adults === 1 ? 'מבוגר אחד' : `${adults} מבוגרים`}${children ? ` ${children === 1 ? 'וילד אחד' : `ו-${children} ילדים`}` : ''}`
const dateText = (iso: string) =>
  new Intl.DateTimeFormat('he-IL', { weekday: 'long', day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`))
const stayQuery = (q: Quote) => `checkin=${q.checkIn}&checkout=${q.checkOut}&adults=${q.numAdult}&children=${q.numChild}`

const Day = ({ iso }: { iso: string }) => <time dateTime={iso}>{dateText(iso)}</time>

export default async function PricesPage({ searchParams }: { searchParams: SearchParams }) {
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

  return (
    <main className={styles.page} dir="rtl">
      <p>
        <Link href="/">לדף הבית של {property.name}</Link>
      </p>
      <h1>מחירים וזמינות: {property.name}</h1>
      <p>{property.description}</p>
      <h2>למה זה מתאים למשפחות</h2>
      <ul>
        {property.familyHighlights.map((highlight) => (
          <li key={highlight.en}>{highlight.he}</li>
        ))}
      </ul>

      <form action="/prices" method="get" className={styles.form}>
        <label>
          כניסה
          <input type="date" name="checkin" min={today} defaultValue={checkIn} required />
        </label>
        <label>
          יציאה
          <input type="date" name="checkout" min={addDays(today, 1)} defaultValue={checkOut} required />
        </label>
        <label>
          מבוגרים
          <select name="adults" defaultValue={String(adults)}>
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <label>
          ילדים
          <select name="children" defaultValue={String(children)}>
            {[0, 1, 2, 3, 4].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <button type="submit">הצגת מחיר</button>
      </form>

      {result?.ok && (
        <section className={styles.result}>
          <h2>
            פנוי. מחיר סופי: {shekels(result.quote.total)}
          </h2>
          <p>
            <Day iso={result.quote.checkIn} /> עד <Day iso={result.quote.checkOut} />, {nightsText(result.quote.nights)}, {guestsText(adults, children)}.
          </p>
          <ul>
            {result.quote.nightly.map((night) => (
              <li key={night.date}>
                <Day iso={night.date} />: {shekels(night.price)}
              </li>
            ))}
            {result.quote.totalSurcharge > 0 && <li>תוספת אורחים לכל השהייה: {shekels(result.quote.totalSurcharge)}</li>}
          </ul>
          <a className={styles.book} href={`/?${stayQuery(result.quote)}`}>
            הזמנה ותשלום לתאריכים האלה
          </a>
        </section>
      )}
      {result && !result.ok && (
        <section className={styles.result}>
          <h2>{result.error}</h2>
          {alternatives.length > 0 && (
            <>
              <p>תאריכים פנויים קרובים, {guestsText(adults, children)}:</p>
              <ul>
                {alternatives.map((q) => (
                  <li key={q.checkIn}>
                    <a href={`/prices?${stayQuery(q)}`}>
                      <Day iso={q.checkIn} /> עד <Day iso={q.checkOut} />, {nightsText(q.nights)}: {shekels(q.total)}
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
          <h2>איך מחושב המחיר</h2>
          <ul>
            <li>
              {shekels(range.min)} עד {shekels(range.max)} ללילה, לפי התאריך. המחיר ללילה כולל {rates.rule.includedGuests} אורחים.
            </li>
            <li>
              תוספת ללילה: {shekels(rates.rule.extraAdult)} לכל מבוגר נוסף ו-{shekels(rates.rule.extraChild)} לכל ילד נוסף, עד {rates.rule.maxGuests} אורחים ביחידה.
            </li>
            <li>המחיר הסופי נבדק שוב מול לוח ההזמנות לפני התשלום.</li>
          </ul>

          <h2>מחירים וזמינות לחצי השנה הקרובה</h2>
          <div className={styles.tableWrap}>
            <table>
              <thead>
                <tr>
                  <th scope="col">לילות</th>
                  <th scope="col">מחיר ללילה</th>
                  <th scope="col">מינימום לילות</th>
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
                          עד <Day iso={period.to} />
                        </>
                      )}
                    </td>
                    <td>{period.available ? shekels(period.price) : 'תפוס'}</td>
                    <td>{period.available ? period.minStay : ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <p>לא ניתן להציג מחירים כרגע. אפשר לנסות שוב בעוד רגע, או לשאול בוואטסאפ.</p>
      )}

      <h2>מה יש ביחידה</h2>
      <ul>
        {property.amenities.map((amenity) => (
          <li key={amenity.en}>{amenity.he}</li>
        ))}
      </ul>
      <h2>איפה ישנים</h2>
      <ul>
        {property.beds.map((bed) => (
          <li key={bed.en}>{bed.he}</li>
        ))}
      </ul>
      <h2>מה קרוב</h2>
      <ul>
        {property.nearby.map((place) => (
          <li key={place.en}>
            {place.he}: {place.minutes} דק&apos; נסיעה
          </li>
        ))}
      </ul>
      <h2>שעות וכללי הבית</h2>
      <ul>
        {property.houseRules.map((rule) => (
          <li key={rule.en}>{rule.he}</li>
        ))}
      </ul>
      <h2>מדיניות ביטולים</h2>
      <ul>
        {property.cancellationPolicy.map((term) => (
          <li key={term.en}>{term.he}</li>
        ))}
      </ul>
      <p>
        לשאלות: <a href={`tel:${property.phoneIntl}`}>{property.phone}</a> או <a href={property.whatsappUrl}>וואטסאפ</a>.
      </p>

      <section dir="ltr" lang="en">
        <h2>In English</h2>
        <p>
          {property.descriptionEn}
          {rates && range && ` Nights cost ₪${range.min} to ₪${range.max} for ${rates.rule.includedGuests} guests, depending on the date.`} Choose dates in the form above to see the exact total in Israeli shekels.
        </p>
        <ul>
          {property.familyHighlights.map((highlight) => (
            <li key={highlight.en}>{highlight.en}</li>
          ))}
          {property.beds.map((bed) => (
            <li key={bed.en}>{bed.en}</li>
          ))}
          {property.amenities.map((amenity) => (
            <li key={amenity.en}>{amenity.en}</li>
          ))}
          {property.nearby.map((place) => (
            <li key={place.en}>
              {place.en}: {place.minutes} minutes by car
            </li>
          ))}
          {[...property.houseRules, ...property.cancellationPolicy].map((rule) => (
            <li key={rule.en}>{rule.en}</li>
          ))}
        </ul>
      </section>
    </main>
  )
}
