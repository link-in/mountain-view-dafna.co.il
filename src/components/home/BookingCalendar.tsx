'use client'

import React, { useState, useEffect, useRef } from 'react'
import { getDayAction } from '@/lib/booking/calendarSelection'
import { property } from '@/lib/property'
import { directDiscountText } from '@/lib/pricing/directDiscount'
import { dirOf, guestsText, intlLocale, nightsText, rememberBookingLocale, stayProblemText, type Locale } from '@/lib/i18n'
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

const TEXT = {
  he: {
    // Dates
    checkIn: 'כניסה',
    checkOut: 'יציאה',
    notChosen: 'טרם נבחר',
    adults: 'מבוגרים',
    children: 'ילדים',
    fewer: (label: string) => `פחות ${label}`,
    more: (label: string) => `יותר ${label}`,
    guestsHint: `תינוק עד גיל שנתיים מתארח ללא תשלום, ולא צריך לספור אותו כאן. עד ${property.maxGuests} אורחים ביחידה.`,
    loadFailed: 'לא הצלחנו לטעון את הזמינות.',
    retry: 'לנסות שוב',
    clear: 'ניקוי',
    chooseCheckIn: 'בחרו תאריך כניסה',
    chooseCheckOut: (minimum: string) => `בחרו תאריך יציאה${minimum && `, לפחות ${minimum}`}`,
    minStay: (nights: number) => `בתאריכים האלה אפשר להזמין לפחות ${nights} לילות`,
    previousMonth: 'לחודש הקודם',
    nextMonth: 'לחודש הבא',
    calculating: 'מחשבים מחיר...',
    priceLater: 'המחיר יוצג אחרי בחירת התאריכים',
    continue: 'המשך להזמנה',
    noPrice: 'לא ניתן לחשב מחיר כרגע. נסו שוב בעוד רגע.',
    // Form
    backToCalendar: '← חזרה ללוח שנה',
    details: 'פרטי ההזמנה',
    nights: 'לילות',
    guests: 'אורחים',
    calculatingTotal: 'מחשב מחיר...',
    total: 'סה"כ',
    chooseDates: 'בחר תאריכים',
    extraGuests: (adults: number, children: number) =>
      `(כולל תוספת עבור ${[adults > 0 && `${adults} מבוגרים נוספים`, children > 0 && `${children} ילדים`].filter(Boolean).join(' + ')})`,
    firstName: 'שם פרטי *',
    lastName: 'שם משפחה *',
    email: 'אימייל *',
    phone: 'טלפון *',
    phoneExample: '05xxxxxxxx',
    notes: 'הערות (אופציונלי)',
    notesExample: 'מגיעים עם תינוק? בקשות מיוחדות, שעת הגעה משוערת',
    amount: 'סכום לתשלום',
    summary: (nights: number, adults: number, children: number) =>
      `${nights} ${nights === 1 ? 'לילה אחד' : 'לילות'} • ${adults} מבוגרים${children > 0 ? ` • ${children} ילדים` : ''}`,
    surcharge: 'כולל תוספת אורחים:',
    before: 'לפני הנחה:',
    cancellation: 'מדיניות ביטולים',
    hours: `כניסה מ-${property.checkInFrom}, יציאה עד ${property.checkOutBy}. שעות וכללי הבית`,
    submitting: '⏳ מעביר לתשלום...',
    pay: '💳 לתשלום מאובטח —',
    paymentPageError: 'שגיאה ביצירת עמוד תשלום',
    genericError: 'שגיאה — אנא נסה שוב',
    // After payment
    confirmed: 'ההזמנה אושרה!',
    thanks: (name = '') => `תודה ${name}! קיבלנו את תשלומך בהצלחה.`,
    bookingNumber: 'מספר הזמנה',
    paid: 'סכום ששולם',
    whatsappSent: '📱 הודעת WhatsApp עם פרטי ההזמנה נשלחה לטלפון שלך.',
    cancelled: 'ביטלת את התשלום',
    cancelledNote: 'לא בוצע חיוב. התאריכים שבחרת עדיין פנויים.',
    backToForm: 'חזרה לטופס',
    paymentError: 'שגיאה בתשלום',
    paymentErrorNote: 'אירעה שגיאה בעיבוד התשלום.',
    notCharged: 'לא בוצע חיוב.',
    tryAgain: 'נסה שוב',
    paymentWindow: 'עמוד התשלום נפתח בחלון חדש',
    paymentWindowNote: ['השלם את התשלום בחלון שנפתח.', 'לאחר התשלום תועבר אוטומטית חזרה לאתר.'],
    openPayment: '💳 פתח את עמוד התשלום',
  },
  en: {
    checkIn: 'Check-in',
    checkOut: 'Check-out',
    notChosen: 'Not chosen yet',
    adults: 'Adults',
    children: 'Children',
    fewer: (label: string) => `Fewer ${label.toLowerCase()}`,
    more: (label: string) => `More ${label.toLowerCase()}`,
    guestsHint: `A baby up to age 2 stays free and does not need to be counted here. Up to ${property.maxGuests} guests. Prices are in Israeli shekels (₪).`,
    loadFailed: 'We couldn’t load the availability.',
    retry: 'Try again',
    clear: 'Clear',
    chooseCheckIn: 'Choose a check-in date',
    chooseCheckOut: (minimum: string) => `Choose a check-out date${minimum && `, at least ${minimum}`}`,
    minStay: (nights: number) => `The minimum stay on these dates is ${nights} nights`,
    previousMonth: 'Previous month',
    nextMonth: 'Next month',
    calculating: 'Calculating the price...',
    priceLater: 'Choose dates to see the price',
    continue: 'Continue to booking',
    noPrice: 'We can’t show a price right now. Please try again in a moment.',
    backToCalendar: '← Back to the calendar',
    details: 'Your booking',
    nights: 'Nights',
    guests: 'Guests',
    calculatingTotal: 'Calculating the price...',
    total: 'Total',
    chooseDates: 'Choose dates',
    extraGuests: (adults: number, children: number) =>
      `(includes ${[adults > 0 && `${adults} extra ${adults === 1 ? 'adult' : 'adults'}`, children > 0 && `${children} extra ${children === 1 ? 'child' : 'children'}`].filter(Boolean).join(' and ')})`,
    firstName: 'First name *',
    lastName: 'Last name *',
    email: 'Email *',
    phone: 'Phone, with country code *',
    phoneExample: '+44 7700 900123',
    notes: 'Notes (optional)',
    notesExample: 'Coming with a baby? Special requests, estimated arrival time',
    amount: 'Amount to pay',
    summary: (nights: number, adults: number, children: number) => `${nightsText('en', nights)} • ${guestsText('en', adults, children)}`,
    surcharge: 'Includes extra guests:',
    before: 'Before the discount:',
    cancellation: 'Cancellation policy',
    hours: `Check-in from ${property.checkInFrom}, check-out by ${property.checkOutBy}. Hours and house rules`,
    submitting: '⏳ Taking you to payment...',
    pay: '💳 Secure payment:',
    paymentPageError: 'We couldn’t open the payment page. Please try again, or write to us on WhatsApp.',
    genericError: 'Something went wrong. Please try again.',
    confirmed: 'Your booking is confirmed!',
    thanks: (name = '') => `Thank you ${name}! We received your payment.`,
    bookingNumber: 'Booking number',
    paid: 'Amount paid',
    whatsappSent: '📱 We sent the booking details to your phone on WhatsApp.',
    cancelled: 'You cancelled the payment',
    cancelledNote: 'You were not charged. Your dates are still available.',
    backToForm: 'Back to the form',
    paymentError: 'Payment problem',
    paymentErrorNote: 'Something went wrong while processing the payment.',
    notCharged: 'You were not charged.',
    tryAgain: 'Try again',
    paymentWindow: 'The payment page opened in a new window',
    paymentWindowNote: ['Complete the payment in that window.', 'After paying you will return to the site automatically.'],
    openPayment: '💳 Open the payment page',
  },
}

