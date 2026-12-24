'use client'

import React, { useState, useEffect, useRef } from 'react'
import { getDayAction } from '@/lib/booking/calendarSelection'
import { property } from '@/lib/property'
import CalendarMonth from './CalendarMonth'
import styles from './BookingCalendar.module.css'

// Date utility functions
const normalizeDate = (value: Date) => {
  const normalized = new Date(value)
  normalized.setHours(0, 0, 0, 0)
  return normalized
}

const toKey = (value: Date) => {
  const year = value.getFullYear()
  const month = String(value.getMonth() + 1).padStart(2, '0')
  const day = String(value.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const addMonths = (date: Date, months: number) => {
  const copy = new Date(date)
  copy.setDate(1)
  copy.setMonth(copy.getMonth() + months)
  return copy
}

const startOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1)
const endOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth() + 1, 0)

type AvailabilityData = {
  date: string
  price: number
  available: boolean
  minStay: number
}

const monthKey = (date: Date) => toKey(date).slice(0, 7)

const shortDate = new Intl.DateTimeFormat('he-IL', { weekday: 'short', day: 'numeric', month: 'long' })
const nightsLabel = (count: number) => (count === 1 ? 'לילה אחד' : `${count} לילות`)
const guestsLabel = (adults: number, children: number) =>
  `${adults === 1 ? 'מבוגר אחד' : `${adults} מבוגרים`}${children === 0 ? '' : children === 1 ? ' וילד אחד' : ` ו-${children} ילדים`}`

