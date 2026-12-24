import { Container } from 'react-bootstrap'
import { property } from '@/lib/property'

// The same driving times as on the attraction and restaurant cards.
const places = [
  { name: 'שמורת טבע תל דן', distance: "3 דק' נסיעה" },
  { name: 'נחל שניר (חצבאני)', distance: "5 דק' נסיעה" },
  { name: 'מסעדות הגושרים', distance: "5 דק' נסיעה" },
  { name: 'קייקי כפר בלום', distance: "10 דק' נסיעה" },
  { name: 'מבצר נמרוד', distance: "15 דק' נסיעה" },
  { name: 'אגמון החולה', distance: "20 דק' נסיעה" },
]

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
          {places.map(({ name, distance }) => (
            <li key={name}>
              <span>{name}</span>
              <span>{distance}</span>
            </li>
          ))}
        </ul>
      </div>
    </Container>
  </section>
)

export default Location
