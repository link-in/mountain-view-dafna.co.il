import { Container } from 'react-bootstrap'
import MdiIcon, { type MdiName } from './MdiIcon'
import { property } from '@/lib/property'
import type { Locale } from '@/lib/i18n'

const ICONS: MdiName[] = ['guests', 'bed', 'shower', 'mountains', 'kitchen', 'door']

const TEXT = {
  he: {
    title: 'יחידת אירוח פרטית בקיבוץ דפנה',
    lead: 'סלון עם ספה נפתחת, מטבח מאובזר ומרפסת גדולה מול ההרים. מתאימה למשפחות ולזוגות, קרוב לתל דן, לנחל שניר ולקייקים של כפר בלום.',
    // In the order of ICONS
    facts: [
      [`עד ${property.maxGuests} אורחים`, 'משפחות וזוגות'],
      [`${property.bedrooms} חדרי שינה`, 'וספה נפתחת בסלון'],
      [`${property.bathrooms} חדרי רחצה`, 'עם מקלחת'],
      ['מרפסת גדולה', 'עם נוף לחרמון'],
      ['מטבח מאובזר', 'ומכונת אספרסו'],
      ['כניסה נפרדת', 'ופרטיות מלאה'],
    ],
  },
  en: {
    title: 'A private holiday apartment in Kibbutz Dafna',
    lead: 'A spacious 80 square meters, with a living room, a full kitchen and a large balcony facing the mountains. Two full bathrooms, comfort and complete privacy make it ideal for families, close to Tel Dan, the Snir stream and the Kfar Blum kayaks.',
    facts: [
      [`Up to ${property.maxGuests} guests`, 'families and couples'],
      [`${property.bedrooms} bedrooms`, 'and a sofa bed in the living room'],
      [`${property.bathrooms} bathrooms`, 'each with a shower and toilet'],
      ['Large balcony', 'facing Mount Hermon'],
      ['Full kitchen', 'with an espresso machine'],
      ['Private entrance', 'and full privacy'],
    ],
  },
}

/** What the unit is, in one glance, right after the video. */
const Features = ({ locale }: { locale: Locale }) => (
  <section className="home-section bg-white">
    <Container>
      <h2 className="section-title">{TEXT[locale].title}</h2>
      <p className="section-lead">{TEXT[locale].lead}</p>
      <ul className="unit-facts">
        {TEXT[locale].facts.map(([value, label], index) => (
          <li key={value}>
            <span className="icon-tile">
              <MdiIcon name={ICONS[index]} size={28} />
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
