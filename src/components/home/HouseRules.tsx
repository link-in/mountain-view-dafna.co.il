import { Container } from 'react-bootstrap'
import { property } from '@/lib/property'
import type { Locale } from '@/lib/i18n'

/** Check-in and check-out hours and the house rules (as on the Airbnb listing), and the cancellation policy of direct bookings. */
export default function HouseRules({ locale }: { locale: Locale }) {
  return (
    <section id="house-rules" className="home-section house-rules">
      <Container>
        <h2 className="section-title">{locale === 'he' ? 'שעות וכללי הבית' : 'Hours and house rules'}</h2>
        <ul className="house-rules-grid">
          {property.houseRules.map((rule) => (
            <li key={rule.en}>{rule[locale]}</li>
          ))}
        </ul>
        <h3>{locale === 'he' ? 'מדיניות ביטולים' : 'Cancellation policy'}</h3>
        <ul>
          {property.cancellationPolicy.map((term) => (
            <li key={term.en}>{term[locale]}</li>
          ))}
        </ul>
      </Container>
    </section>
  )
}