export default function BookingCalendar() {
  const [currentMonth, setCurrentMonth] = useState(() => startOfMonth(new Date()))
  const [checkInDate, setCheckInDate] = useState<Date | null>(null)
  const [checkOutDate, setCheckOutDate] = useState<Date | null>(null)
  // Every night loaded so far, by date. Months add up, so a stay can start in one month and end in the next.
  const [availabilityMap, setAvailabilityMap] = useState<Record<string, AvailabilityData>>({})
  const [loadedMonths, setLoadedMonths] = useState<ReadonlySet<string>>(new Set())
  const [loadFailed, setLoadFailed] = useState(false)
  const requestedMonths = useRef(new Set<string>())
  const [hoveredDate, setHoveredDate] = useState<Date | null>(null)
  const [showBookingForm, setShowBookingForm] = useState(false)
  
  // Form state
  const isDev = process.env.NODE_ENV === 'development'
  const [firstName, setFirstName] = useState(isDev ? 'צור' : '')
  const [lastName, setLastName] = useState(isDev ? 'ברכה' : '')
  const [email, setEmail] = useState(isDev ? 'zurbracha@gmail.com' : '')
  const [phone, setPhone] = useState(isDev ? '0528676516' : '')
  const [numAdult, setNumAdult] = useState(2)
  const [numChild, setNumChild] = useState(0)
  const [notes, setNotes] = useState(isDev ? `הזמנת בדיקה #${Math.floor(10000 + Math.random() * 90000)} — אל תחייב` : '')

  // האזנה לתוצאת תשלום מה-iframe (success / cancelled / error)
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (!event.data?.type) return
      if (event.data.type === 'payment-success') {
        setPaymentStatus('success')
        setPaymentResult(event.data.result ?? null)
        setPaymentUrl(null)
      } else if (event.data.type === 'payment-cancelled') {
        setPaymentStatus('cancelled')
        setPaymentUrl(null)
      } else if (event.data.type === 'payment-error') {
        setPaymentStatus('error')
        setPaymentResult(event.data ?? null)
        setPaymentUrl(null)
      }
    }
    window.addEventListener('message', handleMessage)
    return () => window.removeEventListener('message', handleMessage)
  }, [])

  // מילוי אוטומטי כשיש ?test=... ב-URL (רץ רק ב-client אחרי mount)
  useEffect(() => {
    const testToken = new URLSearchParams(window.location.search).get('test')
    if (!testToken) return
    const testId = Math.floor(10000 + Math.random() * 90000)
    setFirstName('צור')
    setLastName('ברכה')
    setEmail('zurbracha@gmail.com')
    setPhone('0528676516')
    setNotes(`הזמנת בדיקה #${testId} — אל תחייב`)
  }, [])

  // Dates and guests from the URL (/?checkin=&checkout=&adults=&children=), as linked from /prices
  // and from AI assistants. The server still prices and validates the stay.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const parse = (value: string | null) => {
      if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
      const [year, month, day] = value.split('-').map(Number)
      const date = new Date(year, month - 1, day)
      return toKey(date) === value ? date : null
    }
    const from = parse(params.get('checkin'))
    const to = parse(params.get('checkout'))
    if (!from || from < normalizeDate(new Date())) return
    setCurrentMonth(startOfMonth(from))
    setCheckInDate(from)
    if (to && to > from) setCheckOutDate(to)
    const adults = Number(params.get('adults'))
    const children = Number(params.get('children'))
    if (Number.isInteger(adults) && adults >= 1 && adults <= 5) setNumAdult(adults)
    if (Number.isInteger(children) && children >= 1 && children <= 4) setNumChild(children)
  }, [])

  const [submitting, setSubmitting] = useState(false)
  const [bookingError, setBookingError] = useState<string | null>(null)
  const [paymentUrl, setPaymentUrl] = useState<string | null>(null)
  const [paymentStatus, setPaymentStatus] = useState<'idle' | 'success' | 'cancelled' | 'error'>('idle')
  const [paymentResult, setPaymentResult] = useState<Record<string, unknown> | null>(null)
  
  // Price calculation state
  const [calculatedPrice, setCalculatedPrice] = useState<number | null>(null)
  const [calculatingPrice, setCalculatingPrice] = useState(false)
  const [priceBreakdown, setPriceBreakdown] = useState<any>(null)
  // Why there is no price: a minimum-stay or availability message from the server, or the date picker.
  const [priceError, setPriceError] = useState<string | null>(null)

  const today = normalizeDate(new Date())
  const todayKey = toKey(today)

  // Load three months at a time, and only when a month on screen (up to two) is missing.
  // Every load costs Beds24 quota, so months that were already loaded are not requested again.
  useEffect(() => {
    const missing = [currentMonth, addMonths(currentMonth, 1)].find((month) => !requestedMonths.current.has(monthKey(month)))
    if (!missing || loadFailed) return

    const months = [0, 1, 2].map((offset) => addMonths(missing, offset))
    const keys = months.map(monthKey)
    keys.forEach((key) => requestedMonths.current.add(key))

    const fetchAvailability = async () => {
      try {
        const response = await fetch(`/api/public/availability?from=${toKey(months[0])}&to=${toKey(endOfMonth(months[2]))}`)
        if (!response.ok) {
          throw new Error('Failed to fetch availability')
        }
        const data = await response.json()
        const loaded: AvailabilityData[] = data.dates || []
        setAvailabilityMap((previous) => ({
          ...previous,
          ...Object.fromEntries(loaded.map((night) => [night.date, night])),
        }))
        setLoadedMonths((previous) => new Set([...previous, ...keys]))
      } catch (error) {
        console.error('Error fetching availability:', error)
        keys.forEach((key) => requestedMonths.current.delete(key))
        setLoadFailed(true)
      }
    }

    fetchAvailability()
  }, [currentMonth, loadFailed])

  const dayAction = (date: Date) =>
    getDayAction(toKey(date), {
      today: todayKey,
      checkIn: checkInDate && toKey(checkInDate),
      checkOut: checkOutDate && toKey(checkOutDate),
      nights: availabilityMap,
    })

  const handleDateClick = (date: Date) => {
    const action = dayAction(date)
    switch (action.type) {
      case 'check-in':
        setPriceError(null)
        setCheckInDate(date)
        setCheckOutDate(null)
        break
      case 'check-out':
        setPriceError(null)
        setCheckOutDate(date)
        break
      case 'min-stay':
        setPriceError(`בתאריכים האלה אפשר להזמין לפחות ${action.requiredNights} לילות`)
        break
    }
  }

  // Calculate price when dates or guest numbers change
  useEffect(() => {
    if (!checkInDate || !checkOutDate) {
      setCalculatedPrice(null)
      setPriceBreakdown(null)
      setCalculatingPrice(false)
      return
    }
    setPriceError(null)
    setCalculatingPrice(true)

    // Several quick taps on the guest buttons send one request, and a late answer never replaces a newer one.
    let outdated = false
    const calculatePrice = async () => {
      try {
        const response = await fetch('/api/public/calculate-price', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            checkIn: toKey(checkInDate),
            checkOut: toKey(checkOutDate),
            numAdult,
            numChild,
          }),
        })

        const data = await response.json().catch(() => ({}))
        if (outdated) return
        if (!response.ok) {
          throw new Error(data?.error || 'לא ניתן לחשב מחיר כרגע. נסו שוב בעוד רגע.')
        }

        setCalculatedPrice(data.price)
        setPriceBreakdown(data.breakdown)
      } catch (error) {
        if (outdated) return
        console.error('Error calculating price:', error)
        // No fallback price: the server is the only source of the amount that will be charged.
        setCalculatedPrice(null)
        setPriceBreakdown(null)
        setPriceError(error instanceof Error ? error.message : 'לא ניתן לחשב מחיר כרגע')
      } finally {
        if (!outdated) setCalculatingPrice(false)
      }
    }

    const timer = setTimeout(calculatePrice, 400)
    return () => {
      outdated = true
      clearTimeout(timer)
    }
  }, [checkInDate, checkOutDate, numAdult, numChild])

  const handleBookNow = () => {
    if (checkInDate && checkOutDate) {
      setShowBookingForm(true)
    }
  }

  const handleSubmitBooking = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!checkInDate || !checkOutDate || calculatedPrice === null) {
      return
    }
    
    setSubmitting(true)
    setBookingError(null)
    
    try {
      // Forward ?test=<token> from the URL to enable mock-mode payments
      // (used for safe end-to-end testing in production)
      const testToken =
        typeof window !== 'undefined'
          ? new URLSearchParams(window.location.search).get('test')
          : null

      // בסביבת בדיקה עם טוקן — שלח ₪1 בלבד (לבדיקת זרימת תשלום אמיתי)
      const priceToCharge = testToken ? 1 : calculatedPrice

      const response = await fetch('/api/public/payment/init', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          firstName,
          lastName,
          email,
          phone,
          checkIn: toKey(checkInDate),
          checkOut: toKey(checkOutDate),
          numAdult,
          numChild,
          notes,
          totalPrice: priceToCharge,
          ...(testToken ? { testToken } : {}),
        }),
      })
      
      if (!response.ok) {
        const error = await response.json()
        // The price changed since it was shown: show the new amount before charging it.
        if (error?.code === 'price_changed' && typeof error.price === 'number') {
          setCalculatedPrice(error.price)
        }
        throw new Error(error.error || 'שגיאה ביצירת עמוד תשלום')
      }
      
      const { paymentUrl: url } = await response.json()

      // redirect ישיר לקארדקום — הכי אמין לכל מכשיר (כולל מובייל)
      window.location.href = url
    } catch (error) {
      setBookingError(error instanceof Error ? error.message : 'שגיאה — אנא נסה שוב')
      setSubmitting(false)
    }
    // Note: setSubmitting(false) is intentionally NOT called on success —
    // the page navigates away to Cardcom, keeping the button disabled.
  }

  const nights = checkInDate && checkOutDate ? Math.round((checkOutDate.getTime() - checkInDate.getTime()) / 86_400_000) : 0
  const isTestMode2 = typeof window !== 'undefined' && Boolean(new URLSearchParams(window.location.search).get('test'))
  const displayPrice = isTestMode2 ? 1 : (calculatedPrice ?? 0)

  // Check if we can go back to previous month (can't go before current month)
  const canGoBackward = () => {
    const currentMonthStart = startOfMonth(new Date())
    return currentMonth > currentMonthStart
  }

  // שלב 3 — הצגת תוצאת תשלום inline
  if (paymentStatus === 'success') {
    const r = paymentResult as { guestName?: string; bookingId?: string; checkIn?: string; checkOut?: string; amountPaid?: number } | null
    return (
      <div style={{ width: '100%', maxWidth: '600px', margin: '0 auto', direction: 'rtl', textAlign: 'center', padding: '40px 20px' }}>
        <div style={{ width: '80px', height: '80px', background: 'linear-gradient(135deg,#4caf50,#45a049)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', fontSize: '2.5rem', color: 'white', boxShadow: '0 8px 24px rgba(76,175,80,0.3)' }}>✓</div>
        <h2 style={{ color: '#2e7d32', marginBottom: '8px' }}>ההזמנה אושרה!</h2>
        <p style={{ color: '#666', marginBottom: '24px' }}>תודה {r?.guestName}! קיבלנו את תשלומך בהצלחה.</p>
        {r && (
          <div style={{ background: '#f1f8e9', border: '2px solid #a5d6a7', borderRadius: '14px', padding: '20px', marginBottom: '24px', textAlign: 'right' }}>
            {r.bookingId && <div style={{ padding: '8px 0', borderBottom: '1px solid rgba(0,0,0,0.07)', display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#555' }}>מספר הזמנה</span><strong>{r.bookingId}</strong></div>}
            {r.checkIn && <div style={{ padding: '8px 0', borderBottom: '1px solid rgba(0,0,0,0.07)', display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#555' }}>כניסה</span><span>{r.checkIn}</span></div>}
            {r.checkOut && <div style={{ padding: '8px 0', borderBottom: '1px solid rgba(0,0,0,0.07)', display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#555' }}>יציאה</span><span>{r.checkOut}</span></div>}
            {r.amountPaid && <div style={{ padding: '8px 0', display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#555' }}>סכום ששולם</span><strong style={{ color: '#2e7d32' }}>₪{Number(r.amountPaid).toLocaleString()}</strong></div>}
          </div>
        )}
        <p style={{ background: '#fff8e1', border: '1px solid #ffe082', borderRadius: '10px', padding: '12px', fontSize: '0.9rem', color: '#6d4c00' }}>📱 הודעת WhatsApp עם פרטי ההזמנה נשלחה לטלפון שלך.</p>
      </div>
    )
  }

  if (paymentStatus === 'cancelled') {
    return (
      <div style={{ width: '100%', maxWidth: '600px', margin: '0 auto', direction: 'rtl', textAlign: 'center', padding: '40px 20px' }}>
        <div style={{ width: '80px', height: '80px', background: 'linear-gradient(135deg,#ff9800,#f57c00)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', fontSize: '2.5rem', color: 'white' }}>↩</div>
        <h2 style={{ color: '#e65100', marginBottom: '8px' }}>ביטלת את התשלום</h2>
        <p style={{ color: '#666', marginBottom: '24px' }}>לא בוצע חיוב. התאריכים שבחרת עדיין פנויים.</p>
        <button onClick={() => { setPaymentStatus('idle'); setShowBookingForm(true) }} style={{ background: 'linear-gradient(135deg,#0f766e,#115e59)', color: 'white', border: 'none', padding: '14px 32px', borderRadius: '30px', fontWeight: 600, cursor: 'pointer', fontSize: '1rem' }}>חזרה לטופס</button>
      </div>
    )
  }

  if (paymentStatus === 'error') {
    return (
      <div style={{ width: '100%', maxWidth: '600px', margin: '0 auto', direction: 'rtl', textAlign: 'center', padding: '40px 20px' }}>
        <div style={{ width: '80px', height: '80px', background: 'linear-gradient(135deg,#ef5350,#c62828)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', fontSize: '2.5rem', color: 'white' }}>✗</div>
        <h2 style={{ color: '#c62828', marginBottom: '8px' }}>שגיאה בתשלום</h2>
        <p style={{ color: '#666', marginBottom: '8px' }}>{(paymentResult as { error?: string } | null)?.error ?? 'אירעה שגיאה בעיבוד התשלום.'}</p>
        <p style={{ color: '#888', fontSize: '0.9rem', marginBottom: '24px' }}>לא בוצע חיוב.</p>
        <button onClick={() => { setPaymentStatus('idle'); setShowBookingForm(true) }} style={{ background: 'linear-gradient(135deg,#0f766e,#115e59)', color: 'white', border: 'none', padding: '14px 32px', borderRadius: '30px', fontWeight: 600, cursor: 'pointer', fontSize: '1rem' }}>נסה שוב</button>
      </div>
    )
  }

  // שלב 3 — ממתין לחזרה מדף התשלום (נפתח בחלון חדש)
  if (paymentUrl) {
    return (
      <div style={{ width: '100%', maxWidth: '600px', margin: '0 auto', direction: 'rtl', textAlign: 'center', padding: '40px 20px' }}>
        <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🔒</div>
        <h3 style={{ color: '#333', marginBottom: '12px' }}>עמוד התשלום נפתח בחלון חדש</h3>
        <p style={{ color: '#666', marginBottom: '28px', lineHeight: 1.6 }}>
          השלם את התשלום בחלון שנפתח.<br />
          לאחר התשלום תועבר אוטומטית חזרה לאתר.
        </p>
        <button
          onClick={() => window.open(paymentUrl, '_blank')}
          style={{
            background: 'linear-gradient(135deg,#0f766e,#115e59)',
            color: 'white',
            border: 'none',
            padding: '14px 32px',
            borderRadius: '30px',
            fontWeight: 600,
            cursor: 'pointer',
            fontSize: '1rem',
            marginBottom: '16px',
            display: 'block',
            width: '100%',
          }}
        >
          💳 פתח את עמוד התשלום
        </button>
        <button
          onClick={() => { setPaymentUrl(null); setShowBookingForm(true) }}
          style={{ background: 'transparent', border: '2px solid #0f766e', color: '#0f766e', padding: '10px 24px', borderRadius: '25px', fontWeight: 600, cursor: 'pointer', fontSize: '0.95rem' }}
        >
          ← חזרה לטופס
        </button>
      </div>
    )
  }

  if (showBookingForm) {
    return (
      <div style={{
        width: '100%',
        maxWidth: '640px',
        margin: '0 auto',
        padding: '20px',
        direction: 'rtl'
      }}>
        <button 
          onClick={() => setShowBookingForm(false)}
          style={{
            background: 'linear-gradient(135deg, rgba(15, 118, 110, 0.1) 0%, rgba(17, 94, 89, 0.1) 100%)',
            border: '2px solid #0f766e',
            color: '#0f766e',
            fontSize: '1rem',
            cursor: 'pointer',
            marginBottom: '20px',
            padding: '10px 20px',
            borderRadius: '25px',
            fontWeight: 600,
            transition: 'all 0.3s'
          }}
        >
          ← חזרה ללוח שנה
        </button>
        
        <div style={{
          background: 'linear-gradient(135deg, #0f766e 0%, #115e59 100%)',
          color: 'white',
          padding: '25px',
          borderRadius: '16px',
          marginBottom: '25px',
          boxShadow: '0 10px 30px rgba(15, 118, 110, 0.3)'
        }}>
          <h3 style={{ margin: '0 0 20px 0', fontSize: '1.4rem', textAlign: 'center' }}>פרטי ההזמנה</h3>
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '15px',
            background: 'rgba(255, 255, 255, 0.15)',
            padding: '15px',
            borderRadius: '10px'
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
              <strong>כניסה:</strong> {checkInDate?.toLocaleDateString('he-IL')}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
              <strong>יציאה:</strong> {checkOutDate?.toLocaleDateString('he-IL')}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
              <strong>לילות:</strong> {nights}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
              <strong>אורחים:</strong> {guestsLabel(numAdult, numChild)}
            </div>
            <div style={{
              gridColumn: '1 / -1',
              fontSize: '1.5rem',
              paddingTop: '15px',
              marginTop: '15px',
              borderTop: '2px solid rgba(255, 255, 255, 0.3)',
              textAlign: 'center',
              fontWeight: 700
            }}>
              {calculatingPrice ? (
                <><strong>מחשב מחיר...</strong></>
              ) : calculatedPrice !== null ? (
                <>
                  <strong>סה"כ:</strong> ₪{calculatedPrice.toLocaleString()}
                  {priceBreakdown && priceBreakdown.totalSurcharge > 0 && (
                    <div style={{ fontSize: '0.85rem', fontWeight: 400, marginTop: '5px', opacity: 0.9 }}>
                      (כולל תוספת עבור {priceBreakdown.extraAdults > 0 && `${priceBreakdown.extraAdults} מבוגרים נוספים`}
                      {priceBreakdown.extraAdults > 0 && priceBreakdown.extraChildren > 0 && ' + '}
                      {priceBreakdown.extraChildren > 0 && `${priceBreakdown.extraChildren} ילדים`})
                    </div>
                  )}
                </>
              ) : priceError ? (
                <span style={{ fontSize: '1rem', fontWeight: 600 }}>{priceError}</span>
              ) : (
                <><strong>בחר תאריכים</strong></>
              )}
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmitBooking} style={{
          background: 'white',
          padding: '30px',
          borderRadius: '16px',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)'
        }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '20px' }}>
            <div style={{ marginBottom: '20px' }}>
              <label htmlFor="booking-firstName" style={{ display: 'block', marginBottom: '10px', fontWeight: 600, color: '#333', fontSize: '0.95rem' }}>שם פרטי *</label>
              <input
                id="booking-firstName"
                name="firstName"
                autoComplete="given-name"
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
                style={{
                  width: '100%',
                  padding: '14px 16px',
                  border: '2px solid #e0e0e0',
                  borderRadius: '10px',
                  fontSize: '1rem',
                  background: '#fafafa',
                  transition: 'all 0.3s'
                }}
              />
            </div>
            <div style={{ marginBottom: '20px' }}>
              <label htmlFor="booking-lastName" style={{ display: 'block', marginBottom: '10px', fontWeight: 600, color: '#333', fontSize: '0.95rem' }}>שם משפחה *</label>
              <input
                id="booking-lastName"
                name="lastName"
                autoComplete="family-name"
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
                style={{
                  width: '100%',
                  padding: '14px 16px',
                  border: '2px solid #e0e0e0',
                  borderRadius: '10px',
                  fontSize: '1rem',
                  background: '#fafafa',
                  transition: 'all 0.3s'
                }}
              />
            </div>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label htmlFor="booking-email" style={{ display: 'block', marginBottom: '10px', fontWeight: 600, color: '#333', fontSize: '0.95rem' }}>אימייל *</label>
            <input
              id="booking-email"
              name="email"
              autoComplete="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '14px 16px',
                border: '2px solid #e0e0e0',
                borderRadius: '10px',
                fontSize: '1rem',
                background: '#fafafa',
                transition: 'all 0.3s'
              }}
            />
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label htmlFor="booking-phone" style={{ display: 'block', marginBottom: '10px', fontWeight: 600, color: '#333', fontSize: '0.95rem' }}>טלפון *</label>
            <input
              id="booking-phone"
              name="phone"
              autoComplete="tel"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
              placeholder="05xxxxxxxx"
              style={{
                width: '100%',
                padding: '14px 16px',
                border: '2px solid #e0e0e0',
                borderRadius: '10px',
                fontSize: '1rem',
                background: '#fafafa',
                transition: 'all 0.3s'
              }}
            />
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label htmlFor="booking-notes" style={{ display: 'block', marginBottom: '10px', fontWeight: 600, color: '#333', fontSize: '0.95rem' }}>הערות (אופציונלי)</label>
            <textarea
              id="booking-notes"
              name="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              placeholder="מגיעים עם תינוק? בקשות מיוחדות, שעת הגעה משוערת"
              style={{
                width: '100%',
                padding: '14px 16px',
                border: '2px solid #e0e0e0',
                borderRadius: '10px',
                fontSize: '1rem',
                background: '#fafafa',
                transition: 'all 0.3s',
                resize: 'vertical',
                fontFamily: 'inherit'
              }}
            />
          </div>

          {bookingError && (
            <div style={{
              background: 'linear-gradient(135deg, #ffebee 0%, #ffcdd2 100%)',
              color: '#c62828',
              padding: '15px',
              borderRadius: '10px',
              marginBottom: '20px',
              textAlign: 'center',
              fontWeight: 600,
              border: '2px solid #ef5350'
            }}>
              {bookingError}
            </div>
          )}

          {/* תצוגת מחיר סופי */}
          {calculatedPrice !== null && (
            <div style={{
              background: 'linear-gradient(135deg, #f5f7fa 0%, #e8eef5 100%)',
              padding: '20px',
              borderRadius: '12px',
              marginBottom: '20px',
              textAlign: 'center',
              border: '2px solid #0f766e'
            }}>
              <div style={{ fontSize: '0.95rem', color: '#666', marginBottom: '8px' }}>
                סכום לתשלום
              </div>
              <div style={{ 
                fontSize: '2.2rem', 
                fontWeight: 700, 
                color: '#0f766e',
                marginBottom: '8px'
              }}>
                ₪{calculatedPrice.toLocaleString()}
              </div>
              {priceBreakdown && (
                <div style={{ fontSize: '0.85rem', color: '#888' }}>
                  {nights} {nights === 1 ? 'לילה אחד' : 'לילות'} • {priceBreakdown.numAdult} מבוגרים
                  {priceBreakdown.numChild > 0 && ` • ${priceBreakdown.numChild} ילדים`}
                  {priceBreakdown.totalSurcharge > 0 && (
                    <div style={{ marginTop: '5px', color: '#0f766e' }}>
                      כולל תוספת אורחים: ₪{priceBreakdown.totalSurcharge.toLocaleString()}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          <div style={{ marginBottom: '12px', color: '#444', fontSize: '0.95rem' }}>
            <strong>מדיניות ביטולים</strong>
            <ul style={{ margin: '6px 0 0', paddingRight: '20px', paddingLeft: 0 }}>
              {property.cancellationPolicy.map((term) => (
                <li key={term.en}>{term.he}</li>
              ))}
            </ul>
          </div>

          <details style={{ marginBottom: '16px', color: '#444', fontSize: '0.95rem' }}>
            <summary style={{ cursor: 'pointer' }}>
              כניסה מ-{property.checkInFrom}, יציאה עד {property.checkOutBy}. שעות וכללי הבית
            </summary>
            <ul style={{ margin: '10px 0 0', paddingRight: '20px', paddingLeft: 0 }}>
              {property.houseRules.map((rule) => (
                <li key={rule.en}>{rule.he}</li>
              ))}
            </ul>
          </details>

          <button
            type="submit"
            disabled={submitting || calculatedPrice === null || calculatingPrice}
            style={{
              width: '100%',
              background: (submitting || calculatedPrice === null || calculatingPrice)
                ? '#ccc'
                : 'linear-gradient(135deg, #0f766e 0%, #115e59 100%)',
              color: 'white',
              border: 'none',
              padding: '16px',
              borderRadius: '12px',
              fontSize: '1.15rem',
              fontWeight: 700,
              cursor: (submitting || calculatedPrice === null || calculatingPrice) ? 'not-allowed' : 'pointer',
              transition: 'all 0.3s',
              boxShadow: '0 8px 20px rgba(15, 118, 110, 0.3)',
              marginTop: '10px',
              opacity: (submitting || calculatedPrice === null || calculatingPrice) ? 0.5 : 1
            }}
          >
            {submitting ? '⏳ מעביר לתשלום...' : `💳 לתשלום מאובטח — ₪${displayPrice.toLocaleString()}`}
          </button>
        </form>
      </div>
    )
  }

  const clearDates = () => {
    setPriceError(null)
    setCheckInDate(null)
    setCheckOutDate(null)
  }

  // While choosing a check-out, the band follows the pointer over days that can end the stay.
  const rangeEnd = checkOutDate ?? (hoveredDate && dayAction(hoveredDate).type === 'check-out' ? hoveredDate : null)
  const minStay = checkInDate ? availabilityMap[toKey(checkInDate)]?.minStay || 1 : 1
  const hint = !checkInDate
    ? 'בחרו תאריך כניסה'
    : !checkOutDate
      ? `בחרו תאריך יציאה${minStay > 1 ? `, לפחות ${nightsLabel(minStay)}` : ''}`
      : nightsLabel(nights)

  return (
    <div className={styles.calendar}>
      <div className={styles.dates}>
        {([['כניסה', checkInDate, !checkInDate], ['יציאה', checkOutDate, !!checkInDate && !checkOutDate]] as const).map(([label, date, active]) => (
          <div key={label} className={`${styles.date} ${active ? styles.dateActive : ''}`}>
            <span className={styles.dateLabel}>{label}</span>
            <span className={`${styles.dateValue} ${date ? '' : styles.dateEmpty}`}>{date ? shortDate.format(date) : 'טרם נבחר'}</span>
          </div>
        ))}
      </div>

      <div className={styles.guests}>
        {([
          ['מבוגרים', numAdult, setNumAdult, 1],
          ['ילדים', numChild, setNumChild, 0],
        ] as const).map(([label, count, setCount, min]) => (
          <div key={label} className={styles.guest} role="group" aria-label={label}>
            <span className={styles.guestLabel}>{label}</span>
            <span className={styles.stepper}>
              <button type="button" aria-label={`פחות ${label}`} disabled={count <= min} onClick={() => setCount(count - 1)}>−</button>
              <output aria-live="polite">{count}</output>
              <button type="button" aria-label={`יותר ${label}`} disabled={numAdult + numChild >= property.maxGuests} onClick={() => setCount(count + 1)}>+</button>
            </span>
          </div>
        ))}
        <p className={styles.guestsHint}>תינוק עד גיל שנתיים מתארח ללא תשלום, ולא צריך לספור אותו כאן. עד {property.maxGuests} אורחים ביחידה.</p>
      </div>

      <div className={styles.status}>
        {loadFailed ? (
          <>
            <span role="alert" className={styles.error}>לא הצלחנו לטעון את הזמינות.</span>
            <button type="button" className={styles.textButton} onClick={() => setLoadFailed(false)}>לנסות שוב</button>
          </>
        ) : (
          <>
            {priceError ? <span role="alert" className={styles.error}>{priceError}</span> : <span role="status">{hint}</span>}
            {checkInDate && <button type="button" className={styles.textButton} onClick={clearDates}>ניקוי</button>}
          </>
        )}
      </div>

      <div className={styles.months}>
        {[currentMonth, addMonths(currentMonth, 1)].map((month) => (
          <CalendarMonth
            key={monthKey(month)}
            month={month}
            loading={!loadFailed && !loadedMonths.has(monthKey(month))}
            toKey={toKey}
            todayKey={todayKey}
            checkIn={checkInDate && toKey(checkInDate)}
            checkOut={checkOutDate && toKey(checkOutDate)}
            rangeEnd={rangeEnd && toKey(rangeEnd)}
            nights={availabilityMap}
            getAction={dayAction}
            onSelect={handleDateClick}
            onHover={setHoveredDate}
          />
        ))}
        <button
          type="button"
          className={`${styles.nav} ${styles.previous}`}
          aria-label="לחודש הקודם"
          disabled={!canGoBackward()}
          onClick={() => setCurrentMonth(addMonths(currentMonth, -1))}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>
        </button>
        <button
          type="button"
          className={`${styles.nav} ${styles.next}`}
          aria-label="לחודש הבא"
          onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg>
        </button>
      </div>

      <div className={styles.footer}>
        <div aria-live="polite">
          {calculatingPrice ? (
            <div className={styles.totalNote}>מחשבים מחיר...</div>
          ) : checkOutDate && calculatedPrice !== null ? (
            <>
              <div className={styles.total}>₪{calculatedPrice.toLocaleString()}</div>
              <div className={styles.totalNote}>{nightsLabel(nights)}, {guestsLabel(numAdult, numChild)}</div>
            </>
          ) : (
            <div className={styles.totalNote}>המחיר יוצג אחרי בחירת התאריכים</div>
          )}
        </div>
        <button
          type="button"
          className={styles.continue}
          onClick={handleBookNow}
          disabled={!checkOutDate || calculatingPrice || calculatedPrice === null}
        >
          המשך להזמנה
        </button>
      </div>
    </div>
  )
}
