import { Container } from 'react-bootstrap'
import { property } from '@/lib/property'

const facts = [
  { value: `עד ${property.maxGuests}`, label: 'אורחים' },
  { value: property.bedrooms, label: 'חדרי שינה' },
  { value: property.bathrooms, label: 'חדרי רחצה' },
  { value: 'מרפסת', label: 'עם נוף לחרמון' },
]

/** What the unit is, in one glance, right after the video. */
const Features = () => (
  <section className="home-section bg-white">
    <Container>
      <h2 className="section-title">יחידת אירוח פרטית בקיבוץ דפנה</h2>
      <p className="section-lead">
        סלון עם ספה נפתחת, מטבח מאובזר ומרפסת גדולה מול ההרים. מתאימה למשפחות ולזוגות, קרוב לתל דן, לנחל שניר ולקייקים של כפר בלום.
      </p>
      <ul className="unit-facts">
        {facts.map(({ value, label }) => (
          <li key={label}>
            <strong>{value}</strong> {label}
          </li>
        ))}
      </ul>
    </Container>
  </section>
)

export default Features
