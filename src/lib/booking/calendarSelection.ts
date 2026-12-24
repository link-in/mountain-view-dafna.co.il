/**
 * What a click on a calendar day means, given the dates already chosen. Pure: no React and no clock.
 * The calendar uses it both for clicks and for styling, so a day that looks clickable is clickable.
 *
 * `available` describes the night that starts on that date. A guest leaves in the morning, so the
 * check-out day itself may be taken: only the nights before it must be free.
 *
 * Dates are YYYY-MM-DD strings.
 */
export type CalendarNight = { available: boolean; minStay?: number }

export type DayAction =
  | { type: 'check-in' }
  | { type: 'check-out' }
  /** The nights are free, but there are fewer of them than the minimum stay. */
  | { type: 'min-stay'; requiredNights: number }
  | { type: 'blocked' }

export type DaySelection = {
  today: string
  checkIn: string | null
  checkOut: string | null
  nights: Record<string, CalendarNight | undefined>
}

const nextDay = (date: string) => {
  const d = new Date(`${date}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + 1)
  return d.toISOString().slice(0, 10)
}

export function getDayAction(date: string, { today, checkIn, checkOut, nights }: DaySelection): DayAction {
  const day = nights[date]
  if (date < today || !day) return { type: 'blocked' }

  // A taken day can never start a stay.
  const asCheckIn: DayAction = day.available ? { type: 'check-in' } : { type: 'blocked' }
  if (!checkIn || checkOut || date <= checkIn) return asCheckIn

  // The check-in night was free when it was picked, so it only blocks if it is known to be taken.
  if (nights[checkIn]?.available === false) return asCheckIn

  // Every night must meet its own minimum stay (as Beds24 and the booking channels check it).
  let requiredNights = nights[checkIn]?.minStay || 1
  let selectedNights = 1
  for (let night = nextDay(checkIn); night < date; night = nextDay(night)) {
    const info = nights[night]
    if (!info?.available) return asCheckIn
    requiredNights = Math.max(requiredNights, info.minStay || 1)
    selectedNights += 1
  }

  return selectedNights < requiredNights ? { type: 'min-stay', requiredNights } : { type: 'check-out' }
}
