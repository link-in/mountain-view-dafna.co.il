import { property } from '@/lib/property'

/** Check-in and check-out hours and the house rules, the same as on the Airbnb listing. */
export default function HouseRules() {
  return (
    <section id="house-rules" style={{ background: '#e8f5f3', padding: '50px 20px', direction: 'rtl' }}>
      <div style={{ maxWidth: '760px', margin: '0 auto', fontFamily: 'Rubik, sans-serif' }}>
        <h2 style={{ fontSize: '32px', fontWeight: 'bold', color: '#1a365d', marginBottom: '20px', textAlign: 'center' }}>שעות וכללי הבית</h2>
        <ul
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '10px 40px',
            margin: 0,
            paddingRight: '20px',
            paddingLeft: 0,
            fontSize: '17px',
            lineHeight: 1.6,
            color: '#333',
          }}
        >
          {property.houseRules.map((rule) => (
            <li key={rule.en}>{rule.he}</li>
          ))}
        </ul>
      </div>
    </section>
  )
}
