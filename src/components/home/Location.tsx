import { Container } from 'react-bootstrap'
import { property } from '@/lib/property'

// Centre of the kibbutz, not the exact door.
const mapUrl = `https://www.google.com/maps?q=${property.latitude},${property.longitude}&z=12&hl=he&output=embed`

const Location = () => (
  <section id="location" className="home-section bg-light">
    <Container>
      <h2 className="section-title">איפה אנחנו</h2>
      <p className="section-lead">בקיבוץ דפנה שבגליל העליון, כמה דקות נסיעה מהנחלים ומהשמורות.</p>
      <div className="location-grid">
        <iframe src={mapUrl} title="מפה: קיבוץ דפנה והסביבה" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        <ul className="location-places">
          {property.nearby.map(({ he, minutes }) => (
            <li key={he}>
              <span>{he}</span>
              <span>{minutes} דק&apos; נסיעה</span>
            </li>
          ))}
        </ul>
      </div>
    </Container>
  </section>
)

export default Location
