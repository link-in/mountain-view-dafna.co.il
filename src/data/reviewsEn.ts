import type { Review } from './reviews'

/**
 * English for the /en page, by review id. Guests mostly write in Hebrew, so each text here is a
 * faithful translation and is marked as one on the page. A new review shows in its original
 * language until it is added here.
 */
const REVIEWS_EN: Record<string, { name?: string; comment: string; hostResponse?: string }> = {
  airbnb_1839004123024424243: {
    comment: 'We really enjoyed our stay! The hosts are pleasant and answer quickly. The apartment is nice and beautiful. Warmly recommended.',
  },
  airbnb_1835314234297183234: {
    name: 'Avi',
    comment: 'A pleasant, clean, well-equipped and well-kept apartment.\nBeautiful view from the balcony, we enjoyed it.',
  },
  booking_RUUTdFixALc: {
    comment: 'A quiet, clean place with a very warm and personal host. It has everything you need for a stay.',
  },
  airbnb_1783151112328069491: {
    comment: 'We really enjoyed the apartment. Tidy and well equipped. Fun to come with kids. We had a wonderful holiday.',
  },
  airbnb_1781682473680076270: {
    comment: 'The apartment is lovely, bright, clean, tidy and nicely designed. The balcony is big and fun. Everything was excellent. Thank you very much!!',
  },
  airbnb_1777351915821345481: {
    comment:
      'Amazing hosts, available and caring!\nThe apartment is pleasant, clean and tidy, in a perfect location for trips and attractions in the area.\nAs a couple with a baby, the only thing we missed was a high chair. Apart from that we had everything, including a crib and equipment for the whole family.\nWe had an amazing experience in the kibbutz and enjoyed the pleasant, relaxed atmosphere thanks to the apartment!',
  },
  airbnb_1769397073028329990: { name: 'Keren Sara', comment: 'It was lovely' },
  airbnb_1767964466625412727: {
    comment:
      'We came for a break with the kids, and the apartment and the location were everything we wanted.\nThe amazing stream is within walking distance, there is a center with restaurants and a cafe, and the apartment has a stunning view!!\nThe apartment is well equipped and comfortable. You can cook, and there is a nice balcony to sit and unwind on.\nAlready looking forward to the next visit 🙂',
  },
  airbnb_1756284089316287307: {
    comment:
      'The apartment is lovely and tastefully designed, even more beautiful than in the photos. You can tell that thought went into every detail, both comfort and looks. It is very spacious, quiet and clean, and a great fit for a family stay. Getting to all the main places in the area was very easy. Check-in was simple and smooth, and communication with the hosts was excellent: they were available for anything and answered quickly. Thank you for perfect hosting, we will definitely be back!',
  },
  airbnb_1754860851613326902: {
    comment:
      'We stayed at the place in the kibbutz and had a pleasant experience. It is nice and very well located, in the green and beautiful surroundings of the kibbutz, which add a lot to the holiday feel.',
  },
  airbnb_1739721021391937225: {
    name: 'Gali',
    comment: 'A beautiful, clean place with a lot put into it. You can see the care in the small details. Well worth it.',
  },
  airbnb_1719503408469857213: {
    comment:
      'The apartment is simply lovely! New, comfortable, beautiful, everything full of aesthetic and practical thought, cozy and relaxing. A comfortable bedroom that can be made completely dark, a great shower, a lovely balcony, a convenient kitchen, games for our child. Everything is spotless, even the balcony. Communication with Dalit was easy and pleasant, and it is walking distance from the stream. If we could we would have stayed a month, and we recommended it to all our friends.',
  },
  airbnb_1690542686361242144: {
    comment: 'A large, beautiful apartment with the bonus of a view of Mount Hermon. Tzur and Dalit are excellent hosts. Warmly recommended!',
  },
  booking_G9ZblNbjzQ0: {
    name: 'Dagan Hermon',
    comment:
      'A stunning apartment on the second floor, so there are windows on every side and a large balcony, all with a stunning view. Clean and big, with two bedrooms and two bathrooms with showers(!), which gave us privacy and meant no long wait when you arrive and want to shower, or in the morning when a few people get up at once. The kitchen has everything: cutlery, dishes and cookware, electrical appliances... And the hosts are available if you need something and give plenty of tips about the area.\nWe will definitely be back, hoping for quiet days 💙',
  },
  'booking_4kYuXw-VTsE': {
    name: 'Yaara',
    comment:
      'A beautiful, new, clean and spacious apartment, with a kitchen that has everything you need. A lovely balcony with a view and a quiet you can’t find anywhere. We were a family of 5 and the size was just right.\nThe kibbutz is lovely, close to everything, with lots of options for trips.\nTzur is really nice, kind and attentive.\nWarmly recommended.\n\nPoints to improve: nothing',
  },
  airbnb_1613683654654080076: {
    comment:
      'I came with my four children (ages 11 to 19). The place was very comfortable: 2 bedrooms, 2 bathrooms with showers, and a living room and kitchen of just the right size. Everything was very clean. There are many places to explore in the area. We enjoyed it very much and would be happy to come back.',
  },
  'google_places_1769375753_Ohav Givaty': {
    comment:
      'A perfect experience.\nThe apartment is clean, tidy, bright and well equipped.\nThe kibbutz is quiet at all hours of the day, with lawns, restaurants and a stream running through it.\nThe apartment is wonderful and suits a family, a couple or someone on their own.\nWarmly recommended to anyone who wants to get away, disconnect and relax in one of the most beautiful places in the country.',
  },
  airbnb_1605732997348185027: {
    comment:
      'We came for two nights with two small children. The apartment has everything you need, and everything is beautiful, with thought given to the small details. Tzur took care of us from arrival to settling in, and with every question and need we had.\nThe kibbutz is blooming and lovely, with an excellent new food area at the entrance. It is close to all the most beautiful hiking trails.\nWe will definitely return.',
  },
  airbnb_1596291582841396169: {
    comment: 'A wonderful apartment, comfortable and just as described.\nWe were a couple with two daughters and it was simply perfect!',
  },
  'google_places_1767701107_קובי בן דהן': {
    name: 'Kobi Ben Dahan',
    comment:
      'We stayed over Shabbat with 3 small children.\nThe place is really comfortable for a family. Everything is renovated to a high standard, with 2 great bathrooms and large rooms.\nTzur, the owner, is very nice and helped arrange whatever we needed.\nOn Shabbat our child spilled wine on the wall and the sofa. Of course we wanted to take care of it, but Tzur both repainted and had the sofa thoroughly cleaned, without charging us, and was pleasant about it.\nHighly recommended, and God willing we will come back.',
  },
  booking_GXMlLVTzxk8: {
    comment: 'An apartment with a stunning view. It has everything you need for a family holiday. Excellent location and lovely hosts.',
  },
  booking_XQmpm34MoiQ: {
    name: 'Tal',
    comment:
      'A super pleasant apartment, well equipped from the kitchen down to the clean bath towels, spacious, tastefully designed and at a really fair price.\nWe stayed 3 days and every day we were happy with our choice!\nA great location for anyone exploring the area: 5 minutes from the stream, a food area in the center of the kibbutz and an amazing view from the balcony.\nTzur and Dalit, the owners, were available and pleasant 🙏',
  },
  airbnb_1531792335140933874: {
    comment: 'The location was wonderful, the view amazing, and the apartment was comfortable and pleasant.\nThank you very much!',
  },
  airbnb_1526792343748176089: { comment: 'Excellent place' },
  airbnb_1524578741405844872: {
    comment:
      'A large, renovated apartment, with a kitchen so well equipped and spacious that we could cook all our meals. The view from the balcony is stunning, and there are streams you can walk to and get into. Close to Kiryat Shmona and to hiking trails in the Upper Galilee. We enjoyed it very much!',
    hostResponse: 'We were very happy to host you 😀',
  },
  airbnb_1517266235153982942: {
    comment:
      'A large, spacious apartment. A big balcony with a view of Mount Hermon.\nThe apartment is new and clean, and the photos show it exactly as it is.\nA 5 minute walk from the stream.',
    hostResponse: 'Thank you so much for the kind review.\nGlad you enjoyed it :)',
  },
  airbnb_1515084111457791718: { name: 'Elyashiv', comment: 'Excellent hosting, great service.' },
  airbnb_1499964983902383737: { comment: 'The place is very comfortable and beautifully designed. A lovely, quiet neighborhood.' },

  // The fallback reviews in reviews.ts
  airbnb_1: {
    comment: 'A wonderful apartment, comfortable and just as described. We were a couple with two daughters and it was simply perfect!',
  },
  booking_1: {
    name: 'Tal',
    comment:
      'A super pleasant apartment, well equipped from the kitchen down to the clean bath towels, spacious, tastefully designed and at a really fair price. A great location for anyone exploring the area: 5 minutes from the stream, and an amazing view from the balcony.',
  },
  booking_2: {
    name: 'Anonymous',
    comment: 'An apartment with a stunning view. It has everything you need for a family holiday. Excellent location and lovely hosts.',
  },
  airbnb_2: { comment: 'The location was wonderful, the view amazing, and the apartment was comfortable and pleasant. Thank you very much!' },
  airbnb_3: {
    comment: 'A large, renovated apartment, with a kitchen so well equipped and spacious that we could cook all our meals. The view from the balcony is stunning.',
    hostResponse: 'We were very happy to host you 😀',
  },
  airbnb_4: {
    comment: 'A large, spacious apartment. A big balcony with a view of Mount Hermon. The apartment is new and clean, and the photos show it exactly as it is.',
    hostResponse: 'Thank you so much for the kind review!',
  },
}

