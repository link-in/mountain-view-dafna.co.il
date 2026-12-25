import type { Metadata, Viewport } from 'next'
import { Open_Sans, Poppins, Rubik } from 'next/font/google'

import 'bootstrap/dist/css/bootstrap.min.css'

import '@/assets/scss/style.scss'
import GoogleTagManager from './components/GoogleTagManager'
import GoogleAnalytics from './components/GoogleAnalytics'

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

const SITE_DESCRIPTION =
  'יחידת אירוח גדולה למשפחות בקיבוץ דפנה, 80 מ״ר מול נוף החרמון. 2 חדרי שינה, 2 חדרי רחצה, כניסה נפרדת ופרטיות מלאה, מטבח מאובזר ומרפסת גדולה. הזמנה ישירה באתר.'

export const metadata: Metadata = {
  title: 'נוף הרים בדפנה',
  description: SITE_DESCRIPTION,
  icons: {
    icon: [
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-48x48.png', sizes: '48x48', type: 'image/png' },
      { url: '/photos/logo.png', sizes: '456x439', type: 'image/png' },
    ],
    apple: [
      { url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  openGraph: {
    type: 'website',
    locale: 'he_IL',
    url: 'https://mountain-view-dafna.co.il',
    siteName: 'נוף הרים בדפנה',
    title: 'נוף הרים בדפנה',
    description: SITE_DESCRIPTION,
    images: [
      {
        url: 'https://mountain-view-dafna.co.il/photos/unit/porch-seating.jpg',
        alt: 'המרפסת של נוף הרים בדפנה',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'נוף הרים בדפנה',
    description: SITE_DESCRIPTION,
    images: ['https://mountain-view-dafna.co.il/photos/unit/porch-seating.jpg'],
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0d9488',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  // Google Tag Manager ID
  const gtmId = 'GTM-WZJ2QGJ6'
  // Google Analytics 4 Measurement ID
  const gaId = 'G-WTREN42PHT'
  
  return (
    <html lang="he">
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
