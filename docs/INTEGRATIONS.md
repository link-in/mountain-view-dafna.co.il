# שירותים חיצוניים

## Beds24
מערכת ההזמנות: מחירים, זמינות, מינימום לילות, יצירת הזמנות. API v2: `https://api.beds24.com/v2`.

- **טוקנים:** ה-Access token פג אחרי 24 שעות. `src/lib/beds24/tokenManager.ts` מרענן אותו אוטומטית מ-`BEDS24_REFRESH_TOKEN`, ומנסה שוב אחרי 401 או 502. קוד חדש שפונה ל-Beds24 צריך להשתמש ב-`fetchWithTokenRefresh`.
- **הפקת Refresh token חדש** (כשמחליפים מפתח, או אחרי 30 יום בלי שימוש):
  1. Beds24 → Settings → Account → API Keys → Create new API key. הרשאות: `read:bookings`, `write:bookings`, `read:inventory`, `write:inventory`, `read:properties`. מקבלים Invite Code, שתקף 24 שעות.
  2. ממירים אותו ל-Refresh token:
     ```powershell
     $r = Invoke-RestMethod -Uri "https://api.beds24.com/v2/authentication/setup" -Headers @{ accept = "application/json"; code = "<INVITE_CODE>" }
     $r.refreshToken
     ```
  3. מעדכנים את `BEDS24_REFRESH_TOKEN` ב-Vercel וב-`.env.local`, ועושים Redeploy.
- **Webhook:** ב-Beds24 → Settings → Notifications → Webhooks מגדירים את הכתובת `https://mountain-view-dafna.co.il/api/webhook` (JSON). ה-webhook מקבל הזמנות מכל הערוצים (Airbnb, Booking ועוד) ושולח וואטסאפ לאורח ולבעלים. הוא מטפל גם ב-payload עם עטיפת `booking` וגם בלעדיה. הזמנות של נכסים אחרים בחשבון Beds24 (נכסים לשעבר של Hostly) מתועדות בלוג ולא מטופלות.
- **הזמנה ששולמה ולא נרשמה:** האתר מנסה עד 3 פעמים. אם המכסה נגמרה הוא מחכה שתתאפס (עד כ-3 דקות). אחרי תשובה לא ברורה הוא קודם בודק אם ההזמנה כבר קיימת, כדי לא לרשום אותה פעמיים. אם זה נכשל, הבעלים מקבל וואטסאפ עם פרטי האורח, והשורה ב-`pending_bookings` מסומנת `paid_beds24_error`.
- **מזהים:** נכס `306559`, חדר `638851` (`BEDS24_PROPERTY_ID`, `BEDS24_ROOM_ID`).
- **תמחור:** ראו [PRICING.md](PRICING.md).

## Cardcom (סליקה)
LowProfile v11, ‏`src/lib/cardcom/client.ts`.
- `payment/init` יוצר LowProfile ומפנה את האורח לדף התשלום של Cardcom (הפניה מלאה, לא iframe, בגלל reCAPTCHA).
- **Webhook:** `/api/cardcom/webhook`. הכתובת נשלחת ל-Cardcom בכל עסקה מחדש, כך שאין צורך להגדיר אותה בממשק של Cardcom. התשלום מאומת מול `GetLpResult`, ולא לפי מה שנשלח ב-webhook.
- הפרטים לחיבור (מספר טרמינל ושם API) נמצאים בממשק הניהול של Cardcom: הגדרות → הגדרות חברה → ניהול API Keys.

## Invoice4U (קבלות)
`src/lib/invoice4u/client.ts`. אחרי תשלום מוצלח נוצרת קבלה, והיא נשלחת במייל לאורח ול-`INVOICE4U_OWNER_EMAIL`.

## WhatsApp (Whapi)
`src/lib/whatsapp/`. הספק נבחר לפי `WHATSAPP_PROVIDER`: ‏`whapi`, ‏`mock` או `auto`.
- מספרי טלפון חייבים להיות בפורמט בינלאומי (`05X…` → `9725X…`).
- טלפון הבעלים מגיע מ-`OWNER_WHATSAPP_NUMBER`, בשני ה-webhooks. (`OWNER_PHONE_NUMBER` עדיין נקרא כגיבוי, אבל לא צריך להגדיר אותו.)

