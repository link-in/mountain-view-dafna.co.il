'use client'

import { getImageProps } from 'next/image'
import { OPEN_BOOKING_EVENT } from './FloatingAvailability'
import LanguageLink from '@/components/layout/LanguageLink'
import { directDiscountText } from '@/lib/pricing/directDiscount'
import { dirOf, homePath, pricesPath, type Locale } from '@/lib/i18n'
import { useEffect, useRef, useState } from 'react'

// לולאה קצרה בלי קול מתוך סרטון הצילום. התמונה היא הפריים הראשון של הלולאה,
// ולכן המעבר ממנה לסרטון לא מורגש
const POSTER_DESKTOP = '/video/hero-poster-desktop.jpg'
const POSTER_MOBILE = '/video/hero-poster-mobile.jpg'
const VIDEO_DESKTOP = '/video/hero-desktop.mp4'
const VIDEO_MOBILE = '/video/hero-mobile.mp4'

// מסך לגובה מקבל תמונה וסרטון ריבועיים, כדי לא להוריד צדדים שלא רואים
const PORTRAIT = '(max-aspect-ratio: 1/1)'

const TEXT = {
  he: {
    title: 'נוף הרים בדפנה',
    subtitle: 'בין פלגי הדן אל מול נופי חרמון',
    book: 'בדיקת זמינות והזמנה',
    posterAlt: 'קיבוץ דפנה והרי הגולן והחרמון במבט מהאוויר',
    pause: 'עצירת הסרטון',
    play: 'הפעלת הסרטון',
  },
  en: {
    title: 'Mountain View Dafna',
    subtitle: 'Between the Dan streams and Mount Hermon',
    book: 'Check availability and book',
    posterAlt: 'Kibbutz Dafna, the Golan Heights and Mount Hermon from the air',
    pause: 'Pause the video',
    play: 'Play the video',
  },
}

const poster = { alt: '', quality: 60 }
const { props: desktopPoster } = getImageProps({
  ...poster,
  src: POSTER_DESKTOP,
  width: 1920,
  height: 1080,
  sizes: 'max(100vw, 150vh)',
  loading: 'eager',
  fetchPriority: 'high',
})
const { props: mobilePoster } = getImageProps({
  ...poster,
  src: POSTER_MOBILE,
  width: 1080,
  height: 1080,
  sizes: '100vw',
})

const layerStyle = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  objectFit: 'cover',
} as const

const Hero = ({ locale }: { locale: Locale }) => {
  const text = TEXT[locale]
  const videoRef = useRef<HTMLVideoElement>(null)
  const [videoSrc, setVideoSrc] = useState<string | null>(null)
  const [hasStarted, setHasStarted] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)

  // הסרטון נטען רק אחרי שהדף סיים להיטען, כדי שלא יאט את הופעת התמונה הראשית.
  // בחיסכון בנתונים, או כשהגולש ביקש להפחית תנועה, נשארת רק התמונה
  useEffect(() => {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    if (connection?.saveData || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const loadVideo = () =>
      setVideoSrc(window.matchMedia(PORTRAIT).matches ? VIDEO_MOBILE : VIDEO_DESKTOP)

    if (document.readyState === 'complete') {
      loadVideo()
      return
    }
    window.addEventListener('load', loadVideo)
    return () => window.removeEventListener('load', loadVideo)
  }, [])

  const togglePlayback = () => {
    const video = videoRef.current
    if (!video) return
    if (video.paused) {
      video.play().catch(() => {})
    } else {
      video.pause()
    }
  }

  return (
    <section className="bg-image-slider bg-light" id="home" style={{ borderBottom: '10px solid #2e2e2e' }}>
      <picture>
        <source media={PORTRAIT} srcSet={mobilePoster.srcSet} sizes={mobilePoster.sizes} />
        <img {...desktopPoster} alt={text.posterAlt} style={layerStyle} />
      </picture>

      {videoSrc && (
        <video
          ref={videoRef}
          src={videoSrc}
          autoPlay
          muted
          loop
          playsInline
          aria-hidden="true"
          tabIndex={-1}
          onPlaying={() => {
            setHasStarted(true)
            setIsPlaying(true)
          }}
          onPause={() => setIsPlaying(false)}
          style={{ ...layerStyle, opacity: hasStarted ? 1 : 0, transition: 'opacity 0.6s ease' }}
        />
      )}

      <LanguageLink locale={locale} href={homePath(locale === 'he' ? 'en' : 'he')} className="hero-language" />

      <div className="hero-content">
        <h1 className="hero-title">{text.title}</h1>
        <p className="hero-subtitle">{text.subtitle}</p>
        {directDiscountText && <p className="hero-discount" dir={dirOf(locale)}>{directDiscountText.short[locale]}</p>}
        {/* A real link, so the way to book also exists without JavaScript */}
        <a
          href={pricesPath(locale)}
          className="hero-cta"
          onClick={(event) => {
            event.preventDefault()
            window.dispatchEvent(new Event(OPEN_BOOKING_EVENT))
          }}
        >
          {text.book}
        </a>
      </div>

      {hasStarted && (
        <button
          type="button"
          className="hero-video-toggle"
          onClick={togglePlayback}
          aria-label={isPlaying ? text.pause : text.play}
        >
          <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
            {isPlaying ? <path d="M6 5h4v14H6zM14 5h4v14h-4z" /> : <path d="M8 5v14l11-7z" />}
          </svg>
        </button>
      )}
    </section>
  )
}

export default Hero
