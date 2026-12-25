import { MetadataRoute } from 'next'
import { homePath, languageAlternates, pricesPath, type Locale } from '@/lib/i18n'
import { SITE_URL } from '@/lib/property'

const absolute = (path: (locale: Locale) => string) => (locale: Locale) => `${SITE_URL}${path(locale) === '/' ? '' : path(locale)}`

/** Each page once per language, and each points to the other. */
const inBothLanguages = (path: (locale: Locale) => string, priority: number): MetadataRoute.Sitemap =>
  (['he', 'en'] as const).map((locale) => ({
    url: absolute(path)(locale),
    lastModified: new Date(),
    changeFrequency: 'daily',
    priority,
    alternates: { languages: languageAlternates(absolute(path)) },
  }))

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...inBothLanguages(homePath, 1),
    ...inBothLanguages(pricesPath, 0.9),
    {
      url: 'https://mountain-view-dafna.co.il/api/hotel-feed',
      lastModified: new Date(),
      changeFrequency: 'hourly',
      priority: 0.9,
    },
  ]
}
