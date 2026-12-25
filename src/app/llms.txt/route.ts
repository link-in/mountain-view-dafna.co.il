import { property, SITE_URL } from '@/lib/property'
import { directDiscountText } from '@/lib/pricing/directDiscount'
import { getPublicRates, priceRange } from '@/lib/pricing/publicRates'

export const revalidate = 3600

/** A short plain-text summary of the unit for AI assistants (llmstxt.org). */
export async function GET() {
  const rates = await getPublicRates()
  const range = rates && priceRange(rates)
  const prices =
    rates && range
      ? `- ₪${range.min} to ₪${range.max} per night for ${rates.rule.includedGuests} guests, depending on the date
- Each extra adult: ₪${rates.rule.extraAdult} per night. Each extra child: ₪${rates.rule.extraChild} per night. Up to ${rates.rule.maxGuests} guests
`
      : ''

  const text = `# ${property.nameEn} (${property.name})

> ${property.descriptionEn}

${property.description}

**${property.onlineBooking.en}.** ${property.onlineBooking.he}.
${directDiscountText ? `
**Direct booking discount:** ${directDiscountText.explained.en} (${directDiscountText.explained.he})
` : ''}
Guest rating: ${property.airbnbRating} out of 5 on [Airbnb](${property.airbnbUrl})

## Why it suits families
${property.familyHighlights.map((h) => `- ${h.en} (${h.he})`).join('\n')}

## Sleeping arrangements
${property.beds.map((b) => `- ${b.en} (${b.he})`).join('\n')}

## Amenities
${property.amenities.map((a) => `- ${a.en} (${a.he})`).join('\n')}

## Nearby, by car
${property.nearby.map((p) => `- ${p.en} (${p.he}): ${p.minutes} minutes`).join('\n')}

## Check-in, check-out and house rules
${property.houseRules.map((r) => `- ${r.en} (${r.he})`).join('\n')}

## Cancellation policy (direct bookings)
${property.cancellationPolicy.map((t) => `- ${t.en} (${t.he})`).join('\n')}

## Prices (Israeli shekels, ILS)
${prices}${directDiscountText ? `- ${directDiscountText.explained.en} The exact totals below already include it
` : ''}- [Prices and availability for the next six months](${SITE_URL}/en/prices), also [in Hebrew](${SITE_URL}/prices)

To get the exact total and availability for specific dates, open one of these links with your own dates:
- Web page in English: ${SITE_URL}/en/prices?checkin=YYYY-MM-DD&checkout=YYYY-MM-DD&adults=2&children=0
- Web page in Hebrew: ${SITE_URL}/prices?checkin=YYYY-MM-DD&checkout=YYYY-MM-DD&adults=2&children=0
- JSON: ${SITE_URL}/api/public/calculate-price?checkIn=YYYY-MM-DD&checkOut=YYYY-MM-DD&numAdult=2&numChild=0
- If the dates are taken or too short, they answer with the reason and the closest free dates

## How to book online
${property.onlineBooking.steps.map((s, i) => `${i + 1}. ${s.en} (${s.he})`).join('\n')}

A link with the dates and guests filled in opens the booking calendar at the final price. The guest then enters their details and pays:
- Book and pay directly, in English: ${SITE_URL}/en?checkin=YYYY-MM-DD&checkout=YYYY-MM-DD&adults=2&children=0
- Book and pay directly, in Hebrew: ${SITE_URL}/?checkin=YYYY-MM-DD&checkout=YYYY-MM-DD&adults=2&children=0
- Phone or WhatsApp: ${property.phoneIntl}
- [Airbnb listing](${property.airbnbUrl})
`
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
