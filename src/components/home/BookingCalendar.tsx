'use client'

import React, { useState, useEffect, useMemo } from 'react'
import { property } from '@/lib/property'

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

const isSameDay = (a: Date, b: Date) => a.getTime() === b.getTime()

const addDays = (date: Date, days: number) => {
  const copy = new Date(date)
  copy.setDate(copy.getDate() + days)
  return copy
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

type BookingCalendarProps = {
  onClose?: () => void
}

export default function BookingCalendar({ onClose }: BookingCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(() => startOfMonth(new Date()))
  const [checkInDate, setCheckInDate] = useState<Date | null>(null)
  const [checkOutDate, setCheckOutDate] = useState<Date | null>(null)
  const [availability, setAvailability] = useState<AvailabilityData[]>([])
  const [loading, setLoading] = useState(true)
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

  // Build availability map
  const availabilityMap = useMemo(() => {
    const map: Record<string, AvailabilityData> = {}
    availability.forEach((item) => {
      map[item.date] = item
    })
    return map
  }, [availability])

  // Fetch availability for current month and next 2 months
  useEffect(() => {
    const fetchAvailability = async () => {
      setLoading(true)
      try {
        const start = startOfMonth(currentMonth)
        const end = endOfMonth(addMonths(currentMonth, 2))
        
        const from = toKey(start)
        const to = toKey(end)
        
        const response = await fetch(`/api/public/availability?from=${from}&to=${to}`)
        if (!response.ok) {
          throw new Error('Failed to fetch availability')
        }
        
        const data = await response.json()
        setAvailability(data.dates || [])
      } catch (error) {
        console.error('Error fetching availability:', error)
      } finally {
        setLoading(false)
      }
    }
    
    fetchAvailability()
  }, [currentMonth])

  // Build calendar days
  const days = useMemo(() => {
    const start = startOfMonth(currentMonth)
    const end = endOfMonth(currentMonth)
    const leading = start.getDay()
    const totalCells = leading + end.getDate()
    const rows = Math.ceil(totalCells / 7) * 7

    const result: Date[] = []
    const firstCell = addDays(start, -leading)
    for (let i = 0; i < rows; i += 1) {
      result.push(addDays(firstCell, i))
    }
    return result
  }, [currentMonth])

  const handleDateClick = (date: Date) => {
    const key = toKey(date)
    const dayInfo = availabilityMap[key]
    
    // Can't select past dates
    if (date < today) {
      return
    }
    
    // Can't select unavailable dates
    if (!dayInfo?.available) {
      return
    }

    // First click = check-in
    if (!checkInDate) {
      setPriceError(null)
      setCheckInDate(date)
      setCheckOutDate(null)
      return
    }

    // Second click = check-out
    if (checkInDate && !checkOutDate) {
      if (date <= checkInDate) {
        // Reset if selecting earlier date
        setCheckInDate(date)
        setCheckOutDate(null)
      } else {
        // Validate all dates in range are available
        let cursor = addDays(checkInDate, 1)
        let allAvailable = true
        while (cursor < date) {
          const cursorKey = toKey(cursor)
          const cursorInfo = availabilityMap[cursorKey]
          if (!cursorInfo?.available) {
            allAvailable = false
            break
          }
          cursor = addDays(cursor, 1)
        }
        
        // Every night must meet its own minimum stay (as Beds24 and the booking channels check it).
        let requiredNights = 1
        for (let night = checkInDate; night < date; night = addDays(night, 1)) {
          requiredNights = Math.max(requiredNights, availabilityMap[toKey(night)]?.minStay || 1)
        }
        const selectedNights = Math.round((date.getTime() - checkInDate.getTime()) / 86_400_000)

        if (allAvailable && selectedNights < requiredNights) {
          setPriceError(`בתאריכים האלה אפשר להזמין לפחות ${requiredNights} לילות`)
          return
        }

        if (allAvailable) {
          setPriceError(null)
          setCheckOutDate(date)
        } else {
          // Can't book - there are unavailable days in range
          setCheckInDate(date)
          setCheckOutDate(null)
        }
      }
      return
    }

    // Third click = reset
    setPriceError(null)
    setCheckInDate(date)
    setCheckOutDate(null)
  }

  const getDayClassName = (date: Date) => {
    const key = toKey(date)
    const dayInfo = availabilityMap[key]
    const isToday = key === todayKey
    const isCurrentMonth = date.getMonth() === currentMonth.getMonth()
    const isPast = date < today
    const isAvailable = dayInfo?.available
    const isCheckIn = checkInDate && isSameDay(date, checkInDate)
    const isCheckOut = checkOutDate && isSameDay(date, checkOutDate)
    
    let isInRange = false
    if (checkInDate && checkOutDate) {
      isInRange = date > checkInDate && date < checkOutDate
    }

    let classes = 'calendar-day'
    
    if (!isCurrentMonth) {
      classes += ' other-month'
    }
    
    if (isPast) {
      classes += ' past'
    } else if (!isAvailable) {
      classes += ' unavailable'
    } else if (isCheckIn) {
      classes += ' check-in'
    } else if (isCheckOut) {
      classes += ' check-out'
    } else if (isInRange) {
      classes += ' in-range'
    } else if (isAvailable) {
      classes += ' available'
    }
    
    if (isToday) {
      classes += ' today'
    }
    
    return classes
  }

  const calculateTotal = () => {
    if (!checkInDate || !checkOutDate) {
      return { nights: 0, total: 0 }
    }
    
    let cursor = checkInDate
    let nights = 0
    let total = 0
    
    while (cursor < checkOutDate) {
      const key = toKey(cursor)
      const dayInfo = availabilityMap[key]
      total += dayInfo?.price || 0
      nights += 1
      cursor = addDays(cursor, 1)
    }
    
    return { nights, total }
  }

  // Calculate price when dates or guest numbers change
  useEffect(() => {
    if (!checkInDate || !checkOutDate) {
      setCalculatedPrice(null)
      setPriceBreakdown(null)
      return
    }
    setPriceError(null)

    const calculatePrice = async () => {
      setCalculatingPrice(true)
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
        if (!response.ok) {
          throw new Error(data?.error || 'לא ניתן לחשב מחיר כרגע. נסו שוב בעוד רגע.')
        }

        setCalculatedPrice(data.price)
        setPriceBreakdown(data.breakdown)
      } catch (error) {
        console.error('Error calculating price:', error)
        // No fallback price: the server is the only source of the amount that will be charged.
        setCalculatedPrice(null)
        setPriceBreakdown(null)
        setPriceError(error instanceof Error ? error.message : 'לא ניתן לחשב מחיר כרגע')
      } finally {
        setCalculatingPrice(false)
      }
    }

    calculatePrice()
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

  const monthLabel = new Intl.DateTimeFormat('he-IL', { month: 'long', year: 'numeric' }).format(currentMonth)
  const { nights } = calculateTotal()
  const total = calculatedPrice !== null ? calculatedPrice : 0
  const isTestMode2 = typeof window !== 'undefined' && Boolean(new URLSearchParams(window.location.search).get('test'))
  const displayPrice = isTestMode2 ? 1 : (calculatedPrice ?? 0)

  // Check if we can go back to previous month (can't go before current month)
  const canGoBackward = () => {
    const currentMonthStart = startOfMonth(new Date())
    return currentMonth > currentMonthStart
  }

  // Scroll to booking button when dates are selected
  useEffect(() => {
    if (checkInDate && checkOutDate) {
      // Wait for animation to start, then scroll
      setTimeout(() => {
        const summaryElement = document.querySelector('.selection-summary')
        if (summaryElement) {
          summaryElement.scrollIntoView({ 
            behavior: 'smooth', 
            block: 'end',
            inline: 'nearest'
          })
        }
      }, 350)
    }
  }, [checkInDate, checkOutDate])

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
        <button onClick={() => { setPaymentStatus('idle'); setShowBookingForm(true) }} style={{ background: 'linear-gradient(135deg,#667eea,#764ba2)', color: 'white', border: 'none', padding: '14px 32px', borderRadius: '30px', fontWeight: 600, cursor: 'pointer', fontSize: '1rem' }}>חזרה לטופס</button>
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
        <button onClick={() => { setPaymentStatus('idle'); setShowBookingForm(true) }} style={{ background: 'linear-gradient(135deg,#667eea,#764ba2)', color: 'white', border: 'none', padding: '14px 32px', borderRadius: '30px', fontWeight: 600, cursor: 'pointer', fontSize: '1rem' }}>נסה שוב</button>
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
            background: 'linear-gradient(135deg,#667eea,#764ba2)',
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
          style={{ background: 'transparent', border: '2px solid #667eea', color: '#667eea', padding: '10px 24px', borderRadius: '25px', fontWeight: 600, cursor: 'pointer', fontSize: '0.95rem' }}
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
        maxWidth: '600px',
        margin: '0 auto',
        direction: 'rtl'
      }}>
        <button 
          onClick={() => setShowBookingForm(false)}
          style={{
            background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%)',
            border: '2px solid #667eea',
            color: '#667eea',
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
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          padding: '25px',
          borderRadius: '16px',
          marginBottom: '25px',
          boxShadow: '0 10px 30px rgba(102, 126, 234, 0.3)'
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
              <label style={{ display: 'block', marginBottom: '10px', fontWeight: 600, color: '#333', fontSize: '0.95rem' }}>שם פרטי *</label>
              <input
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
              <label style={{ display: 'block', marginBottom: '10px', fontWeight: 600, color: '#333', fontSize: '0.95rem' }}>שם משפחה *</label>
              <input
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
            <label style={{ display: 'block', marginBottom: '10px', fontWeight: 600, color: '#333', fontSize: '0.95rem' }}>אימייל *</label>
            <input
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
            <label style={{ display: 'block', marginBottom: '10px', fontWeight: 600, color: '#333', fontSize: '0.95rem' }}>טלפון *</label>
            <input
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

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '20px' }}>
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '10px', fontWeight: 600, color: '#333', fontSize: '0.95rem' }}>מבוגרים *</label>
              <select
                value={numAdult}
                onChange={(e) => setNumAdult(Number(e.target.value))}
                style={{
                  width: '100%',
                  padding: '14px 16px',
                  border: '2px solid #e0e0e0',
                  borderRadius: '10px',
                  fontSize: '1rem',
                  background: '#fafafa',
                  transition: 'all 0.3s'
                }}
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map(num => (
                  <option key={num} value={num}>{num} מבוגרים</option>
                ))}
              </select>
            </div>
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '10px', fontWeight: 600, color: '#333', fontSize: '0.95rem' }}>ילדים</label>
              <select
                value={numChild}
                onChange={(e) => setNumChild(Number(e.target.value))}
                style={{
                  width: '100%',
                  padding: '14px 16px',
                  border: '2px solid #e0e0e0',
                  borderRadius: '10px',
                  fontSize: '1rem',
                  background: '#fafafa',
                  transition: 'all 0.3s'
                }}
              >
                {[0, 1, 2, 3, 4, 5, 6].map(num => (
                  <option key={num} value={num}>{num === 0 ? 'ללא ילדים' : `${num} ילדים`}</option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '10px', fontWeight: 600, color: '#333', fontSize: '0.95rem' }}>הערות (אופציונלי)</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              placeholder="בקשות מיוחדות, שעת הגעה משוערת, וכו'"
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
              border: '2px solid #667eea'
            }}>
              <div style={{ fontSize: '0.95rem', color: '#666', marginBottom: '8px' }}>
                סכום לתשלום
              </div>
              <div style={{ 
                fontSize: '2.2rem', 
                fontWeight: 700, 
                color: '#667eea',
                marginBottom: '8px'
              }}>
                ₪{calculatedPrice.toLocaleString()}
              </div>
              {priceBreakdown && (
                <div style={{ fontSize: '0.85rem', color: '#888' }}>
                  {nights} {nights === 1 ? 'לילה אחד' : 'לילות'} • {priceBreakdown.numAdult} מבוגרים
                  {priceBreakdown.numChild > 0 && ` • ${priceBreakdown.numChild} ילדים`}
                  {priceBreakdown.totalSurcharge > 0 && (
                    <div style={{ marginTop: '5px', color: '#667eea' }}>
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
                : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              border: 'none',
              padding: '16px',
              borderRadius: '12px',
              fontSize: '1.15rem',
              fontWeight: 700,
              cursor: (submitting || calculatedPrice === null || calculatingPrice) ? 'not-allowed' : 'pointer',
              transition: 'all 0.3s',
              boxShadow: '0 8px 20px rgba(102, 126, 234, 0.3)',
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

  return (
    <div className="booking-calendar">
      <div className="calendar-header">
        <button 
          onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
          title="חודש קדימה"
        >
          ← קדימה
        </button>
        <h3>{monthLabel}</h3>
        <button 
          onClick={() => canGoBackward() && setCurrentMonth(addMonths(currentMonth, -1))}
          title={canGoBackward() ? "חודש אחורה" : "לא ניתן לחזור לתאריכים שעברו"}
          disabled={!canGoBackward()}
        >
          אחורה →
        </button>
      </div>

      {loading ? (
        <div className="calendar-loading">טוען...</div>
      ) : (
        <>
          <div className="calendar-grid">
            <div className="weekday-header">א</div>
            <div className="weekday-header">ב</div>
            <div className="weekday-header">ג</div>
            <div className="weekday-header">ד</div>
            <div className="weekday-header">ה</div>
            <div className="weekday-header">ו</div>
            <div className="weekday-header">ש</div>

            {days.map((date, index) => {
              const key = toKey(date)
              const dayInfo = availabilityMap[key]
              const isCurrentMonth = date.getMonth() === currentMonth.getMonth()
              
              return (
                <div
                  key={index}
                  className={getDayClassName(date)}
                  onClick={() => handleDateClick(date)}
                >
                  <div className="day-number">{date.getDate()}</div>
                  {isCurrentMonth && dayInfo?.available && (
                    <div className="day-price">₪{dayInfo.price}</div>
                  )}
                </div>
              )
            })}
          </div>

          <div className="calendar-legend">
            <div className="legend-item">
              <span className="legend-color available"></span>
              <span>זמין</span>
            </div>
            <div className="legend-item">
              <span className="legend-color unavailable"></span>
              <span>תפוס</span>
            </div>
            <div className="legend-item">
              <span className="legend-color selected"></span>
              <span>נבחר</span>
            </div>
          </div>

          {checkInDate && checkOutDate && (
            <div className="selection-summary">
              <div className="summary-content">
                <div className="summary-dates">
                  <div>
                    <strong>כניסה:</strong> {checkInDate.toLocaleDateString('he-IL')}
                  </div>
                  <div>
                    <strong>יציאה:</strong> {checkOutDate.toLocaleDateString('he-IL')}
                  </div>
                  <div>
                    <strong>{nights} לילות</strong>
                  </div>
                </div>
                {priceError && <div className="selection-hint" role="alert">{priceError}</div>}
              </div>
              <button className="book-now-button" onClick={handleBookNow} disabled={!!priceError}>
                המשך להזמנה
              </button>
            </div>
          )}

          {checkInDate && !checkOutDate && priceError && (
            <div className="selection-hint" role="alert">
              {priceError}
            </div>
          )}

          {!checkInDate && (
            <div className="selection-hint">
              בחר תאריך כניסה ויציאה להזמנה
            </div>
          )}
        </>
      )}

      <style jsx>{`
        .booking-calendar {
          width: 100%;
          max-width: 900px;
          margin: 0 auto;
          direction: rtl;
        }

        .calendar-header {
          display: flex;
          flex-direction: row;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
          padding: 0 10px;
          direction: ltr;
        }

        .calendar-header h3 {
          margin: 0;
          font-size: 1.5rem;
          font-weight: 600;
          color: #333;
        }

        .calendar-header button {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border: none;
          color: white;
          padding: 10px 20px;
          border-radius: 20px;
          cursor: pointer;
          font-size: 0.95rem;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 5px;
          transition: all 0.2s;
          white-space: nowrap;
        }

        .calendar-header button:hover:not(:disabled) {
          transform: scale(1.1);
        }
        
        .calendar-header button:disabled {
          background: linear-gradient(135deg, #ccc 0%, #aaa 100%);
          cursor: not-allowed;
          opacity: 0.5;
        }

        .calendar-loading {
          text-align: center;
          padding: 40px;
          color: #666;
        }

        .calendar-grid {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 4px;
          margin-bottom: 20px;
        }

        .weekday-header {
          text-align: center;
          font-weight: 600;
          padding: 8px;
          color: #666;
          font-size: 0.9rem;
        }

        .calendar-day {
          aspect-ratio: 1;
          border: 1px solid #e0e0e0;
          border-radius: 4px;
          padding: 3px;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
          background: white;
          min-height: 50px;
          max-height: 65px;
        }

        .calendar-day.other-month {
          opacity: 0.3;
        }

        .calendar-day.past {
          background: #f5f5f5;
          cursor: not-allowed;
          color: #999;
        }

        .calendar-day.unavailable {
          background: #ffebee;
          border-color: #ef5350;
          cursor: not-allowed;
          color: #999;
        }

        .calendar-day.available:hover {
          border-color: #667eea;
          transform: scale(1.05);
        }

        .calendar-day.check-in,
        .calendar-day.check-out {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border-color: #667eea;
          color: white;
        }

        .calendar-day.in-range {
          background: #e3f2fd;
          border-color: #2196f3;
        }

        .calendar-day.today {
          box-shadow: 0 0 0 3px #ff9800;
        }

        .day-number {
          font-weight: 600;
          font-size: 0.85rem;
          margin-bottom: 1px;
        }

        .day-price {
          font-size: 0.7rem;
          color: #666;
        }

        .calendar-day.check-in .day-price,
        .calendar-day.check-out .day-price {
          color: white;
        }

        .calendar-legend {
          display: flex;
          justify-content: center;
          gap: 20px;
          margin-bottom: 20px;
          padding: 15px;
          background: #f9f9f9;
          border-radius: 8px;
        }

        .legend-item {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.9rem;
        }

        .legend-color {
          width: 20px;
          height: 20px;
          border-radius: 4px;
          border: 2px solid #ddd;
        }

        .legend-color.available {
          background: white;
          border-color: #e0e0e0;
        }

        .legend-color.unavailable {
          background: #ffebee;
          border-color: #ef5350;
        }

        .legend-color.selected {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border-color: #667eea;
        }

        .selection-hint {
          text-align: center;
          padding: 20px;
          color: #666;
          font-size: 1.1rem;
        }

        .selection-summary {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 20px;
          border-radius: 12px;
          margin-top: 20px;
          position: sticky;
          bottom: 0;
          z-index: 10;
          box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.15);
          animation: slideInUp 0.3s ease-out;
        }
        
        @keyframes slideInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes gentlePulse {
          0%, 100% {
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
          }
          50% {
            box-shadow: 0 4px 20px rgba(102, 126, 234, 0.4);
          }
        }

        .summary-content {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 15px;
        }

        .summary-dates {
          display: flex;
          gap: 20px;
        }

        .summary-total {
          text-align: left;
        }

        .total-label {
          font-size: 0.9rem;
          opacity: 0.9;
        }

        .total-amount {
          font-size: 1.8rem;
          font-weight: 700;
        }

        .book-now-button {
          width: 100%;
          background: white;
          color: #667eea;
          border: none;
          padding: 15px;
          border-radius: 8px;
          font-size: 1.1rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
          position: relative;
          overflow: hidden;
          animation: gentlePulse 2s ease-in-out infinite;
        }
        
        .book-now-button::before {
          content: '';
          position: absolute;
          top: 50%;
          left: 50%;
          width: 0;
          height: 0;
          border-radius: 50%;
          background: rgba(102, 126, 234, 0.1);
          transform: translate(-50%, -50%);
          transition: width 0.6s, height 0.6s;
        }
        
        .book-now-button:hover::before {
          width: 300px;
          height: 300px;
        }

        .book-now-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(102, 126, 234, 0.3);
          animation: none;
        }
        
        .book-now-button:active {
          transform: translateY(0);
          animation: none;
        }

        .booking-form-container {
          width: 100%;
          max-width: 600px;
          margin: 0 auto;
          direction: rtl;
        }

        .back-button {
          background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
          border: 2px solid #667eea;
          color: #667eea;
          font-size: 1rem;
          cursor: pointer;
          margin-bottom: 20px;
          padding: 10px 20px;
          border-radius: 25px;
          font-weight: 600;
          transition: all 0.3s;
        }

        .back-button:hover {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          transform: translateX(5px);
        }

        .booking-summary {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 25px;
          border-radius: 16px;
          margin-bottom: 25px;
          box-shadow: 0 10px 30px rgba(102, 126, 234, 0.3);
        }

        .booking-summary h3 {
          margin: 0 0 20px 0;
          font-size: 1.4rem;
          text-align: center;
        }

        .dates-summary {
          display: flex;
          flex-direction: row;
          justify-content: space-around;
          align-items: center;
          gap: 20px;
          background: rgba(255, 255, 255, 0.15);
          padding: 15px;
          border-radius: 10px;
          flex-wrap: wrap;
        }

        .dates-summary > div {
          display: flex;
          align-items: center;
          gap: 5px;
        }

        .total-price {
          grid-column: 1 / -1;
          font-size: 1.5rem;
          padding-top: 15px;
          margin-top: 15px;
          border-top: 2px solid rgba(255, 255, 255, 0.3);
          text-align: center;
          font-weight: 700;
        }

        .booking-form {
          background: white;
          padding: 30px;
          border-radius: 16px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
        }

        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 15px;
          margin-bottom: 20px;
        }

        .form-group {
          margin-bottom: 20px;
        }

        .form-group label {
          display: block;
          margin-bottom: 10px;
          font-weight: 600;
          color: #333;
          font-size: 0.95rem;
        }

        .form-group input,
        .form-group select,
        .form-group textarea {
          width: 100%;
          padding: 14px 16px;
          border: 2px solid #e0e0e0;
          border-radius: 10px;
          font-size: 1rem;
          transition: all 0.3s;
          background: #fafafa;
        }

        .form-group input:focus,
        .form-group select:focus,
        .form-group textarea:focus {
          outline: none;
          border-color: #667eea;
          background: white;
          box-shadow: 0 0 0 4px rgba(102, 126, 234, 0.1);
        }

        .form-group textarea {
          resize: vertical;
          font-family: inherit;
        }

        .submit-booking-button {
          width: 100%;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border: none;
          padding: 16px;
          border-radius: 12px;
          font-size: 1.15rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.3s;
          box-shadow: 0 8px 20px rgba(102, 126, 234, 0.3);
          margin-top: 10px;
        }

        .submit-booking-button:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 12px 30px rgba(102, 126, 234, 0.4);
        }

        .submit-booking-button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          transform: none;
        }

        .error-message {
          background: linear-gradient(135deg, #ffebee 0%, #ffcdd2 100%);
          color: #c62828;
          padding: 15px;
          border-radius: 10px;
          margin-bottom: 20px;
          text-align: center;
          font-weight: 600;
          border: 2px solid #ef5350;
        }

        .booking-success {
          text-align: center;
          padding: 60px 20px;
        }

        .success-icon {
          width: 80px;
          height: 80px;
          background: linear-gradient(135deg, #4caf50 0%, #45a049 100%);
          color: white;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 3rem;
          margin: 0 auto 20px;
        }

        .booking-success h3 {
          color: #4caf50;
          margin-bottom: 10px;
        }

        .booking-success p {
          color: #666;
          font-size: 1.1rem;
        }

        @media (max-width: 768px) {
          .calendar-grid {
            gap: 4px;
          }

          .calendar-day {
            padding: 4px;
          }

          .day-number {
            font-size: 0.9rem;
          }

          .day-price {
            font-size: 0.75rem;
          }

          .summary-content {
            flex-direction: column;
            align-items: stretch;
            gap: 15px;
          }

          .summary-dates {
            flex-direction: column;
            gap: 10px;
          }

          .form-row {
            grid-template-columns: 1fr;
          }
          
          .selection-summary {
            padding: 15px;
            margin-top: 15px;
            margin-left: -20px;
            margin-right: -20px;
            margin-bottom: -20px;
            border-radius: 12px 12px 0 0;
          }
          
          .book-now-button {
            font-size: 1.05rem;
            padding: 16px;
            font-weight: 700;
          }
        }
      `}</style>
    </div>
  )
}
