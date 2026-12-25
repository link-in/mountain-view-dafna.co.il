import type { RefObject } from 'react'
import { Icon } from '@iconify/react'
import type { Locale } from '@/lib/i18n'

const LABELS = {
  he: { left: 'גלול שמאלה', right: 'גלול ימינה' },
  en: { left: 'Scroll left', right: 'Scroll right' },
}

/** Scroll buttons of a carousel, for wide screens. Each arrow moves the row the way it points. */
export default function CarouselArrows({ target, locale }: { target: RefObject<HTMLDivElement | null>; locale: Locale }) {
  const scroll = (side: 'left' | 'right') => {
    const row = target.current
    row?.scrollBy({ left: (side === 'left' ? -1 : 1) * (row.clientWidth / 1.5), behavior: 'smooth' })
  }

  return (
    <div className="carousel-arrows d-none d-md-flex" dir="ltr">
      {(['left', 'right'] as const).map((side) => (
        <button key={side} type="button" onClick={() => scroll(side)} aria-label={LABELS[locale][side]}>
          <Icon icon={`mdi:chevron-${side}`} />
        </button>
      ))}
    </div>
  )
}
