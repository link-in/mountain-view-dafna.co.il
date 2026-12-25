import { Container } from 'react-bootstrap'
import MdiIcon, { type MdiName } from './MdiIcon'
import { property } from '@/lib/property'
import type { Locale } from '@/lib/i18n'

const ICONS: MdiName[] = ['guests', 'bed', 'shower', 'mountains', 'kitchen', 'door']

const TEXT = {
  he: {
    title: 'יחידת אירוח גדולה למשפחות בקיבוץ דפנה',
    lead: `${property.sizeSqm} מ״ר עם 2 חדרי שינה ו-2 חדרי רחצה, סלון עם ספה נפתחת, מטבח מאובזר ומרפסת גדולה מול ההרים. נוחות ופרטיות מלאה למשפחות, וגם לזוגות. קרוב לתל דן, לנחל שניר ולקייקים של כפר בלום.`,
    // In the order of ICONS
    facts: [
      [`${property.sizeSqm} מ״ר`, `מרווחים, לעד ${property.maxGuests} אורחים`],
      [`${property.bedrooms} חדרי שינה`, 'וספה נפתחת בסלון'],
      [`${property.bathrooms} חדרי רחצה`, 'מקלחת ושירותים בכל אחד'],
      ['מרפסת גדולה', 'עם נוף לחרמון'],
      ['מטבח מאובזר', 'ומכונת אספרסו'],
      ['כניסה נפרדת', 'ופרטיות מלאה'],
    ],
  },
  en: {
    title: 'A large family apartment in Kibbutz Dafna',
    lead: `${property.sizeSqm} square meters (about 860 square feet) with 2 bedrooms and 2 full bathrooms, a living room with a sofa bed, a full kitchen and a large balcony facing the mountains. Comfort and complete privacy for families, and for couples too. Close to Tel Dan, the Snir stream and the Kfar Blum kayaks.`,
    facts: [
      [`${property.sizeSqm} square meters`, `spacious, for up to ${property.maxGuests} guests`],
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
