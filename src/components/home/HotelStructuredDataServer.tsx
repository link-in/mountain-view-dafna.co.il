import { property, SITE_URL } from '@/lib/property'
import { homePath, pricesPath, type Locale } from '@/lib/i18n'
import { directDiscountText } from '@/lib/pricing/directDiscount'
import { getPublicRates, priceRange } from '@/lib/pricing/publicRates'

// Google reads amenities only by these fixed English names (developers.google.com, "VacationRental").
// The list in the language of the page stays on the rental itself, for everyone else.
const GOOGLE_AMENITIES = [
  ['ac', true],
  ['balcony', true],
  ['childFriendly', true],
  ['crib', true],
  ['kitchen', true],
  ['outdoorGrill', true],
  ['petsAllowed', property.petsAllowed],
  ['selfCheckinCheckout', true],
  ['tv', true],
  ['wifi', true],
  ['internetType', 'Free'],
  ['parkingType', 'Free'],
] as const

const TEXT = {
  he: {
    name: property.name,
    alternateName: property.nameEn,
    description: property.description,
    address: { streetAddress: 'קיבוץ דפנה', addressLocality: 'דפנה', addressRegion: 'הגליל העליון' },
    perNight: 'ללילה',
  },
  en: {
    name: property.nameEn,
    alternateName: property.name,
    description: property.descriptionEn,
    address: { streetAddress: 'Kibbutz Dafna', addressLocality: 'Dafna', addressRegion: 'Upper Galilee' },
    perNight: 'per night',
  },
}

// Server Component: the structured data must be in the initial HTML, because most bots don't run JavaScript.
export default async function HotelStructuredDataServer({ locale }: { locale: Locale }) {
  const text = TEXT[locale]
  const rates = await getPublicRates()
  const range = rates && priceRange(rates)

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'VacationRental',
    // One rental, described in two languages
    '@id': SITE_URL,
    identifier: 'mountain-view-dafna',
    name: text.name,
    alternateName: text.alternateName,
    description: text.description,
    url: `${SITE_URL}${locale === 'he' ? '' : homePath(locale)}`,
    telephone: property.phoneIntl,
    image: property.photos.map((photo) => `${SITE_URL}${photo}`),
    address: {
      '@type': 'PostalAddress',
      ...text.address,
      postalCode: property.postalCode,
      addressCountry: 'IL',
    },
    geo: { '@type': 'GeoCoordinates', latitude: property.latitude, longitude: property.longitude },
    checkinTime: `${property.checkInFrom}:00`,
    checkoutTime: `${property.checkOutBy}:00`,
    petsAllowed: property.petsAllowed,
    sameAs: [property.airbnbUrl],
    currenciesAccepted: 'ILS',
    paymentAccepted: 'Credit Card',
    // Tells agents that a stay is booked and paid for on the site itself
    potentialAction: {
      '@type': 'ReserveAction',
      name: property.onlineBooking[locale],
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE_URL}${homePath(locale)}?checkin={checkin}&checkout={checkout}&adults={adults}&children={children}`,
        actionPlatform: ['https://schema.org/DesktopWebPlatform', 'https://schema.org/MobileWebPlatform'],
      },
      result: { '@type': 'LodgingReservation' },
    },
    amenityFeature: property.amenities.map((amenity) => ({ '@type': 'LocationFeatureSpecification', name: amenity[locale], value: true })),
    containsPlace: {
      '@type': 'Accommodation',
      additionalType: 'EntirePlace',
      occupancy: { '@type': 'QuantitativeValue', value: property.maxGuests },
      numberOfBedrooms: property.bedrooms,
      numberOfBathroomsTotal: property.bathrooms,
      floorSize: { '@type': 'QuantitativeValue', value: property.sizeSqm, unitCode: 'MTK' },
      bed: property.beds.map(({ type, count }) => ({ '@type': 'BedDetails', numberOfBeds: count, typeOfBed: type })),
      amenityFeature: GOOGLE_AMENITIES.map(([name, value]) => ({ '@type': 'LocationFeatureSpecification', name, value })),
    },
    ...(range
      ? {
          priceRange: `₪${range.min}-₪${range.max} ${text.perNight}`,
          makesOffer: {
            '@type': 'Offer',
            ...(directDiscountText ? { description: directDiscountText.explained[locale] } : {}),
            url: `${SITE_URL}${pricesPath(locale)}`,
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
