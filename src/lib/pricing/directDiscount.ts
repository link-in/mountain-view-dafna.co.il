/**
 * The discount for booking and paying on this site (owner decision, 25.12.2026).
 *
 * It is taken off the total of a stay, never off the nightly prices: the calendar, the
 * price table and the Google Hotels feed keep the full Beds24 price, and the guest sees
 * full price, discount and final price once dates are chosen. This is the only place to
 * change the percentage; 0 turns the discount and every mention of it off.
 */
export const DIRECT_DISCOUNT_PERCENT: number = 15

/** The final price is a whole shekel, rounded in the guest's favour, so it is never less than the promised percentage. */
export function applyDirectDiscount(fullPrice: number, percent: number = DIRECT_DISCOUNT_PERCENT) {
  const agorot = Math.round(fullPrice * 100)
  if (percent <= 0) return { discount: 0, total: agorot / 100 }
  const total = Math.floor((agorot * (100 - percent)) / 10_000)
  return { discount: (agorot - total * 100) / 100, total }
}

/** What guests and AI assistants read. Null when there is no discount. */
export const directDiscountText =
  DIRECT_DISCOUNT_PERCENT > 0
    ? {
        short: { he: `${DIRECT_DISCOUNT_PERCENT}% הנחה בהזמנה ישירה באתר`, en: `${DIRECT_DISCOUNT_PERCENT}% off when you book direct` },
        line: { he: `${DIRECT_DISCOUNT_PERCENT}% הנחה על הזמנה ישירה`, en: `${DIRECT_DISCOUNT_PERCENT}% direct booking discount` },
        calendar: {
          he: `המחירים בלוח הם לפני ההנחה. ${DIRECT_DISCOUNT_PERCENT}% יורדים מהסכום הכולל אחרי בחירת התאריכים.`,
          en: `Prices in the calendar are before the discount. ${DIRECT_DISCOUNT_PERCENT}% comes off the total once you choose dates.`,
        },
        explained: {
          he: `${DIRECT_DISCOUNT_PERCENT}% הנחה על כל השהייה, כולל תוספת אורחים, למי שמזמין ומשלם ישירות באתר. ההנחה יורדת אוטומטית מהסכום הכולל, בלי קוד קופון. המחירים ללילה מוצגים לפני ההנחה.`,
          en: `${DIRECT_DISCOUNT_PERCENT}% off the whole stay, including extra guests, when you book and pay directly on this website. It comes off the total automatically, with no coupon code. Nightly prices are shown before the discount.`,
        },
      }
    : null
