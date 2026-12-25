'use client'

import { useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { useBookingLocale } from '@/hook/useBookingLocale'
import { dirOf } from '@/lib/i18n'

const TEXT = {
  he: {
    failed: 'התשלום נכשל',
    failedCode: (code: string) => `התשלום נכשל (קוד: ${code})`,
    notProcessed: 'לא הצלחנו לעבד את התשלום שלך.',
    notCharged: 'לא בוצע חיוב בכרטיס האשראי שלך.',
    code: 'קוד שגיאה:',
    next: 'ניתן לסגור חלון זה ולנסות שוב.',
  },
  en: {
    failed: 'The payment failed',
    failedCode: (code: string) => `The payment failed (code: ${code})`,
    notProcessed: 'We couldn’t process your payment.',
    notCharged: 'Your card was not charged.',
    code: 'Error code:',
    next: 'You can close this window and try again.',
  },
}

function PaymentErrorContent() {
  const locale = useBookingLocale()
  const text = TEXT[locale]
  const searchParams = useSearchParams()
  const errorCode = searchParams.get('errorCode') ?? ''

  useEffect(() => {
    if (window.self !== window.top) {
      window.parent.postMessage({
        type: 'payment-error',
        error: errorCode ? text.failedCode(errorCode) : text.failed,
      }, '*')
    }
  }, [errorCode, text])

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
        maxWidth: '480px',
        width: '100%',
        boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
      }}>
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
          color: 'white',
        }}>
          ✗
        </div>

        <h1 style={{ fontSize: '1.8rem', fontWeight: 700, color: '#c62828', marginBottom: '12px' }}>
          {text.failed}
        </h1>

        <p style={{ color: '#666', fontSize: '1.05rem', marginBottom: '16px', lineHeight: 1.6 }}>
          {text.notProcessed}
          <br />
          {text.notCharged}
        </p>

        {errorCode && errorCode !== '000' && (
          <p style={{
            background: '#ffebee',
            border: '1px solid #ef9a9a',
            borderRadius: '8px',
            padding: '10px',
            fontSize: '0.88rem',
            color: '#b71c1c',
            marginBottom: '24px',
          }}>
            {text.code} {errorCode}
          </p>
        )}

        <p style={{ color: '#888', fontSize: '0.9rem' }}>
          {text.next}
        </p>
      </div>
    </div>
  )
}

export default function PaymentErrorPage() {
  return (
    <Suspense fallback={null}>
      <PaymentErrorContent />
    </Suspense>
  )
}
