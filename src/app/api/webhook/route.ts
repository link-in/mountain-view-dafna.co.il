import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/client'
import { sendWhatsAppMessage } from '@/lib/whatsapp'

// Force dynamic rendering for webhooks
export const dynamic = 'force-dynamic'

// Beds24 sends the booking inside a wrapper object
interface Beds24WebhookWrapper {
  timeStamp: string
  booking: Beds24Booking
  infoItems?: any[]
  invoiceItems?: any[]
  messages?: any[]
  retries?: number
}

interface Beds24Booking {
  id: number
  propertyId: number
  roomId: number
  status: string
  subStatus: string
  arrival: string
  departure: string
  numAdult: number
  numChild: number
  firstName: string
  lastName: string
  email: string
  phone: string
  mobile: string
  address: string
  city: string
  postcode: string
  country: string
  price: number
  deposit: number
  tax: number
  bookingTime: string
  modifiedTime: string
  [key: string]: any
}

// This site handles only נוף הרים בדפנה. Other properties in the Beds24 account
// belonged to Hostly, which now runs as a separate system.
const PROPERTY_ID = process.env.BEDS24_PROPERTY_ID || '306559'
const PROPERTY_NAME = 'נוף הרים בדפנה'

/** The owner's WhatsApp number, from env (the same variable the Cardcom webhook uses). */
function getOwnerPhone(): string | null {
  const phone = (process.env.OWNER_WHATSAPP_NUMBER || process.env.OWNER_PHONE_NUMBER || '').trim()
  if (!phone) console.error('❌ OWNER_WHATSAPP_NUMBER is not set: the owner gets no booking notification')
  return phone || null
}

