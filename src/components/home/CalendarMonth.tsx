import type { DayAction } from '@/lib/booking/calendarSelection'
import styles from './BookingCalendar.module.css'

const WEEKDAYS = [
  ['א', 'ראשון'], ['ב', 'שני'], ['ג', 'שלישי'], ['ד', 'רביעי'], ['ה', 'חמישי'], ['ו', 'שישי'], ['ש', 'שבת'],
] as const

const monthTitle = new Intl.DateTimeFormat('he-IL', { month: 'long', year: 'numeric' })
const dayTitle = new Intl.DateTimeFormat('he-IL', { weekday: 'long', day: 'numeric', month: 'long' })

type CalendarMonthProps = {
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
  month, loading, toKey, todayKey, checkIn, checkOut, rangeEnd, nights, getAction, onSelect, onHover,
}: CalendarMonthProps) {
  const dayCount = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const days = Array.from({ length: dayCount }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1))

  return (
    <section className={styles.month} aria-label={monthTitle.format(month)} aria-busy={loading}>
      <h3 className={styles.monthTitle}>{monthTitle.format(month)}</h3>
      <div className={styles.grid} onMouseLeave={() => onHover(null)}>
        {WEEKDAYS.map(([letter, name]) => (
          <abbr key={letter} title={name} className={styles.weekday}>{letter}</abbr>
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
          const status = isStart ? 'כניסה'
            : isEnd ? 'יציאה'
            : isExitOnly ? 'אפשר לצאת ביום הזה'
            : isPast ? 'עבר'
            : isTaken ? 'תפוס'
            : night ? `${night.price} שקלים ללילה`
            : 'אין נתונים'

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
                aria-label={`${dayTitle.format(date)}, ${status}`}
                onClick={() => onSelect(date)}
                onMouseEnter={() => onHover(date)}
                onFocus={() => onHover(date)}
              >
                <span className={styles.number}>{date.getDate()}</span>
                <span className={styles.note}>
                  {isStart ? 'כניסה' : isEnd || isExitOnly ? 'יציאה' : !isPast && night?.available ? `₪${night.price.toLocaleString()}` : ''}
                </span>
              </button>
            </div>
          )
        })}
      </div>
    </section>
  )
}
