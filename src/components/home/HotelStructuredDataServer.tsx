import { property, SITE_URL } from '@/lib/property'
import { getPublicRates, priceRange } from '@/lib/pricing/publicRates'

// Server Component: the structured data must be in the initial HTML, because most bots don't run JavaScript.
export default async function HotelStructuredDataServer() {
  const rates = await getPublicRates()
  const range = rates && priceRange(rates)

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'VacationRental',
    '@id': SITE_URL,
    identifier: 'mountain-view-dafna',
    name: property.name,
    alternateName: property.nameEn,
    description: property.description,
    url: SITE_URL,
    telephone: property.phoneIntl,
    image: property.photos.map((photo) => `${SITE_URL}${photo}`),
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'קיבוץ דפנה',
      addressLocality: 'דפנה',
      addressRegion: 'הגליל העליון',
      postalCode: property.postalCode,
      addressCountry: 'IL',
    },
    geo: { '@type': 'GeoCoordinates', latitude: property.latitude, longitude: property.longitude },
    checkinTime: property.checkInFrom,
    checkoutTime: property.checkOutBy,
    petsAllowed: property.petsAllowed,
    sameAs: [property.airbnbUrl],
    amenityFeature: property.amenities.map(({ he }) => ({ '@type': 'LocationFeatureSpecification', name: he, value: true })),
    containsPlace: {
      '@type': 'Accommodation',
      additionalType: 'EntirePlace',
      occupancy: { '@type': 'QuantitativeValue', maxValue: property.maxGuests },
      numberOfBedrooms: property.bedrooms,
      numberOfBathroomsTotal: property.bathrooms,
    },
    ...(range
      ? {
          priceRange: `₪${range.min}-₪${range.max} ללילה`,
          makesOffer: {
            '@type': 'Offer',
            url: `${SITE_URL}/prices`,
            priceSpecification: {
              '@type': 'UnitPriceSpecification',
              minPrice: range.min,
              maxPrice: range.max,
              priceCurrency: 'ILS',
              unitCode: 'DAY',
            },
          },
        }
      : {}),
  }

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
}
