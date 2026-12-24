import Link from 'next/link'
import { Container } from 'react-bootstrap'
import { getPublicRates, priceRange } from '@/lib/pricing/publicRates'

/** What a night costs, as server-rendered text that guests and bots both read. */
export default async function PriceSummary() {
  const rates = await getPublicRates()
  const range = rates && priceRange(rates)

  return (
    <section id="prices" className="home-section bg-white">
      <Container>
        <h2 className="section-title">מחירים וזמינות</h2>
        {rates && range && (
          <p className="section-lead mb-3">
            <strong>
              ₪{range.min.toLocaleString('en-US')} עד ₪{range.max.toLocaleString('en-US')} ללילה
            </strong>{' '}
            ל-{rates.rule.includedGuests} אורחים, לפי התאריך
          </p>
        )}
        <Link href="/prices" className="section-button">
          בדיקת מחיר לתאריכים
        </Link>
      </Container>
    </section>
  )
}
