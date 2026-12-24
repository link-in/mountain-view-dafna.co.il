import { Container } from 'react-bootstrap'
import { property } from '@/lib/property'

const Contact = () => (
  <section id="contact-details" className="home-section bg-white">
    <Container>
      <h2 className="section-title">יצירת קשר</h2>
      <p className="section-lead">שאלות לפני שמזמינים? אנחנו זמינים בטלפון, בוואטסאפ ובמייל.</p>
      <ul className="contact-links">
        <li>
          <a href={`tel:${property.phoneIntl}`} dir="ltr">
            {property.phone}
          </a>
        </li>
        <li>
          <a href={property.whatsappUrl} target="_blank" rel="noopener noreferrer">
            וואטסאפ
          </a>
        </li>
        <li>
          <a href="mailto:zurbracha@gmail.com" dir="ltr">
            zurbracha@gmail.com
          </a>
        </li>
      </ul>
    </Container>
  </section>
)

export default Contact
