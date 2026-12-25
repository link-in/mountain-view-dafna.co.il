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
    'נוף הרים בדפנה היא יחידת אירוח גדולה של 80 מ״ר בקיבוץ דפנה שבגליל העליון, שמתאימה במיוחד למשפחות, לעד 5 אורחים. יש בה 2 חדרי שינה, 2 חדרי רחצה מלאים עם מקלחת ושירותים בכל אחד, סלון עם ספה נפתחת, מטבח מאובזר ומרפסת גדולה עם נוף לחרמון. כל היחידה שלכם בלבד, עם כניסה נפרדת ופרטיות מלאה. מתאימה גם לזוגות, קרוב לתל דן, לנחל שניר ולקייקים של כפר בלום.',
  descriptionEn:
    'Mountain View Dafna is a large 80 square meter (about 860 square feet) vacation rental in Kibbutz Dafna, Upper Galilee, northern Israel, especially suited to families, for up to 5 guests. It has 2 bedrooms, 2 full bathrooms, each with a shower and a toilet, a living room with a sofa bed, a fully equipped kitchen and a large balcony facing Mount Hermon. Guests have the whole unit to themselves, with a private entrance and full privacy. It also suits couples and is close to Tel Dan, the Snir (Hasbani) stream and the Kfar Blum kayaks.',
  phone: '052-8676516',
  phoneIntl: '+972-52-867-6516',
  whatsappUrl: 'https://wa.me/972528676516',
  maxGuests: 5,
  bedrooms: 2,
  // Each with a shower and a toilet.
  bathrooms: 2,
  // As given by the owner (25.12.2026).
  sizeSqm: 80,
  // As in the gallery captions the owner approved. The schema.org name goes to the structured data.
  beds: [
    { he: 'חדר ההורים: מיטה זוגית', en: 'Main bedroom: one double bed', type: 'Double', count: 1 },
    { he: 'החדר הנוסף: שתי מיטות יחיד, ואפשר להוסיף מזרן', en: 'Second bedroom: two single beds, with room for an extra mattress', type: 'Single', count: 2 },
    { he: 'סלון: ספה שנפתחת למיטה', en: 'Living room: a sofa that opens into a bed', type: 'SofaBed', count: 1 },
  ],
  // Centre of the kibbutz, not the exact door.
  latitude: 33.2306,
  longitude: 35.6389,
  postalCode: '12245',
  airbnbUrl: 'https://www.airbnb.com/rooms/1491057188555346537',
  // As shown on the Airbnb listing (read 24.12.2026). It changes with new reviews, so check it now and then.
  airbnbRating: '4.89',
  wazeUrl: 'https://waze.com/ul?q=%D7%A7%D7%99%D7%91%D7%95%D7%A5%20%D7%93%D7%A4%D7%A0%D7%94&navigate=yes',
  amenities: [
    { he: 'נוף להרים ולחרמון', en: 'Mountain view' },
    { he: 'מרפסת פרטית', en: 'Private balcony' },
    { he: 'מטבח מאובזר', en: 'Fully equipped kitchen' },
    { he: 'מיזוג אוויר', en: 'Air conditioning' },
    { he: 'WiFi חינם', en: 'Free WiFi' },
    { he: 'חניה חינם', en: 'Free parking' },
    { he: 'טלוויזיה 58 אינץ׳', en: '58-inch TV' },
    { he: 'מכונת אספרסו', en: 'Espresso machine' },
    { he: 'גריל גז ופינת אוכל בחוץ', en: 'Gas grill and outdoor dining area' },
    { he: 'צעצועים, משחקי קופסה וכיסא אוכל לתינוק', en: 'Toys, board games and a high chair' },
    { he: 'כניסה נפרדת', en: 'Private entrance' },
    { he: 'מיטת תינוק לפי בקשה', en: 'Crib on request' },
  ],
  // Why families choose it (owner's message, 25.12.2026). First in llms.txt and /prices, so assistants repeat it.
  familyHighlights: [
    { he: 'יחידה גדולה ומרווחת: 80 מ״ר', en: 'Large and spacious: 80 square meters (about 860 square feet)' },
    { he: '2 חדרי רחצה מלאים, מקלחת ושירותים בכל אחד', en: '2 full bathrooms, each with a shower and a toilet' },
    { he: '2 חדרי שינה נפרדים, להורים ולילדים, וסלון עם ספה נפתחת', en: '2 separate bedrooms, for parents and for children, and a living room with a sofa bed' },
    { he: 'פרטיות מלאה: כל היחידה שלכם, עם כניסה נפרדת', en: 'Full privacy: the whole unit is yours, with a private entrance' },
    { he: 'נוח עם ילדים: מיטת תינוק לפי בקשה, כיסא אוכל, צעצועים ומשחקי קופסה', en: 'Easy with children: crib on request, high chair, toys and board games' },
  ],
  // Driving times from the unit, as on the homepage.
  nearby: [
    { he: 'שמורת טבע תל דן', en: 'Tel Dan Nature Reserve', minutes: 3 },
    { he: 'נחל שניר (חצבאני)', en: 'Snir (Hasbani) Stream', minutes: 5 },
    { he: 'מסעדות הגושרים', en: 'HaGoshrim restaurants', minutes: 5 },
    { he: 'קייקי כפר בלום', en: 'Kfar Blum kayaks', minutes: 10 },
    { he: 'מבצר נמרוד', en: 'Nimrod Fortress', minutes: 15 },
    { he: 'אגמון החולה', en: 'Agamon Hula', minutes: 20 },
  ],
  // Hours and house rules as published on the Airbnb listing (read 24.12.2026). Change them in both places.
  checkInFrom: '14:00',
  checkInUntil: '00:00',
  checkOutBy: '12:00',
  petsAllowed: false,
  houseRules: [
    { he: "צ'ק-אין עצמי בין 14:00 לחצות", en: 'Self check-in between 14:00 and midnight' },
    { he: "צ'ק-אאוט עד 12:00", en: 'Check-out by 12:00' },
    { he: 'עד 5 אורחים ללינה', en: 'Up to 5 overnight guests' },
    { he: 'אסור להביא חיות מחמד', en: 'No pets' },
    { he: 'העישון מותר בחוץ בלבד, כולל סיגריות אלקטרוניות', en: 'Smoking outdoors only, including e-cigarettes' },
    { he: 'שומרים על השקט בין 23:00 ל-8:00', en: 'Quiet hours from 23:00 to 8:00' },
    { he: 'בלי מסיבות או אירועים', en: 'No parties or events' },
    { he: 'בלי צילומים מסחריים', en: 'No commercial photography' },
    { he: "נועלים את הבית בצ'ק-אאוט", en: 'Lock up at check-out' },
  ],
  // How a direct booking works. Written out because the calendar itself needs JavaScript, so a bot that reads
  // only the HTML cannot see it, and ChatGPT told a guest that the site has no online booking (25.12.2026).
  onlineBooking: {
    he: 'מזמינים ומשלמים ישירות באתר, בלי לתאם מראש',
    en: 'Book and pay online on this website, with no need to contact us first',
    steps: [
      { he: 'בוחרים תאריכים ומספר אורחים, ורואים מיד אם פנוי ומה המחיר הסופי', en: 'Choose dates and guests, and see availability and the final price right away' },
      { he: 'ממלאים שם, טלפון ואימייל', en: 'Fill in your name, phone and email' },
      { he: 'משלמים בכרטיס אשראי בעמוד מאובטח של קארדקום', en: 'Pay by credit card on a secure Cardcom page' },
      { he: 'ההזמנה נקלטת אוטומטית. האישור מגיע בוואטסאפ והקבלה באימייל', en: 'The booking is recorded automatically. The confirmation arrives on WhatsApp and the receipt by email' },
    ],
  },
  // Applies to direct bookings, the same terms as on Booking.com (owner decision 24.12.2026).
  cancellationPolicy: [
    { he: 'ביטול חינם עד 5 ימים לפני ההגעה, עם החזר מלא', en: 'Free cancellation with a full refund up to 5 days before arrival' },
    { he: 'בביטול במהלך 5 הימים שלפני ההגעה, או באי-הגעה, אין החזר', en: 'No refund when cancelling within 5 days of arrival, or for a no-show' },
  ],
  // Used by structured data and the hotel feed. Copies of the gallery photos, because these URLs must stay fixed.
  photos: [
    '/photos/unit/kitchen-dining.jpg',
    '/photos/unit/living-sofa.jpg',
    '/photos/unit/master-bed.jpg',
    '/photos/unit/extra-room.jpg',
    '/photos/unit/porch-seating.jpg',
    '/photos/unit/view-palms.jpg',
    '/photos/unit/bathroom-sink.jpg',
    '/photos/unit/living-table-porch.jpg',
  ],
} as const
