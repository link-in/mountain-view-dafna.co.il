'use client'

import RestaurantsCarousel from './RestaurantsCarousel'
import type { Locale } from '@/lib/i18n'

const Restaurants = ({ locale }: { locale: Locale }) => {
  return <RestaurantsCarousel locale={locale} />
}

export default Restaurants