const MONTHS: Record<string, string> = {
  ינואר: 'January', פברואר: 'February', מרץ: 'March', אפריל: 'April', מאי: 'May', יוני: 'June',
  יולי: 'July', אוגוסט: 'August', ספטמבר: 'September', אוקטובר: 'October', נובמבר: 'November', דצמבר: 'December',
}

const WORDS: Record<string, string> = {
  ישראל: 'Israel',
  'תל אביב, ישראל': 'Tel Aviv, Israel',
  'תל אביב-יפו, ישראל': 'Tel Aviv-Yafo, Israel',
  'אורחים מ-Airbnb': 'Airbnb guests',
  אנונימי: 'Anonymous',
}

/** A review for the English page. `translated` is true when the guest wrote in Hebrew and the text is our translation. */
export function reviewInEnglish(review: Review): Review & { translated: boolean } {
  const english = REVIEWS_EN[review.id]
  const userName = english?.name ?? WORDS[review.userName] ?? review.userName
  return {
    ...review,
    userName,
    // Generated avatars show the Hebrew initials
    userImage: userName === review.userName ? review.userImage : '',
    location: WORDS[review.location] ?? review.location,
    date: review.date.replace(/^\S+/, (month) => MONTHS[month] ?? month),
    comment: english?.comment ?? review.comment,
    hostResponse: english?.hostResponse ?? review.hostResponse,
    translated: Boolean(english),
  }
}
