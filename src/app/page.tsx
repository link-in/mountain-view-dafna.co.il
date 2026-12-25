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
import type { Metadata } from 'next'

// The structured data and the price summary show live prices.
export const revalidate = 3600

export const metadata: Metadata = {
  title: 'נוף הרים בדפנה | יחידת אירוח גדולה למשפחות בגליל העליון',
  alternates: { canonical: '/' },
  metadataBase: new URL('https://mountain-view-dafna.co.il'),
}

const Page = () => {
  return (
    <>
      <HotelStructuredDataServer />
      <div className="header-mobile-only">
        <Header />
      </div>
      <Hero />
      <Features />
      <Gallery />
      <ReviewsCarousel />
      <PriceSummary />
      <HouseRules />
      <Location />
      <Attractions />
      <Restaurants />
      <SecretTrails />
      <Contact />
      <Footer />
      <FloatingAvailability />
      <QuickActions />
    </>
  )
}

export default Page

