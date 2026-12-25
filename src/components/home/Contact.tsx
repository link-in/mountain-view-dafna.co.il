import { Container } from 'react-bootstrap'
import MdiIcon from './MdiIcon'
import { property } from '@/lib/property'
import type { Locale } from '@/lib/i18n'

const TEXT = {
  he: {
    title: 'יצירת קשר',
    lead: 'אפשר להזמין ולשלם ישירות באתר. שאלות לפני שמזמינים? אנחנו זמינים בטלפון, בוואטסאפ ובמייל.',
    whatsapp: 'וואטסאפ',
    phone: property.phone,
  },
  en: {
    title: 'Contact us',
    lead: 'You can book and pay directly on this website. Questions before you book? Call us, or write on WhatsApp or by email.',
    whatsapp: 'WhatsApp',
    phone: property.phoneIntl,
  },
}

const Contact = ({ locale }: { locale: Locale }) => (
  <section id="contact-details" className="home-section bg-white">
    <Container>
      <h2 className="section-title">{TEXT[locale].title}</h2>
      <p className="section-lead">{TEXT[locale].lead}</p>
      <ul className="contact-links">
        <li>
          <a href={`tel:${property.phoneIntl}`} >
            <span className="icon-tile">
              <MdiIcon name="phone" />
            </span>
            <span dir="ltr">{TEXT[locale].phone}</span>
          </a>
        </li>
        <li>
          <a href={property.whatsappUrl} target="_blank" rel="noopener noreferrer">
            <span className="icon-tile">
              <MdiIcon name="whatsapp" />
            </span>
            {TEXT[locale].whatsapp}
          </a>
        </li>
        <li>
          <a href="mailto:zurbracha@gmail.com" >
            <span className="icon-tile">
              <MdiIcon name="email" />
            </span>
            <span dir="ltr">zurbracha@gmail.com</span>
          </a>
        </li>
      </ul>
    </Container>
  </section>
)

export default Contact
