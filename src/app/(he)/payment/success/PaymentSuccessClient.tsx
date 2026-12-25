'use client'

import { useEffect, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { useBookingLocale } from '@/hook/useBookingLocale'
import { dirOf, homePath, intlLocale, type Locale } from '@/lib/i18n'

interface BookingResult {
  /** Paid, but the booking has no Beds24 number yet. */
  bookingPending?: boolean
  bookingId: string
  guestName: string
  checkIn: string
  checkOut: string
  amountPaid: number
  message: string
}

const TEXT = {
  he: {
    missing: (params: string) => `פרמטרי תשלום חסרים. פרמטרים שהתקבלו: ${params}`,
    missingShort: 'פרמטרי תשלום חסרים',
    notVerified: 'אימות התשלום נכשל. אנא צור קשר עם התמיכה.',
    notVerifiedShort: 'אימות התשלום נכשל',
    network: 'שגיאת תקשורת. אנא צור קשר עם התמיכה.',
    networkShort: 'שגיאת תקשורת',
    verifying: 'מאמת תשלום...',
    wait: 'אנא המתן, מעבד את ההזמנה שלך',
    paymentReceived: 'התשלום התקבל!',
    confirmed: 'ההזמנה אושרה!',
    thanks: (name: string) => `תודה ${name}! קיבלנו את תשלומך בהצלחה.`,
    bookingNumber: 'מספר הזמנה',
    inProgress: 'בטיפול',
    checkIn: 'תאריך כניסה',
    checkOut: 'תאריך יציאה',
    paid: 'סכום ששולם',
    pendingNote: '📱 ההזמנה בתהליך רישום. אישור עם מספר ההזמנה יישלח אליך, ואין צורך לשלם שוב.',
    sentNote: '📱 הודעת WhatsApp עם פרטי ההזמנה נשלחה לטלפון שלך.',
    back: 'חזרה לאתר',
    errorTitle: 'שגיאה בתשלום',
    notCharged: 'לא בוצע חיוב בכרטיס האשראי שלך. ניתן לנסות שוב.',
    contact: 'צור קשר',
  },
  en: {
    missing: () => 'Some payment details are missing. Please contact us so we can check your booking.',
    missingShort: 'Payment details are missing',
    notVerified: 'We couldn’t verify the payment. Please contact us.',
    notVerifiedShort: 'We couldn’t verify the payment',
    network: 'Connection problem. Please contact us.',
    networkShort: 'Connection problem',
    verifying: 'Verifying your payment...',
    wait: 'Please wait while we process your booking',
    paymentReceived: 'Payment received!',
    confirmed: 'Your booking is confirmed!',
    thanks: (name: string) => `Thank you ${name}! We received your payment.`,
    bookingNumber: 'Booking number',
    inProgress: 'In progress',
    checkIn: 'Check-in',
    checkOut: 'Check-out',
    paid: 'Amount paid',
    pendingNote: '📱 Your booking is being registered. We will send you a confirmation with the booking number, and there is no need to pay again.',
    sentNote: '📱 We sent the booking details to your phone on WhatsApp.',
    back: 'Back to the site',
    errorTitle: 'Payment problem',
    notCharged: 'Your card was not charged. You can try again.',
    contact: 'Contact us',
  },
}

type VerifyStatus = 'loading' | 'success' | 'error'

export default function PaymentSuccessClient() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const locale = useBookingLocale()
  const [status, setStatus] = useState<VerifyStatus>('loading')
  const [result, setResult] = useState<BookingResult | null>(null)
  const [errorMessage, setErrorMessage] = useState('')

  const isInIframe = typeof window !== 'undefined' && window.self !== window.top

  useEffect(() => {
    const text = TEXT[locale]
    // לוג כל הפרמטרים שמגיעים מקארדקום
    const allParams = Object.fromEntries(searchParams.entries())
    console.log('💳 [PaymentSuccess] URL params received from Cardcom:', allParams)
    console.log('💳 [PaymentSuccess] Full URL:', typeof window !== 'undefined' ? window.location.href : 'SSR')
    console.log('💳 [PaymentSuccess] isInIframe:', isInIframe)

    // קארדקום V11 שולח lowprofilecode (לא LowProfileId!)
    let lowProfileId =
      searchParams.get('lowprofilecode') ??
      searchParams.get('LowProfileId') ??
      searchParams.get('lowprofileid') ??
      searchParams.get('lowProfileId') ??
      null

    console.log('💳 [PaymentSuccess] LowProfileId found:', lowProfileId)

    if (!lowProfileId) {
      console.error('❌ [PaymentSuccess] Missing LowProfileId. All params:', allParams)
      setStatus('error')
      setErrorMessage(text.missing(JSON.stringify(allParams)))
      if (isInIframe) window.parent.postMessage({ type: 'payment-error', error: text.missingShort }, '*')
      return
    }

    let attempts = 0
    const maxAttempts = 8

    const verifyPayment = async (): Promise<void> => {
      attempts += 1
      try {
        const params = new URLSearchParams(searchParams.toString())
        // וודא ש-LowProfileId קיים בפרמטרים גם אם הגיע בפורמט שונה
        if (!params.get('LowProfileId') && lowProfileId) {
          params.set('LowProfileId', lowProfileId)
        }
        const response = await fetch(`/api/public/payment/verify?${params.toString()}`)
        const data = await response.json()

        if (response.status === 202 && attempts < maxAttempts) {
          setTimeout(() => void verifyPayment(), 1500)
          return
        }

        if (!response.ok || !data.success) {
          setStatus('error')
          setErrorMessage(data.error ?? text.notVerified)
          if (isInIframe) window.parent.postMessage({ type: 'payment-error', error: data.error ?? text.notVerifiedShort }, '*')
          return
        }

        setResult(data as BookingResult)
        setStatus('success')
        if (isInIframe) window.parent.postMessage({ type: 'payment-success', result: data }, '*')
      } catch {
        if (attempts < maxAttempts) {
          setTimeout(() => void verifyPayment(), 1500)
          return
        }
        setStatus('error')
        setErrorMessage(text.network)
        if (isInIframe) window.parent.postMessage({ type: 'payment-error', error: text.networkShort }, '*')
      }
    }

    void verifyPayment()
  }, [searchParams, isInIframe, locale])

  if (status === 'loading') {
    return <LoadingView locale={locale} />
  }

  if (status === 'error') {
    return <ErrorView locale={locale} message={errorMessage} />
  }

  return <SuccessView locale={locale} result={result!} />
}

