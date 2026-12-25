import Link from 'next/link'
import { Container } from 'react-bootstrap'
import { pricesPath, type Locale } from '@/lib/i18n'
import { getPublicRates, priceRange } from '@/lib/pricing/publicRates'

/** What a night costs, as server-rendered text that guests and bots both read. */
export default async function PriceSummary({ locale }: { locale: Locale }) {
  const rates = await getPublicRates()
  const range = rates && priceRange(rates)

  return (
    <section id="prices" className="home-section bg-white">
      <Container>
        <h2 className="section-title">{locale === 'he' ? 'מחירים וזמינות' : 'Prices and availability'}</h2>
        {rates && range && (
          <p className="section-lead mb-3">
            <strong>
              {locale === 'he'
                ? `₪${range.min.toLocaleString('en-US')} עד ₪${range.max.toLocaleString('en-US')} ללילה`
                : `₪${range.min.toLocaleString('en-US')} to ₪${range.max.toLocaleString('en-US')} per night`}
            </strong>{' '}
            {locale === 'he'
              ? `ל-${rates.rule.includedGuests} אורחים, לפי התאריך`
              : `for ${rates.rule.includedGuests} guests, depending on the date. Prices are in Israeli shekels (ILS).`}
          </p>
        )}
        <Link href={pricesPath(locale)} className="section-button">
          {locale === 'he' ? 'בדיקת מחיר לתאריכים' : 'Check the price for your dates'}
        </Link>
      </Container>
    </section>
  )
}
