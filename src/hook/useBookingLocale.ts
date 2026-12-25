import { useSyncExternalStore } from 'react'
import { readBookingLocale, type Locale } from '@/lib/i18n'

const noChanges = () => () => {}

/** The language the guest booked in, for the payment pages. Hebrew until the browser has answered. */
export const useBookingLocale = (): Locale => useSyncExternalStore(noChanges, readBookingLocale, () => 'he')