function LoadingView({ locale }: { locale: Locale }) {
  return (
    <PageWrapper locale={locale}>
      <div style={{
        width: '70px',
        height: '70px',
        border: '5px solid #e0e0e0',
        borderTop: '5px solid #667eea',
        borderRadius: '50%',
        animation: 'spin 1s linear infinite',
        margin: '0 auto 24px',
      }} />
      <h2 style={{ color: '#333', marginBottom: '8px' }}>{TEXT[locale].verifying}</h2>
      <p style={{ color: '#666' }}>{TEXT[locale].wait}</p>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </PageWrapper>
  )
}

function SuccessView({ locale, result }: { locale: Locale; result: BookingResult }) {
  const text = TEXT[locale]
  return (
    <PageWrapper locale={locale}>
      <div style={{
        width: '80px',
        height: '80px',
        background: 'linear-gradient(135deg, #4caf50, #45a049)',
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        margin: '0 auto 24px',
        fontSize: '2.5rem',
        boxShadow: '0 8px 24px rgba(76,175,80,0.3)',
      }}>
        ✓
      </div>

      <h1 style={{
        fontSize: '1.8rem',
        fontWeight: 700,
        color: '#2e7d32',
        marginBottom: '8px',
      }}>
        {result.bookingPending ? text.paymentReceived : text.confirmed}
      </h1>

      <p style={{ color: '#666', fontSize: '1.05rem', marginBottom: '28px' }}>
        {text.thanks(result.guestName)}
      </p>

      <div style={{
        background: 'linear-gradient(135deg, #f1f8e9, #e8f5e9)',
        border: '2px solid #a5d6a7',
        borderRadius: '14px',
        padding: '24px',
        marginBottom: '28px',
        textAlign: 'start',
      }}>
        <DetailRow label={text.bookingNumber} value={result.bookingPending ? text.inProgress : result.bookingId} highlight />
        <DetailRow label={text.checkIn} value={formatDate(result.checkIn, locale)} />
        <DetailRow label={text.checkOut} value={formatDate(result.checkOut, locale)} />
        <DetailRow label={text.paid} value={`₪${Number(result.amountPaid).toLocaleString()}`} highlight />
      </div>

      <p style={{
        background: '#fff8e1',
        border: '1px solid #ffe082',
        borderRadius: '10px',
        padding: '14px',
        fontSize: '0.92rem',
        color: '#6d4c00',
        marginBottom: '28px',
      }}>
        {result.bookingPending
          ? text.pendingNote
          : text.sentNote}
      </p>

      <Link
        href={homePath(locale)}
        style={{
          display: 'inline-block',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          padding: '14px 36px',
          borderRadius: '30px',
          textDecoration: 'none',
          fontWeight: 600,
          fontSize: '1rem',
          boxShadow: '0 8px 20px rgba(102,126,234,0.3)',
          transition: 'transform 0.2s',
        }}
      >
        {text.back}
      </Link>
    </PageWrapper>
  )
}

