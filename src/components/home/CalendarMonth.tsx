import type { DayAction } from '@/lib/booking/calendarSelection'
import { intlLocale, type Locale } from '@/lib/i18n'
import styles from './BookingCalendar.module.css'

const formats = (locale: Locale) => ({
  monthTitle: new Intl.DateTimeFormat(intlLocale(locale), { month: 'long', year: 'numeric' }),
  dayTitle: new Intl.DateTimeFormat(intlLocale(locale), { weekday: 'long', day: 'numeric', month: 'long' }),
})

const TEXT = {
  he: {
    ...formats('he'),
    weekdays: [['א', 'ראשון'], ['ב', 'שני'], ['ג', 'שלישי'], ['ד', 'רביעי'], ['ה', 'חמישי'], ['ו', 'שישי'], ['ש', 'שבת']],
    checkIn: 'כניסה',
    checkOut: 'יציאה',
    // Shown inside a day cell, which is narrow
    cellIn: 'כניסה',
    cellOut: 'יציאה',
    exitOnly: 'אפשר לצאת ביום הזה',
    past: 'עבר',
    taken: 'תפוס',
    price: (price: number) => `${price} שקלים ללילה`,
    noData: 'אין נתונים',
  },
  en: {
    ...formats('en'),
    weekdays: [['Sun', 'Sunday'], ['Mon', 'Monday'], ['Tue', 'Tuesday'], ['Wed', 'Wednesday'], ['Thu', 'Thursday'], ['Fri', 'Friday'], ['Sat', 'Saturday']],
    checkIn: 'Check-in',
    checkOut: 'Check-out',
    cellIn: 'Arrive',
    cellOut: 'Leave',
    exitOnly: 'you can check out on this day',
    past: 'past',
    taken: 'taken',
    price: (price: number) => `${price} shekels per night`,
    noData: 'no data',
  },
}

type CalendarMonthProps = {
  locale: Locale
  month: Date
  loading: boolean
  toKey: (date: Date) => string
  todayKey: string
  /** The chosen dates; `rangeEnd` is the check-out, or the day under the pointer while choosing one. */
  checkIn: string | null
  checkOut: string | null
  rangeEnd: string | null
  nights: Record<string, { available: boolean; price: number } | undefined>
  getAction: (date: Date) => DayAction
  onSelect: (date: Date) => void
  onHover: (date: Date | null) => void
}

export default function CalendarMonth({
  locale, month, loading, toKey, todayKey, checkIn, checkOut, rangeEnd, nights, getAction, onSelect, onHover,
}: CalendarMonthProps) {
  const text = TEXT[locale]
  const dayCount = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const days = Array.from({ length: dayCount }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1))

  return (
    <section className={styles.month} aria-label={text.monthTitle.format(month)} aria-busy={loading}>
      <h3 className={styles.monthTitle}>{text.monthTitle.format(month)}</h3>
      <div className={styles.grid} onMouseLeave={() => onHover(null)}>
        {text.weekdays.map(([letter, name]) => (
          <abbr key={name} title={name} className={styles.weekday}>{letter}</abbr>
        ))}
        {days.map((date, index) => {
          const key = toKey(date)
          const night = nights[key]
          const isPast = key < todayKey
          const action = getAction(date)
          const isStart = key === checkIn
          const isEnd = key === checkOut
          // A taken day the guest can leave on: the guest is gone before the next stay begins.
          const isExitOnly = !isPast && night?.available === false && action.type === 'check-out'
          const isTaken = !isPast && night?.available === false && !isExitOnly && !isEnd
          const inRange = !!checkIn && !!rangeEnd && rangeEnd > checkIn && key >= checkIn && key <= rangeEnd

          const cell = [
            styles.cell,
            inRange && styles.inRange,
            inRange && isStart && styles.rangeStart,
            inRange && key === rangeEnd && styles.rangeEnd,
          ]
          const day = [
            styles.day,
            loading && !night && !isPast && styles.skeleton,
            isPast && styles.past,
            isTaken && styles.taken,
            isExitOnly && styles.exitOnly,
            (isStart || isEnd) && styles.selected,
            key === todayKey && styles.today,
          ]
          const status = isStart ? text.checkIn
            : isEnd ? text.checkOut
            : isExitOnly ? text.exitOnly
            : isPast ? text.past
            : isTaken ? text.taken
            : night ? text.price(night.price)
            : text.noData

          return (
            <div
              key={key}
              className={cell.filter(Boolean).join(' ')}
              style={index === 0 ? { gridColumnStart: date.getDay() + 1 } : undefined}
            >
              <button
                type="button"
                data-date={key}
                className={day.filter(Boolean).join(' ')}
                disabled={action.type === 'blocked'}
                aria-pressed={isStart || isEnd}
                aria-label={`${text.dayTitle.format(date)}, ${status}`}
                onClick={() => onSelect(date)}
                onMouseEnter={() => onHover(date)}
                onFocus={() => onHover(date)}
              >
                <span className={styles.number}>{date.getDate()}</span>
                <span className={styles.note}>
                  {isStart ? text.cellIn : isEnd || isExitOnly ? text.cellOut : !isPast && night?.available ? `₪${night.price.toLocaleString()}` : ''}
                </span>
              </button>
            </div>
          )
        })}
      </div>
    </section>
  )
}