## ביקורות
`src/lib/reviews/`. ביקורות מ-Airbnb ומ-Booking דרך Beds24 (`beds24-reviews.ts`), ומ-Google דרך Places API (`google-places-service.ts`). הן נשמרות בטבלה `reviews` ב-Supabase ומוצגות ב-`ReviewsCarousel`.
- הסנכרון רץ פעם ביום ב-`/api/cron/sync-reviews`. **בלי `CRON_SECRET` ב-Vercel הוא לא רץ** (מחזיר 503). הערך חייב להיות באותיות אנגליות ומספרים, אחרת הבנייה ב-Vercel נכשלת. זה מה שעצר את הביקורות בפברואר 2026. אפשר להריץ ידנית ב-Vercel: ‏Observability → Schedules → Cron Jobs → Run.
- פלטפורמה שנכשלת לא עוצרת את האחרות: היא נרשמת ב-`errors`, והתשובה היא 500.
- Google צריך `GOOGLE_PLACES_API_KEY` ו-`GOOGLE_PLACE_ID` (לא מוגדרים ב-24.12.2026), ומחזיר עד 5 ביקורות. בלעדיהם הוא מדולג.
- Airbnb שולח ביקורות בלי שם. השם הפרטי נלקח מההזמנה ב-Beds24 לפי קוד האישור, ולא נשמר שם משפחה. הזמנות כבר לא מועתקות לטבלה `bookings`.
- הסנכרון שומר על מה שתוקן ידנית בטבלה: שם (`user_name`) והסתרה (`is_active = false`).
- ביקורת בלי ציון או בלי טקסט לא נשמרת.
- תרגום לאנגלית: `src/data/reviewsEn.ts`, לפי מזהה הביקורת. ביקורת חדשה מוצגת ב-`/en` בשפת המקור עד שמוסיפים לה תרגום.
- ביקורות שהבעלים ביקש לא להציג: `HIDDEN_REVIEWS` ב-`src/app/api/reviews/route.ts`.

## Google Hotels ו-SEO
- `/api/hotel-feed`: מחירים יומיים בשביל Google Hotels (קישורי הזמנה חינמיים). המחיר זהה למחיר באתר.
- `/api/ical`: לוח שנה משולב של Airbnb ו-Booking.
- `sitemap.ts`, ‏`robots.ts` ו-structured data (`HotelStructuredDataServer`) בדף הבית.

## בוטים ועוזרי AI (Muse, ‏ChatGPT, ‏Gemini, ‏Claude, ‏Perplexity, ‏Copilot)
רוב הבוטים לא מריצים JavaScript ולא שולחים POST, ולכן יש להם דרך קריאה משלהם:
- `/prices`: מחירים וזמינות לחצי שנה. מחיר לתאריכים: `/prices?checkin=YYYY-MM-DD&checkout=YYYY-MM-DD&adults=2&children=0`.
- `GET /api/public/calculate-price?checkIn=…&checkOut=…&numAdult=2&numChild=0`: אותו מחיר כ-JSON. תאריך תפוס או קצר מדי מחזיר 200 עם `available: false`, הסיבה ותאריכים פנויים קרובים, כי רוב העוזרים לא קוראים את התוכן של תשובת שגיאה. ב-POST, שמשמש את לוח ההזמנות, קודי השגיאה לא השתנו.
- `/?checkin=…&checkout=…&adults=…&children=…`: פותח את לוח ההזמנות עם התאריכים והאורחים.
- `/llms.txt`: תקציר טקסט בעברית ובאנגלית.
- עובדות על היחידה (גם מיטות וזמני נסיעה) משנים רק ב-`src/lib/property.ts`.
- טופס ההזמנה: לכל שדה יש `label` מקושר ו-`name`, כי סוכן שמפעיל דפדפן מזהה שדות לפיהם.
- הנתונים המובנים כתובים לפי הדרישות של Google ל-`VacationRental`: לפחות 8 תמונות, מיטות, ושמות מתקנים קבועים באנגלית.

הבוטים של Meta: ‏`meta-webindexer` (ציטוטים בתשובות של Meta AI) ו-`meta-externalfetcher` (פתיחת קישור לבקשת משתמש). לא לחסום אותם ב-`robots.ts` או ב-Firewall של Vercel.
