import LanguageLink from '@/components/layout/LanguageLink'
import { homePath, type Locale } from '@/lib/i18n'
import { property } from '@/lib/property'
import { Col, Container, Row } from 'react-bootstrap'

const Footer = ({ locale }: { locale: Locale }) => {
  return (
    <>
      <footer className="pt-1 pb-1 bg-dark">
        <Container>
          <Row>
            <Col lg={12}>
              <div className="pt-4 pb-4 text-center">
                <p className="text-white mb-0">{new Date().getFullYear()} © {locale === 'he' ? property.name : property.nameEn}</p>
                <LanguageLink locale={locale} href={homePath(locale === 'he' ? 'en' : 'he')} className="footer-language" />
              </div>
            </Col>
          </Row>
        </Container>
      </footer>
    </>
  )
}

export default Footer