export async function POST(request: NextRequest) {
  try {
    // Parse the incoming JSON payload from Beds24
    // Beds24 can send either {booking: {...}} or the booking object directly
    const rawBody = await request.json()
    const webhookData: Beds24WebhookWrapper = rawBody
    const booking: Beds24Booking = rawBody?.booking ?? rawBody

    if (!booking || typeof booking.id === 'undefined') {
      console.warn('⚠️ [Beds24 Webhook] Missing or invalid booking in payload:', JSON.stringify(rawBody).slice(0, 300))
      return NextResponse.json({ success: false, message: 'Invalid payload: missing booking' }, { status: 200 })
    }

    if (String(booking.propertyId) !== PROPERTY_ID) {
      console.log(`⏭️ [Beds24 Webhook] Booking ${booking.id} is for property ${booking.propertyId}, not ${PROPERTY_ID}: ignored`)
      return NextResponse.json({ success: true, message: 'Not this property - ignored' }, { status: 200 })
    }

    // Log the received data to console for debugging
    console.log('📥 Received Beds24 Webhook:')
    console.log('Booking ID:', booking.id)
    console.log('Status:', booking.status)
    console.log('Guest:', `${booking.firstName} ${booking.lastName}`)
    console.log('Phone/Mobile:', booking.mobile || booking.phone)
    console.log('Arrival:', booking.arrival)
    console.log('Property/Room:', `${booking.propertyId}/${booking.roomId}`)
    console.log('Full booking:', JSON.stringify(booking, null, 2))

    // Filter: Only process confirmed bookings (skip cancelled, etc.)
    const validStatuses = ['confirmed', 'new', '1']  // Beds24 uses different status values
    if (!validStatuses.includes(booking.status.toLowerCase()) && booking.status !== '1') {
      console.log(`⚠️  Skipping booking with status: ${booking.status}`)
      return NextResponse.json(
        { 
          success: true,
          message: `Booking status '${booking.status}' - skipped`,
        },
        { status: 200 }
      )
    }

    // Build guest name
    const guestName = `${booking.firstName} ${booking.lastName}`.trim()
    const guestPhone = booking.mobile || booking.phone || ''
    
    if (!guestPhone) {
      console.warn('⚠️  No phone number in booking')
    }

    // Save to Supabase notifications_log table
    const supabase = createClient()
    const { data, error } = await supabase
      .from('notifications_log')
      .insert({
        guest_name: guestName,
        phone: guestPhone,
        check_in_date: booking.arrival,
        raw_payload: webhookData,  // Save the entire webhook for reference
        status: 'received',
        created_at: new Date().toISOString(),
      })
      .select()

    if (error) {
      console.error('❌ Error saving to Supabase:', error)
      // Still return 200 to Beds24 so they don't retry
      return NextResponse.json(
        { 
          success: false, 
          message: 'Webhook received but failed to save to database',
          error: error.message 
        },
        { status: 200 }
      )
    }

    console.log('✅ Webhook saved to database:', data)

    const recordId = data[0]?.id

    const ownerPhone = getOwnerPhone()

    // Send WhatsApp message to guest (only if we have a phone number)
    let whatsappResult: { success: boolean; provider: string; error?: string } = { 
      success: false, 
      provider: 'none', 
      error: 'No phone number' 
    }
    
    if (guestPhone) {
      whatsappResult = await sendWhatsAppMessage({
        to: guestPhone,
        message: `שלום ${guestName}! 🏔️\n\nקיבלנו את הזמנתך ב-${PROPERTY_NAME}.\n📅 תאריך כניסה: ${booking.arrival}\n\nנשמח לארח אותך! 🎉`,
      })
    } else {
      console.warn('⚠️  Skipping guest WhatsApp - no phone number')
    }

    // Send notification to property owner
    let ownerNotificationResult = null
    
    if (ownerPhone) {
      ownerNotificationResult = await sendWhatsAppMessage({
        to: ownerPhone,
        message: `🔔 הזמנה חדשה!\n\n👤 אורח: ${guestName}\n📱 טלפון: ${guestPhone || 'לא צוין'}\n📅 כניסה: ${booking.arrival}${booking.departure ? `\n📅 יציאה: ${booking.departure}` : ''}\n🏠 יחידה: ${PROPERTY_NAME}${booking.numAdult ? `\n👥 מספר אורחים: ${booking.numAdult}` : ''}\n🔖 מספר הזמנה: ${booking.id}`,
      })
      
      if (ownerNotificationResult.success) {
        console.log('✅ Owner notification sent successfully')
      } else {
        console.error('❌ Failed to send owner notification:', ownerNotificationResult.error)
      }
    }

    // Update database with WhatsApp status
    if (recordId) {
      await supabase
        .from('notifications_log')
        .update({
          status: whatsappResult.success ? 'sent' : 'failed',
          whatsapp_sent_at: whatsappResult.success ? new Date().toISOString() : null,
          whatsapp_error: whatsappResult.error || null,
        })
        .eq('id', recordId)
    }

    return NextResponse.json(
      { 
        success: true, 
        message: 'Webhook received and processed successfully',
        data,
        whatsapp: {
          guest: {
            sent: whatsappResult.success,
            provider: whatsappResult.provider,
            error: whatsappResult.error,
          },
          owner: ownerNotificationResult ? {
            sent: ownerNotificationResult.success,
            provider: ownerNotificationResult.provider,
            error: ownerNotificationResult.error,
          } : {
            sent: false,
            message: 'Owner phone not configured (set OWNER_WHATSAPP_NUMBER)'
          }
        }
      },
      { status: 200 }
    )

  } catch (error) {
    console.error('❌ Error processing webhook:', error)
    
    // Return 200 even on error to prevent Beds24 from retrying
    return NextResponse.json(
      { 
        success: false, 
        message: 'Error processing webhook',
        error: error instanceof Error ? error.message : String(error)
      },
      { status: 200 }
    )
  }
}

// Optional: Add GET handler for testing
export async function GET() {
  return NextResponse.json(
    { 
      message: 'Beds24 Webhook Endpoint',
      status: 'active',
      endpoint: '/api/webhook',
      method: 'POST'
    },
    { status: 200 }
  )
}
