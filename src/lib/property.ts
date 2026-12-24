/**
 * The facts about the unit, in one place. The homepage text, /prices, llms.txt, the
 * structured data and the Google Hotels feed all read from here, so search engines
 * and AI assistants never get two different answers. Only write what is true today:
 * assistants repeat these facts to guests.
 */
export const SITE_URL = 'https://mountain-view-dafna.co.il'

export const property = {
  name: 'נוף הרים בדפנה',
  nameEn: 'Mountain View Dafna',
  description:
    'נוף הרים בדפנה היא יחידת אירוח פרטית בקיבוץ דפנה שבגליל העליון, לעד 5 אורחים. יש בה 2 חדרי שינה, 2 חדרי רחצה, סלון עם ספה נפתחת, מטבח מאובזר ומרפסת גדולה עם נוף לחרמון. מתאימה למשפחות ולזוגות, קרוב לתל דן, לנחל שניר ולקייקים של כפר בלום.',
  descriptionEn:
    'Mountain View Dafna is a private vacation rental in Kibbutz Dafna, Upper Galilee, northern Israel, for up to 5 guests. It has 2 bedrooms, 2 bathrooms, a living room with a sofa bed, a fully equipped kitchen and a large balcony facing Mount Hermon. It suits families and couples and is close to Tel Dan, the Snir (Hasbani) stream and the Kfar Blum kayaks.',
  phone: '052-8676516',
  phoneIntl: '+972-52-867-6516',
  whatsappUrl: 'https://wa.me/972528676516',
  maxGuests: 5,
  bedrooms: 2,
  bathrooms: 2,
  // Centre of the kibbutz, not the exact door.
  latitude: 33.2306,
  longitude: 35.6389,
  postalCode: '12245',
  airbnbUrl: 'https://www.airbnb.com/rooms/1491057188555346537',
  amenities: [
    { he: 'נוף להרים ולחרמון', en: 'Mountain view' },
    { he: 'מרפסת פרטית', en: 'Private balcony' },
    { he: 'מטבח מאובזר', en: 'Fully equipped kitchen' },
    { he: 'מיזוג אוויר', en: 'Air conditioning' },
    { he: 'WiFi חינם', en: 'Free WiFi' },
    { he: 'חניה חינם', en: 'Free parking' },
    { he: 'טלוויזיה', en: 'TV' },
    { he: 'כניסה נפרדת', en: 'Private entrance' },
    { he: 'מיטת תינוק לפי בקשה', en: 'Crib on request' },
  ],
  photos: ['/photos/IMG_2253.JPG', '/photos/IMG_2254.JPG', '/photos/IMG_2269.JPG', '/photos/IMG_2277.JPG', '/photos/IMG_2287.JPG'],
} as const
