import { Container } from 'react-bootstrap'
import { property } from '@/lib/property'
import type { Locale } from '@/lib/i18n'

// Centre of the kibbutz, not the exact door.
const mapUrl = (locale: Locale) =>
  `https://www.google.com/maps?q=${property.latitude},${property.longitude}&z=12&hl=${locale}&output=embed`

const TEXT = {
  he: {
    title: 'איפה אנחנו',
    lead: 'בקיבוץ דפנה שבגליל העליון, כמה דקות נסיעה מהנחלים ומהשמורות.',
    map: 'מפה: קיבוץ דפנה והסביבה',
    drive: (minutes: number) => `${minutes} דק' נסיעה`,
  },
  en: {
    title: 'Where we are',
    lead: 'In Kibbutz Dafna in the Upper Galilee, northern Israel, a few minutes’ drive from the streams and nature reserves.',
    map: 'Map: Kibbutz Dafna and the area',
    drive: (minutes: number) => `${minutes} min by car`,
  },
}

const Location = ({ locale }: { locale: Locale }) => (
  <section id="location" className="home-section bg-light">
    <Container>
      <h2 className="section-title">{TEXT[locale].title}</h2>
      <p className="section-lead">{TEXT[locale].lead}</p>
      <div className="location-grid">
        <iframe src={mapUrl(locale)} title={TEXT[locale].map} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        <ul className="location-places">
          {property.nearby.map(({ minutes, ...name }) => (
            <li key={name.en}>
              <span>{name[locale]}</span>
              <span>{TEXT[locale].drive(minutes)}</span>
            </li>
          ))}
        </ul>
      </div>
    </Container>
  </section>
)

export default Location