function ErrorView({ locale, message }: { locale: Locale; message: string }) {
  const text = TEXT[locale]
  return (
    <PageWrapper locale={locale}>
      <div style={{
        width: '80px',
        height: '80px',
        background: 'linear-gradient(135deg, #ef5350, #c62828)',
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        margin: '0 auto 24px',
        fontSize: '2.5rem',
        boxShadow: '0 8px 24px rgba(239,83,80,0.3)',
      }}>
        ✗
      </div>

      <h1 style={{ fontSize: '1.8rem', fontWeight: 700, color: '#c62828', marginBottom: '8px' }}>
        {text.errorTitle}
      </h1>

      <p style={{ color: '#666', marginBottom: '24px', lineHeight: 1.6 }}>{message}</p>

      <p style={{ color: '#888', fontSize: '0.9rem', marginBottom: '28px' }}>
        {text.notCharged}
      </p>

      <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
        <Link
          href={homePath(locale)}
          style={{
            display: 'inline-block',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            padding: '14px 28px',
            borderRadius: '30px',
            textDecoration: 'none',
            fontWeight: 600,
          }}
        >
          {text.back}
        </Link>
        <a
          href={`tel:${process.env.NEXT_PUBLIC_OWNER_PHONE ?? ''}`}
          style={{
            display: 'inline-block',
            border: '2px solid #667eea',
            color: '#667eea',
            padding: '14px 28px',
            borderRadius: '30px',
            textDecoration: 'none',
            fontWeight: 600,
          }}
        >
          {text.contact}
        </a>
      </div>
    </PageWrapper>
  )
}

function DetailRow({
  label,
  value,
  highlight = false,
}: {
  label: string
  value: string
  highlight?: boolean
}) {
  return (
    <div style={{
      display: 'flex',
      justifyContent: 'space-between',
      padding: '10px 0',
      borderBottom: '1px solid rgba(0,0,0,0.07)',
      fontSize: highlight ? '1.05rem' : '0.97rem',
      fontWeight: highlight ? 700 : 400,
    }}>
      <span style={{ color: '#555' }}>{label}</span>
      <span style={{ color: highlight ? '#2e7d32' : '#222' }}>{value}</span>
    </div>
  )
}

function formatDate(dateStr: string, locale: Locale) {
  try {
    return new Date(dateStr).toLocaleDateString(intlLocale(locale), {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  } catch {
    return dateStr
  }
}

function PageWrapper({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return (
    <div lang={locale} style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      direction: dirOf(locale),
      padding: '24px',
    }}>
      <div style={{
        background: 'white',
        borderRadius: '20px',
        padding: '48px 36px',
        textAlign: 'center',
        maxWidth: '520px',
        width: '100%',
        boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
      }}>
        {children}
      </div>
    </div>
  )
}
