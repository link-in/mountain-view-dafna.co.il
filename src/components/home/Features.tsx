import { Container } from 'react-bootstrap'
import MdiIcon, { type MdiName } from './MdiIcon'
import { property } from '@/lib/property'

const facts: { icon: MdiName; value: string; label: string }[] = [
  { icon: 'guests', value: `עד ${property.maxGuests} אורחים`, label: 'משפחות וזוגות' },
  { icon: 'bed', value: `${property.bedrooms} חדרי שינה`, label: 'וספה נפתחת בסלון' },
  { icon: 'shower', value: `${property.bathrooms} חדרי רחצה`, label: 'עם מקלחת' },
  { icon: 'mountains', value: 'מרפסת גדולה', label: 'עם נוף לחרמון' },
  { icon: 'kitchen', value: 'מטבח מאובזר', label: 'ומכונת אספרסו' },
  { icon: 'door', value: 'כניסה נפרדת', label: 'ופרטיות מלאה' },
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
        {facts.map(({ icon, value, label }) => (
          <li key={value}>
            <span className="icon-tile">
              <MdiIcon name={icon} size={28} />
            </span>
            <span>
              <strong>{value}</strong> {label}
            </span>
          </li>
        ))}
      </ul>
    </Container>
  </section>
)

export default Features
