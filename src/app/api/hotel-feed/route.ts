import { NextResponse } from 'next/server'
import { addDays, isClosed } from '@/lib/pricing/directQuote'
import { getPublicRates } from '@/lib/pricing/publicRates'
import { property, SITE_URL } from '@/lib/property'

// The full nightly Beds24 price, the same as in the site calendar, Airbnb and Booking.com.
// The direct booking discount comes off the total of a stay on the site and is not in the feed.

export async function GET() {
  try {
    // Next 180 days. A night is free only if Beds24 says so, the same check the booking uses.
    // From the shared 10 minute cache, so a crawler never uses up the Beds24 quota.
    const rates = await getPublicRates()
    if (!rates) throw new Error('Beds24 calendar unavailable')
    const lastDay = addDays(rates.from, 180)
    const calendar = rates.days.filter((day) => day.date >= rates.from && day.date <= lastDay)

    // Generate XML
    const items: string[] = []
    
    calendar.forEach((day) => {
        const isAvailable = !isClosed(day) && (day.price ?? 0) > 0

        items.push(`
    <result>
      <id>638851</id>
      <property>mountain-view-dafna</property>
      <room_id>638851</room_id>
      <name>נוף הרים בדפנה</name>
      <address>דפנה, צפון, ישראל</address>
      <latitude>${property.latitude}</latitude>
      <longitude>${property.longitude}</longitude>
      <date>${day.date}</date>
      <price currency="ILS">${day.price ?? 0}</price>
      <availability>${isAvailable ? 1 : 0}</availability>
      <checkin>${property.checkInFrom}</checkin>
      <checkout>${property.checkOutBy}</checkout>
      <occupancy>2</occupancy>
      <url>https://mountain-view-dafna.co.il</url>
    </result>`)
    })

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<listings>
  <language>he</language>
  <listing>
    <id>638851</id>
    <name>נוף הרים בדפנה</name>
    <address>דפנה</address>
    <city>דפנה</city>
    <region>צפון</region>
    <postal_code>12245</postal_code>
    <country>IL</country>
    <latitude>${property.latitude}</latitude>
    <longitude>${property.longitude}</longitude>
    <phone>${property.phoneIntl}</phone>
    <category>hotel</category>
    <content>
      <text>${property.description}</text>
      <link>https://mountain-view-dafna.co.il</link>
    </content>
    ${property.photos.map((photo) => `<image>${SITE_URL}${photo}</image>`).join('\n    ')}
  </listing>${items.join('')}
</listings>`

    return new NextResponse(xml, {
      headers: {
        'Content-Type': 'application/xml',
        'Cache-Control': 'public, s-maxage=600, stale-while-revalidate=1200', // Cache for 10 minutes
      },
    })
  } catch (error) {
    console.error('Error generating hotel feed:', error)
    return NextResponse.json(
      { error: 'Failed to generate hotel feed' },
      { status: 500 }
    )
  }
}
