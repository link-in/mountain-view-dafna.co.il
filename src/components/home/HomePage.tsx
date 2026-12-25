import Footer from '@/components/layout/footer/Footer'
import Header from '@/components/layout/topnav/Header'
import Attractions from '@/components/home/Attractions'
import Restaurants from '@/components/home/Restaurants'
import SecretTrails from '@/components/home/SecretTrails'
import ReviewsCarousel from '@/components/home/ReviewsCarousel'
import Contact from '@/components/home/Contact'
import Features from '@/components/home/Features'
import FloatingAvailability from '@/components/home/FloatingAvailability'
import Hero from '@/components/home/Hero'
import Gallery from '@/components/home/Gallery'
import QuickActions from '@/components/home/QuickActions'
import Location from '@/components/home/Location'
import HotelStructuredDataServer from '@/components/home/HotelStructuredDataServer'
import HouseRules from '@/components/home/HouseRules'
import PriceSummary from '@/components/home/PriceSummary'
import { homePath, languageAlternates, type Locale } from '@/lib/i18n'
import type { Metadata } from 'next'

const TITLE = {
  he: 'נוף הרים בדפנה | יחידת אירוח גדולה למשפחות בגליל העליון',
  en: 'Mountain View Dafna | Large family apartment in the Upper Galilee, Israel',
}

export const homeMetadata = (locale: Locale): Metadata => ({
  title: TITLE[locale],
  alternates: { canonical: homePath(locale), languages: languageAlternates(homePath) },
})

const HomePage = ({ locale }: { locale: Locale }) => {
  return (
    <>
      <HotelStructuredDataServer locale={locale} />
      <div className="header-mobile-only">
        <Header locale={locale} />
      </div>
      <Hero locale={locale} />
      <Features locale={locale} />
      <Gallery locale={locale} />
      <ReviewsCarousel locale={locale} />
      <PriceSummary locale={locale} />
      <HouseRules locale={locale} />
      <Location locale={locale} />
      <Attractions locale={locale} />
      <Restaurants locale={locale} />
      <SecretTrails locale={locale} />
      <Contact locale={locale} />
      <Footer locale={locale} />
      <FloatingAvailability locale={locale} />
      <QuickActions locale={locale} />
    </>
  )
}

export default HomePage
