import type { Metadata, Viewport } from 'next'
import { Open_Sans, Poppins, Rubik } from 'next/font/google'

import 'bootstrap/dist/css/bootstrap.min.css'

import '@/assets/scss/style.scss'
import GoogleTagManager from '@/app/components/GoogleTagManager'
import GoogleAnalytics from '@/app/components/GoogleAnalytics'
import { property, SITE_URL } from '@/lib/property'
import type { Locale } from '@/lib/i18n'

const openSans = Open_Sans({
  display: 'swap',
  style: ['normal', 'italic'],
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  variable: '--font-open-sans',
})

const poppins = Poppins({
  display: 'swap',
  style: ['normal'],
  subsets: ['latin'],
  weight: ['100', '200', '300', '400', '500', '600', '700', '800', '900'],
  variable: '--font-poppins',
})

const rubik = Rubik({
  display: 'swap',
  style: ['normal'],
  subsets: ['latin', 'hebrew'],
  weight: ['300', '400', '500', '600', '700', '800', '900'],
  variable: '--font-rubik',
})

const TEXT = {
  he: {
    name: property.name,
    description:
      'יחידת אירוח גדולה למשפחות בקיבוץ דפנה, 80 מ״ר מול נוף החרמון. 2 חדרי שינה, 2 חדרי רחצה, כניסה נפרדת ופרטיות מלאה, מטבח מאובזר ומרפסת גדולה. הזמנה ותשלום ישירות באתר.',
    ogLocale: 'he_IL',
    photoAlt: 'המרפסת של נוף הרים בדפנה',
  },
  en: {
    name: property.nameEn,
    description:
      'A spacious, private 80 sqm holiday apartment for families in Kibbutz Dafna, Upper Galilee. 2 bedrooms, 2 full bathrooms, full kitchen and a large balcony facing Mount Hermon. Book and pay online on this site.',
    ogLocale: 'en_US',
    photoAlt: 'The balcony at Mountain View Dafna',
  },
}

const SHARE_PHOTO = `${SITE_URL}/photos/unit/porch-seating.jpg`

export const siteMetadata = (locale: Locale): Metadata => {
  const { name, description, ogLocale, photoAlt } = TEXT[locale]
  return {
    metadataBase: new URL(SITE_URL),
    title: name,
    description,
    icons: {
      icon: [
        { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
        { url: '/favicon-48x48.png', sizes: '48x48', type: 'image/png' },
        { url: '/photos/logo.png', sizes: '456x439', type: 'image/png' },
      ],
      apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
    },
    openGraph: {
      type: 'website',
      locale: ogLocale,
      url: locale === 'he' ? SITE_URL : `${SITE_URL}/en`,
      siteName: name,
      title: name,
      description,
      images: [{ url: SHARE_PHOTO, alt: photoAlt }],
    },
    twitter: {
      card: 'summary_large_image',
      title: name,
      description,
      images: [SHARE_PHOTO],
    },
  }
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0d9488',
}

/** The document around every page. Each language has its own root layout, so that <html lang> is right from the first byte. */
export default function SiteLayout({ locale, children }: Readonly<{ locale: Locale; children: React.ReactNode }>) {
  // Google Tag Manager ID
  const gtmId = 'GTM-WZJ2QGJ6'
  // Google Analytics 4 Measurement ID
  const gaId = 'G-WTREN42PHT'
  
  return (
    <html lang={locale}>
      <head>
        <link rel="alternate" type="text/plain" title="Summary for AI assistants" href="/llms.txt" />
        <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />
      </head>
      <body className={`${openSans.className} ${poppins.variable} ${rubik.variable}`}>
        <GoogleTagManager gtmId={gtmId} />
        <GoogleAnalytics measurementId={gaId} />
        {children}
      </body>
    </html>
  )
}
