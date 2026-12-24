'use client'

import { useState, useEffect, useRef, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { Icon } from '@iconify/react'
import BookingCalendar from './BookingCalendar'
import styles from './FloatingAvailability.module.css'

/** אירוע שפותח את חלון ההזמנות מכל מקום בדף */
export const OPEN_BOOKING_EVENT = 'open-booking'

const FloatingAvailabilityContent = () => {
  const [isOpen, setIsOpen] = useState(false)
  const searchParams = useSearchParams()

  // פתיחה אוטומטית אם יש תאריכים ב-URL
  useEffect(() => {
    if (searchParams.get('checkin')) {
      setIsOpen(true)
    }
  }, [searchParams])

  useEffect(() => {
    const open = () => setIsOpen(true)
    window.addEventListener(OPEN_BOOKING_EVENT, open)
    return () => window.removeEventListener(OPEN_BOOKING_EVENT, open)
  }, [])

  const closeButton = useRef<HTMLButtonElement>(null)
  const openButton = useRef<HTMLButtonElement>(null)

  // While the window is open: Escape closes it, and the page behind it does not scroll.
  useEffect(() => {
    if (!isOpen) return
    const opener = openButton.current
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false)
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', onKeyDown)
    closeButton.current?.focus({ preventScroll: true })
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKeyDown)
      opener?.focus({ preventScroll: true })
    }
  }, [isOpen])

  return (
    <>
      <button ref={openButton} type="button" onClick={() => setIsOpen(true)} className={styles.open} aria-label="פתח חלון הזמנות">
        <Icon icon="mdi:calendar-check" style={{ fontSize: '28px' }} />
      </button>

      {isOpen && (
        <div className={styles.overlay} onClick={(event) => event.target === event.currentTarget && setIsOpen(false)}>
          <div className={styles.window} role="dialog" aria-modal="true" aria-labelledby="booking-window-title">
            <div className={styles.header}>
              <h2 id="booking-window-title" className={styles.title}>הזמנה ישירה</h2>
              <button ref={closeButton} type="button" className={styles.close} onClick={() => setIsOpen(false)} aria-label="סגור">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
              </button>
            </div>
            <div className={styles.body}>
              <BookingCalendar />
            </div>
          </div>
        </div>
      )}
    </>
  )
}

const FloatingAvailability = () => {
  return (
    <Suspense fallback={null}>
      <FloatingAvailabilityContent />
    </Suspense>
  )
}

export default FloatingAvailability
