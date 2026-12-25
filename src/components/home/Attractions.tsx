'use client'

import AttractionsCarousel from './AttractionsCarousel'
import type { Locale } from '@/lib/i18n'

const Attractions = ({ locale }: { locale: Locale }) => {
  return <AttractionsCarousel locale={locale} />
}

export default Attractions