const SHORT_DATE = { weekday: 'short', day: 'numeric', month: 'long' } as const

export default function BookingCalendar({ locale }: { locale: Locale }) {
  const text = TEXT[locale]
  const dir = dirOf(locale)
  const shortDate = new Intl.DateTimeFormat(intlLocale(locale), SHORT_DATE)
  const numericDate = (date: Date | null) =>
    date?.toLocaleDateString(intlLocale(locale), locale === 'he' ? undefined : { day: 'numeric', month: 'short', year: 'numeric' })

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
        setPriceError(text.minStay(action.requiredNights))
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
          throw new Error(stayProblemText(locale, data, text.noPrice))
        }

        setCalculatedPrice(data.price)
        setPriceBreakdown(data.breakdown)
      } catch (error) {
        if (outdated) return
        console.error('Error calculating price:', error)
        // No fallback price: the server is the only source of the amount that will be charged.
        setCalculatedPrice(null)
        setPriceBreakdown(null)
        setPriceError(error instanceof Error && !(error instanceof TypeError) ? error.message : text.noPrice)
      } finally {
        if (!outdated) setCalculatingPrice(false)
      }
    }

    const timer = setTimeout(calculatePrice, 400)
    return () => {
      outdated = true
      clearTimeout(timer)
    }
  }, [checkInDate, checkOutDate, numAdult, numChild, locale, text.noPrice])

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
          setPriceBreakdown((previous: any) => previous && { ...previous, fullPrice: error.fullPrice, discount: error.discount })
        }
        throw new Error(stayProblemText(locale, error, text.paymentPageError))
      }
      
      const { paymentUrl: url } = await response.json()

      rememberBookingLocale(locale)
      // redirect ישיר לקארדקום — הכי אמין לכל מכשיר (כולל מובייל)
      window.location.href = url
    } catch (error) {
      setBookingError(error instanceof Error ? error.message : text.genericError)
      setSubmitting(false)
    }
    // Note: setSubmitting(false) is intentionally NOT called on success —
    // the page navigates away to Cardcom, keeping the button disabled.
  }

  const nights = checkInDate && checkOutDate ? Math.round((checkOutDate.getTime() - checkInDate.getTime()) / 86_400_000) : 0
  const isTestMode2 = typeof window !== 'undefined' && Boolean(new URLSearchParams(window.location.search).get('test'))
  const hasDiscount = Boolean(directDiscountText) && priceBreakdown?.discount > 0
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
      <div style={{ width: '100%', maxWidth: '600px', margin: '0 auto', direction: dir, textAlign: 'center', padding: '40px 20px' }}>
        <div style={{ width: '80px', height: '80px', background: 'linear-gradient(135deg,#4caf50,#45a049)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', fontSize: '2.5rem', color: 'white', boxShadow: '0 8px 24px rgba(76,175,80,0.3)' }}>✓</div>
        <h2 style={{ color: '#2e7d32', marginBottom: '8px' }}>{text.confirmed}</h2>
        <p style={{ color: '#666', marginBottom: '24px' }}>{text.thanks(r?.guestName)}</p>
        {r && (
          <div style={{ background: '#f1f8e9', border: '2px solid #a5d6a7', borderRadius: '14px', padding: '20px', marginBottom: '24px', textAlign: 'start' }}>
            {r.bookingId && <div style={{ padding: '8px 0', borderBottom: '1px solid rgba(0,0,0,0.07)', display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#555' }}>{text.bookingNumber}</span><strong>{r.bookingId}</strong></div>}
            {r.checkIn && <div style={{ padding: '8px 0', borderBottom: '1px solid rgba(0,0,0,0.07)', display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#555' }}>{text.checkIn}</span><span>{r.checkIn}</span></div>}
            {r.checkOut && <div style={{ padding: '8px 0', borderBottom: '1px solid rgba(0,0,0,0.07)', display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#555' }}>{text.checkOut}</span><span>{r.checkOut}</span></div>}
            {r.amountPaid && <div style={{ padding: '8px 0', display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#555' }}>{text.paid}</span><strong style={{ color: '#2e7d32' }}>₪{Number(r.amountPaid).toLocaleString()}</strong></div>}
          </div>
        )}
        <p style={{ background: '#fff8e1', border: '1px solid #ffe082', borderRadius: '10px', padding: '12px', fontSize: '0.9rem', color: '#6d4c00' }}>{text.whatsappSent}</p>
      </div>
    )
  }

  if (paymentStatus === 'cancelled') {
    return (
      <div style={{ width: '100%', maxWidth: '600px', margin: '0 auto', direction: dir, textAlign: 'center', padding: '40px 20px' }}>
        <div style={{ width: '80px', height: '80px', background: 'linear-gradient(135deg,#ff9800,#f57c00)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', fontSize: '2.5rem', color: 'white' }}>↩</div>
        <h2 style={{ color: '#e65100', marginBottom: '8px' }}>{text.cancelled}</h2>
        <p style={{ color: '#666', marginBottom: '24px' }}>{text.cancelledNote}</p>
        <button onClick={() => { setPaymentStatus('idle'); setShowBookingForm(true) }} style={{ background: 'linear-gradient(135deg,#0f766e,#115e59)', color: 'white', border: 'none', padding: '14px 32px', borderRadius: '30px', fontWeight: 600, cursor: 'pointer', fontSize: '1rem' }}>{text.backToForm}</button>
      </div>
    )
  }

  if (paymentStatus === 'error') {
    return (
      <div style={{ width: '100%', maxWidth: '600px', margin: '0 auto', direction: dir, textAlign: 'center', padding: '40px 20px' }}>
        <div style={{ width: '80px', height: '80px', background: 'linear-gradient(135deg,#ef5350,#c62828)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', fontSize: '2.5rem', color: 'white' }}>✗</div>
        <h2 style={{ color: '#c62828', marginBottom: '8px' }}>{text.paymentError}</h2>
        <p style={{ color: '#666', marginBottom: '8px' }}>{(paymentResult as { error?: string } | null)?.error ?? text.paymentErrorNote}</p>
        <p style={{ color: '#888', fontSize: '0.9rem', marginBottom: '24px' }}>{text.notCharged}</p>
        <button onClick={() => { setPaymentStatus('idle'); setShowBookingForm(true) }} style={{ background: 'linear-gradient(135deg,#0f766e,#115e59)', color: 'white', border: 'none', padding: '14px 32px', borderRadius: '30px', fontWeight: 600, cursor: 'pointer', fontSize: '1rem' }}>{text.tryAgain}</button>
      </div>
    )
  }

  // שלב 3 — ממתין לחזרה מדף התשלום (נפתח בחלון חדש)
  if (paymentUrl) {
    return (
      <div style={{ width: '100%', maxWidth: '600px', margin: '0 auto', direction: dir, textAlign: 'center', padding: '40px 20px' }}>
        <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🔒</div>
        <h3 style={{ color: '#333', marginBottom: '12px' }}>{text.paymentWindow}</h3>
        <p style={{ color: '#666', marginBottom: '28px', lineHeight: 1.6 }}>
          {text.paymentWindowNote[0]}<br />
          {text.paymentWindowNote[1]}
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
          {text.openPayment}
        </button>
        <button
          onClick={() => { setPaymentUrl(null); setShowBookingForm(true) }}
          style={{ background: 'transparent', border: '2px solid #0f766e', color: '#0f766e', padding: '10px 24px', borderRadius: '25px', fontWeight: 600, cursor: 'pointer', fontSize: '0.95rem' }}
        >
          ← {text.backToForm}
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
        direction: dir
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
          {text.backToCalendar}
        </button>
        
        <div style={{
          background: 'linear-gradient(135deg, #0f766e 0%, #115e59 100%)',
          color: 'white',
          padding: '25px',
          borderRadius: '16px',
          marginBottom: '25px',
          boxShadow: '0 10px 30px rgba(15, 118, 110, 0.3)'
        }}>
          <h3 style={{ margin: '0 0 20px 0', fontSize: '1.4rem', textAlign: 'center' }}>{text.details}</h3>
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '15px',
            background: 'rgba(255, 255, 255, 0.15)',
            padding: '15px',
            borderRadius: '10px'
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
              <strong>{text.checkIn}:</strong> {numericDate(checkInDate)}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
              <strong>{text.checkOut}:</strong> {numericDate(checkOutDate)}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
              <strong>{text.nights}:</strong> {nights}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
              <strong>{text.guests}:</strong> {guestsText(locale, numAdult, numChild)}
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
                <><strong>{text.calculatingTotal}</strong></>
              ) : calculatedPrice !== null ? (
                <>
                  <strong>{text.total}:</strong> ₪{calculatedPrice.toLocaleString()}
                  {hasDiscount && (
                    <div style={{ fontSize: '0.95rem', fontWeight: 500, marginTop: '5px' }}>
                      <s>₪{priceBreakdown.fullPrice.toLocaleString()}</s> · {directDiscountText?.line[locale]}
                    </div>
                  )}
                  {priceBreakdown && priceBreakdown.totalSurcharge > 0 && (
                    <div style={{ fontSize: '0.85rem', fontWeight: 400, marginTop: '5px', opacity: 0.9 }}>
                      {text.extraGuests(priceBreakdown.extraAdults, priceBreakdown.extraChildren)}
                    </div>
                  )}
                </>
              ) : priceError ? (
                <span style={{ fontSize: '1rem', fontWeight: 600 }}>{priceError}</span>
              ) : (
                <><strong>{text.chooseDates}</strong></>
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
              <label htmlFor="booking-firstName" style={{ display: 'block', marginBottom: '10px', fontWeight: 600, color: '#333', fontSize: '0.95rem' }}>{text.firstName}</label>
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
              <label htmlFor="booking-lastName" style={{ display: 'block', marginBottom: '10px', fontWeight: 600, color: '#333', fontSize: '0.95rem' }}>{text.lastName}</label>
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
            <label htmlFor="booking-email" style={{ display: 'block', marginBottom: '10px', fontWeight: 600, color: '#333', fontSize: '0.95rem' }}>{text.email}</label>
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
            <label htmlFor="booking-phone" style={{ display: 'block', marginBottom: '10px', fontWeight: 600, color: '#333', fontSize: '0.95rem' }}>{text.phone}</label>
            <input
              id="booking-phone"
              name="phone"
              autoComplete="tel"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
              placeholder={text.phoneExample}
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
            <label htmlFor="booking-notes" style={{ display: 'block', marginBottom: '10px', fontWeight: 600, color: '#333', fontSize: '0.95rem' }}>{text.notes}</label>
            <textarea
              id="booking-notes"
              name="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              placeholder={text.notesExample}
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
                {text.amount}
              </div>
              <div style={{ 
                fontSize: '2.2rem', 
                fontWeight: 700, 
                color: '#0f766e',
                marginBottom: '8px'
              }}>
                ₪{calculatedPrice.toLocaleString()}
              </div>
              {hasDiscount && (
                <div style={{ fontSize: '0.95rem', color: '#444', marginBottom: '8px' }}>
                  <div>{text.before} ₪{priceBreakdown.fullPrice.toLocaleString()}</div>
                  <div style={{ color: '#0f766e', fontWeight: 700 }}>
                    {directDiscountText?.line[locale]}: <span dir="ltr" style={{ whiteSpace: 'nowrap' }}>−₪{priceBreakdown.discount.toLocaleString()}</span>
                  </div>
                </div>
              )}
              {priceBreakdown && (
                <div style={{ fontSize: '0.85rem', color: '#888' }}>
                  {text.summary(nights, priceBreakdown.numAdult, priceBreakdown.numChild)}
                  {priceBreakdown.totalSurcharge > 0 && (
                    <div style={{ marginTop: '5px', color: '#0f766e' }}>
                      {text.surcharge} ₪{priceBreakdown.totalSurcharge.toLocaleString()}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          <div style={{ marginBottom: '12px', color: '#444', fontSize: '0.95rem' }}>
            <strong>{text.cancellation}</strong>
            <ul style={{ margin: '6px 0 0', paddingInlineStart: '20px' }}>
              {property.cancellationPolicy.map((term) => (
                <li key={term.en}>{term[locale]}</li>
              ))}
            </ul>
          </div>

          <details style={{ marginBottom: '16px', color: '#444', fontSize: '0.95rem' }}>
            <summary style={{ cursor: 'pointer' }}>
              {text.hours}
            </summary>
            <ul style={{ margin: '10px 0 0', paddingInlineStart: '20px' }}>
              {property.houseRules.map((rule) => (
                <li key={rule.en}>{rule[locale]}</li>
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
            {submitting ? text.submitting : `${text.pay} ₪${displayPrice.toLocaleString()}`}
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
    ? text.chooseCheckIn
    : !checkOutDate
      ? text.chooseCheckOut(minStay > 1 ? nightsText(locale, minStay) : '')
      : nightsText(locale, nights)

  return (
    <div className={styles.calendar}>
      {directDiscountText && (
        <p className={styles.discountBanner}>
          <strong>{directDiscountText.short[locale]}</strong>
          <span>{directDiscountText.calendar[locale]}</span>
        </p>
      )}

      <div className={styles.dates}>
        {([[text.checkIn, checkInDate, !checkInDate], [text.checkOut, checkOutDate, !!checkInDate && !checkOutDate]] as const).map(([label, date, active]) => (
          <div key={label} className={`${styles.date} ${active ? styles.dateActive : ''}`}>
            <span className={styles.dateLabel}>{label}</span>
            <span className={`${styles.dateValue} ${date ? '' : styles.dateEmpty}`}>{date ? shortDate.format(date) : text.notChosen}</span>
          </div>
        ))}
      </div>

      <div className={styles.guests}>
        {([
          [text.adults, numAdult, setNumAdult, 1],
          [text.children, numChild, setNumChild, 0],
        ] as const).map(([label, count, setCount, min]) => (
          <div key={label} className={styles.guest} role="group" aria-label={label}>
            <span className={styles.guestLabel}>{label}</span>
            <span className={styles.stepper}>
              <button type="button" aria-label={text.fewer(label)} disabled={count <= min} onClick={() => setCount(count - 1)}>−</button>
              <output aria-live="polite">{count}</output>
              <button type="button" aria-label={text.more(label)} disabled={numAdult + numChild >= property.maxGuests} onClick={() => setCount(count + 1)}>+</button>
            </span>
          </div>
        ))}
        <p className={styles.guestsHint}>{text.guestsHint}</p>
      </div>

      <div className={styles.status}>
        {loadFailed ? (
          <>
            <span role="alert" className={styles.error}>{text.loadFailed}</span>
            <button type="button" className={styles.textButton} onClick={() => setLoadFailed(false)}>{text.retry}</button>
          </>
        ) : (
          <>
            {priceError ? <span role="alert" className={styles.error}>{priceError}</span> : <span role="status">{hint}</span>}
            {checkInDate && <button type="button" className={styles.textButton} onClick={clearDates}>{text.clear}</button>}
          </>
        )}
      </div>

      <div className={styles.months}>
        {[currentMonth, addMonths(currentMonth, 1)].map((month) => (
          <CalendarMonth
            key={monthKey(month)}
            locale={locale}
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
          aria-label={text.previousMonth}
          disabled={!canGoBackward()}
          onClick={() => setCurrentMonth(addMonths(currentMonth, -1))}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>
        </button>
        <button
          type="button"
          className={`${styles.nav} ${styles.next}`}
          aria-label={text.nextMonth}
          onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg>
        </button>
      </div>

      <div className={styles.footer}>
        <div aria-live="polite">
          {calculatingPrice ? (
            <div className={styles.totalNote}>{text.calculating}</div>
          ) : checkOutDate && calculatedPrice !== null ? (
            <>
              <div className={styles.total}>
                {hasDiscount && <s className={styles.fullPrice}>₪{priceBreakdown.fullPrice.toLocaleString()}</s>}₪{calculatedPrice.toLocaleString()}
              </div>
              {hasDiscount && <div className={styles.discount}>{directDiscountText?.line[locale]}</div>}
              <div className={styles.totalNote}>{nightsText(locale, nights)}, {guestsText(locale, numAdult, numChild)}</div>
            </>
          ) : (
            <div className={styles.totalNote}>{text.priceLater}</div>
          )}
        </div>
        <button
          type="button"
          className={styles.continue}
          onClick={handleBookNow}
          disabled={!checkOutDate || calculatingPrice || calculatedPrice === null}
        >
          {text.continue}
        </button>
      </div>
    </div>
  )
}
