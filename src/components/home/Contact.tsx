import { Container } from 'react-bootstrap'
import MdiIcon from './MdiIcon'
import { property } from '@/lib/property'

const Contact = () => (
  <section id="contact-details" className="home-section bg-white">
    <Container>
      <h2 className="section-title">יצירת קשר</h2>
      <p className="section-lead">שאלות לפני שמזמינים? אנחנו זמינים בטלפון, בוואטסאפ ובמייל.</p>
      <ul className="contact-links">
        <li>
          <a href={`tel:${property.phoneIntl}`} >
            <span className="icon-tile">
              <MdiIcon name="phone" />
            </span>
            <span dir="ltr">{property.phone}</span>
          </a>
        </li>
        <li>
          <a href={property.whatsappUrl} target="_blank" rel="noopener noreferrer">
            <span className="icon-tile">
              <MdiIcon name="whatsapp" />
            </span>
            וואטסאפ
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
