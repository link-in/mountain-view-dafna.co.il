import { Container } from 'react-bootstrap'
import { property } from '@/lib/property'

/** Check-in and check-out hours and the house rules (as on the Airbnb listing), and the cancellation policy of direct bookings. */
export default function HouseRules() {
  return (
    <section id="house-rules" className="home-section house-rules">
      <Container>
        <h2 className="section-title">שעות וכללי הבית</h2>
        <ul className="house-rules-grid">
          {property.houseRules.map((rule) => (
            <li key={rule.en}>{rule.he}</li>
          ))}
        </ul>
        <h3>מדיניות ביטולים</h3>
        <ul>
          {property.cancellationPolicy.map((term) => (
            <li key={term.en}>{term.he}</li>
          ))}
        </ul>
      </Container>
    </section>
  )
}
