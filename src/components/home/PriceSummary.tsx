import Link from 'next/link'
import { property } from '@/lib/property'
import { getPublicRates, priceRange } from '@/lib/pricing/publicRates'

/** What the unit is and what it costs, as server-rendered text that guests and bots both read. */
export default async function PriceSummary() {
  const rates = await getPublicRates()
  const range = rates && priceRange(rates)

  return (
    <section id="prices" style={{ background: '#ffffff', padding: '50px 20px', direction: 'rtl', textAlign: 'center' }}>
      <div style={{ maxWidth: '760px', margin: '0 auto', fontFamily: 'Rubik, sans-serif' }}>
        <h2 style={{ fontSize: '32px', fontWeight: 'bold', color: '#1a365d', marginBottom: '16px' }}>מחירים וזמינות</h2>
        <p style={{ fontSize: '17px', color: '#555', lineHeight: 1.8 }}>{property.description}</p>
        {rates && range && (
          <p style={{ fontSize: '20px', color: '#1a365d', lineHeight: 1.6 }}>
            <strong>
              ₪{range.min.toLocaleString('en-US')} עד ₪{range.max.toLocaleString('en-US')} ללילה
            </strong>{' '}
            ל-{rates.rule.includedGuests} אורחים, לפי התאריך
          </p>
        )}
        <Link
          href="/prices"
          style={{ display: 'inline-block', background: '#0f766e', color: '#ffffff', padding: '14px 32px', borderRadius: '10px', fontSize: '18px', fontWeight: 600, textDecoration: 'none' }}
        >
          בדיקת מחיר לתאריכים
        </Link>
      </div>
    </section>
  )
}
