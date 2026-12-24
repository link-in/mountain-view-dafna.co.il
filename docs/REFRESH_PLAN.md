# תוכנית רענון האתר: נוף הרים בדפנה

> **מסמך עבודה חי.** מעדכנים את הסטטוס בסוף כל שלב, כדי שאפשר יהיה להמשיך מכל מחשב ומכל סשן.
> נוצר: 21.12.2026

## החלטות (21.12.2026)

- **Hostly עבר למערכת נפרדת, ואין לו יותר קשר לאתר או לדומיין הזה.** בפרויקט נשאר רק קוד ששייך לאתר התדמית של הצימר: דף הבית, ההזמנה הישירה והתשלום, הוובהוקים וההודעות, והביקורות. כל החלק הניהולי של Hostly יוצא: `/dashboard`, `/admin`, התחברות, דפי נחיתה, מנויים ו-hostly.co.il. *(הובהר ב-21.12.2026)*
- **עדיפויות:** (1) יותר הזמנות ישירות, (2) עיצוב מחודש, (3) מהירות וניקיון קוד. תוכן חדש ואנגלית לא בתוכנית כרגע.
- **סדר העבודה:** קודם ניקוי ואחר כך עיצוב, כדי לא לעצב מחדש קוד שעומד להימחק.
- **תהליך:**
  - כל שלב ב-branch נפרד עם PR, ובדיקה ב-Vercel preview לפני merge ל-`main`.
  - לפני merge: build עובר והזמנת בדיקה של ₪1 (ראו "בדיקה קבועה" למטה).
  - בתחילת כל שלב מאשרים את הפירוט שלו.

## סטטוס

| שלב | סטטוס | Branch / PR | הערות |
|---|---|---|---|
| 🔒 החלפת מפתחות שדלפו | ⬜ לא התחיל | (בדשבורדים של השירותים) | ראו "אבטחה" למטה. **דחוף** |
| 0. הכנה | ✅ הושלם | PR #3 | |
| 1. ניקוי שאריות | ✅ הושלם | PR #3 (מוזג 21.12.2026) | נבדק באתר החי אחרי ה-merge |
| 2. הסרת Hostly | 🟨 PR פתוח | `refresh/phase-2-remove-hostly` | ממתין לאישור ש-`OWNER_WHATSAPP_NUMBER` מוגדר ב-Vercel לפני merge |
| 3. מהירות | ⬜ לא התחיל | | |
| 4. יותר הזמנות ישירות | ⬜ לא התחיל | | |
| 5. עיצוב מחודש | ⬜ לא התחיל | | |

מקרא: ⬜ לא התחיל · 🟨 בעבודה · ✅ הושלם

## בדיקה קבועה (לפני כל merge)

1. `npm run build` עובר.
2. ב-Vercel preview: הזמנה מלאה עם `?test=<CARDCOM_TEST_TOKEN>` (חיוב אמיתי של ₪1).
3. בודקים שהכול הגיע: תשלום ב-Cardcom, קבלה ב-Invoice4U, הזמנה ב-Beds24, וואטסאפ לאורח ולבעלים.
4. ב-`payment_audit_logs` אין שלב עם `status = error`.
5. דף הבית, לוח השנה וחישוב המחיר עובדים בנייד.

---

## 🔒 אבטחה: מפתחות שדלפו (התגלה ב-21.12.2026)

הריפו ב-GitHub ציבורי. הקובץ `VERCEL_ENV_VARS.md` היה בו מפברואר 2026 עם ערכים אמיתיים. הקובץ נמחק בשלב 1, אבל **הוא נשאר בהיסטוריית git**, ולכן הערכים שבו נחשבים חשופים. הוחלט לא לשכתב את ההיסטוריה, אלא להחליף את כל המפתחות.

- [ ] **Supabase:** מפתחות חדשים (JWT secret / service role). המערכת החדשה של Hostly משתמשת באותו פרויקט, אז צריך לעדכן גם אותה.
- [ ] **Beds24:** לבטל את הטוקן הקיים ולהפיק Refresh token חדש ([INTEGRATIONS.md](INTEGRATIONS.md#beds24))
- [ ] **Google Cloud:** מפתח Places חדש, מוגבל לדומיין של האתר
- [ ] **UltraMsg:** למחוק את ה-instance או את הטוקן (השירות כבר לא בשימוש)
- [x] **NEXTAUTH_SECRET:** לא רלוונטי יותר, כי מנגנון ההתחברות הוסר בשלב 2. אפשר למחוק את המשתנה מ-Vercel.
- [ ] לעדכן את כל הערכים ב-Vercel וב-`.env.local`, לעשות Redeploy, ולהריץ את הבדיקה הקבועה
- [ ] להפוך את הריפו ב-GitHub ל-**Private** (Settings → General → Danger Zone → Change visibility) ולוודא ש-Vercel ממשיך לעשות deploy

## שלב 0: הכנה

- [x] מדידת Lighthouse של האתר החי (21.12.2026). הדוחות המלאים נשמרו מקומית, מחוץ לריפו.
- [x] גיבוי Supabase: ייצוא JSON של 36 טבלאות (21.12.2026). נשמר מקומית מחוץ לריפו, כי יש בו פרטי אורחים.
- [x] Vercel מייצר preview לכל PR, ומדווח עליו ב-GitHub. **ה-preview מוגן בהתחברות של Vercel (SSO)**, ולכן אפשר לפתוח אותו רק כשמחוברים לחשבון Vercel. בדיקות אוטומטיות מריצים מקומית עם `npx next start` אחרי `npm run build`.

| מדד | נייד: לפני | נייד: אחרי | מחשב: לפני | מחשב: אחרי |
|---|---|---|---|---|
| Performance | 33 | | 49 | |
| SEO | 92 | | 92 | |
| Accessibility | 84 | | 84 | |
| Best practices | 100 | | 100 | |
| LCP | 55.3 שנ' | | 10.7 שנ' | |
| משקל הדף | 11.5MB | | 12.8MB | |

**ממצא מהגיבוי:** בפרויקט Supabase יש 36 טבלאות. הרבה מהן לא שייכות לקוד הזה (`customers`, ‏`check_ins`, ‏`ai_assistant_requests`, ‏`api_keys`, ‏`whatsapp_users`...), כנראה של מערכת Hostly החדשה. **לכן לא מוחקים טבלאות ב-Supabase**, רק מפסיקים להשתמש בהן מהקוד.

## שלב 1: ניקוי שאריות (סיכון נמוך)

- [x] מחיקת דפי התבנית: `src/app/shop`, `blog`, `portfolio`, `home`, `(pages)` (52 קבצים). ה-redirects ב-`middleware.ts` נשארו.
- [x] מחיקת 328 מתוך 333 התמונות והאייקונים ב-`src/assets/images`. נשארו 5 שבשימוש.
- [x] מחיקת `next.config.zip` (מקומי), הסקריפטים החד-פעמיים, `test-production.ps1`, ושאריות האחסון הקודם בשרת PHP (`.htaccess`, `public/api/ical.php`), והאייקונים של Next שלא בשימוש ב-`public/`
- [x] 44 קבצי ה-md הוחלפו ב-`docs/SETUP.md`, ‏`docs/DEPLOY.md`, ‏`docs/INTEGRATIONS.md`, ו-`docs/PRICING.md` (לשעבר `PRICING_STRATEGY.md`), ו-README חדש. `.env.cardcom.example` הוחלף ב-`.env.example` מלא. נמחק גם `VERCEL_ENV_VARS.md`, שהכיל את הסודות.
- [x] מחיקת endpoints מיותרים: `api/public/payment/webhook`, `api/dashboard/reservations`, `api/dashboard/pricing`, `api/webhook-logger`
- [x] lockfile אחד: `package-lock.json` (נמחקו `bun.lock` ו-`yarn.lock`)
- [x] עדכוני תלויות קטנים: Next 16.5.3, ‏supabase-js 2.121, ‏next-auth 4.24.15, ‏zod 4.6.7. הקפיצות הגדולות נדחו.
- [x] PR #3: ה-build ב-Vercel הצליח, נבדק מקומית בגרסת פרודקשן (דפים, redirects, זמינות, חישוב מחיר), מוזג, ונבדק שוב באתר החי

**נדחה לשלבים הבאים:** אזהרות build: המוסכמה `middleware` הוחלפה ב-`proxy` ב-Next 16 (שלב 2, כשה-middleware ייכתב מחדש), ו-`themeColor`/`viewport` צריכים לעבור מ-metadata ל-viewport export. קבצי SCSS של התבנית הוסרו ב-24.12.2026 (ראו ביומן).

## שלב 2: הסרת Hostly

**מה נמחק (כל החלק של Hostly):**
- [x] הדשבורד: `src/app/dashboard/*`, `api/dashboard/*`, `lib/dashboard/*` (כולל demo mode)
- [x] האדמין: `src/app/admin/*`, `api/admin/*` (משתמשים, מנויים, עמלות, ביקורות, סנכרון)
- [x] התחברות: NextAuth (`api/auth/*`, `lib/auth/*`, `src/data/users.json`) והתלויות `next-auth` ו-`bcryptjs`
- [x] דפי נחיתה: `src/app/[site]`, `src/app/sites`, `api/landing/*`
- [x] עמלות ומנויים: `api/commission-rates`, `lib/types/commission.ts`, `lib/billing`
- [x] `middleware.ts`: הטיפול ב-hostly.co.il, ה-rewrite של סאב-דומיינים וההגנה על `/admin`. ה-redirects של דפי התבנית נשארים.
- [x] מיתוג Hostly: `PWAInstallPrompt` ו-`manifest.json` (לבדוק אם צריך PWA בכלל באתר תדמית), `hostly-logo.png`
- [x] טוקן Beds24 לכל משתמש: נשאר רק הטוקן מ-env דרך `tokenManager`
- [x] **webhook של Beds24 (`api/webhook`):** היום הוא מחפש את טלפון הבעלים בטבלת `users`, ויש לו fallback ל-`OWNER_PHONE_NUMBER`. צריך לעבור ל-env בלבד, ולאחד עם `OWNER_WHATSAPP_NUMBER` שבו משתמש ה-webhook של Cardcom.
- [x] סקריפטים של Hostly: `scripts/generate-demo-password.js`, `scripts/setup-beds24-tokens.js`. (המסמכים של Hostly כבר נמחקו בשלב 1.)
- [x] ~~מחיקת טבלאות ב-Supabase~~ **בוטל:** לפי הגיבוי, Hostly משתמש באותו פרויקט (ראו שלב 0). הקוד רק מפסיק להשתמש בטבלאות האלה: `users`, `subscription_plans`, `subscriptions`, `usage_stats`, `invoices`, `payment_history`, `landing_pages`, `landing_sections`, `landing_images`, `commission_rates`. לבדוק קודם שמערכת Hostly החדשה לא משתמשת באותו פרויקט Supabase. אם היא משתמשת, לא מוחקים, רק מפסיקים להשתמש.

**מה נשאר:** דף הבית וכל הקומפוננטות שלו, זרימת ההזמנה והתשלום (`api/public/*`, `api/cardcom/webhook`), ה-webhook של Beds24, הודעות וואטסאפ, Invoice4U, סנכרון הביקורות (`api/cron/sync-reviews`, `lib/reviews`, `lib/bookings`), ‏`hotel-feed`, ‏`ical`, ‏sitemap ו-robots. הטבלאות שנשארות ב-Supabase: `pending_bookings`, `payment_audit_logs`, `reviews`, `bookings`, `notifications_log`.

**אחרי השלב הזה:** ניהול ביקורות ידני (תיקון שמות) כבר לא זמין בממשק. אם צריך, עושים את זה ישירות ב-Supabase.

**מה עוד נעשה בשלב 2:**
- **redirects:** עברו מ-middleware ל-`redirects()` ב-`next.config.ts`. אין יותר middleware או proxy, ואזהרת ה-build נעלמה.
- **viewport:** ‏`themeColor`/`viewport` עברו ל-`export const viewport`. הוסרה גם החסימה של הגדלת התצוגה בנייד (`userScalable: false`), שפגעה בנגישות.
- **PWA:** ה-service worker הישן של ה-PWA נרשם אצל כל מבקר. במקומו יש עכשיו `public/sw.js` שמבטל את עצמו ומנקה את ה-cache. אפשר למחוק אותו בעוד כמה חודשים.
- **webhook של Beds24:** מטפל רק בנכס 306559 (הזמנות של נכסים אחרים מתועדות בלוג ולא מטופלות). טלפון הבעלים נלקח מ-`OWNER_WHATSAPP_NUMBER`.
- **תלויות:** הוסרו `next-auth`, ‏`bcryptjs` ו-`@types/bcryptjs`.

## שלב 3: מהירות

- [ ] כיווץ תמונות: יש היום כ-109MB ב-`public/photos` וב-`src/assets/photos`, וחלקן מעל 1MB. המטרה היא WebP במשקל 150–300KB לתמונה, בתיקייה אחת בלי כפילויות.
- [ ] `next/image` בכל מקום, כולל `ReviewsCarousel`, שעדיין משתמש ב-`<img>`, ועם טעינה עצלה מתחת לקפל
- [ ] פונטים: היום נטענים 3 (Open Sans, ‏Poppins, ‏Rubik). להשאיר רק את מה שבשימוש, כנראה Rubik.
- [ ] להחליף או להסיר את isotope, ‏glightbox, ‏imagesloaded ו-react-typed אם אפשר
- [ ] מדידת Lighthouse חוזרת

## שלב 4: יותר הזמנות ישירות

- [ ] **SEO:** כרגע התיאור ב-`layout.tsx` הוא "מערכת ניהול אירוח", וזה מה ש-Google מציג. צריך לכתוב title ו-description שיווקיים, ולבדוק את ה-structured data, ה-sitemap וה-Google Hotels feed.
- [ ] **זרימת ההזמנה:** פירוק `BookingCalendar.tsx` (1,467 שורות) לקומפוננטות, כפתור "הזמינו" בולט וזמין לאורך כל הדף, ושלבים ברורים מבחירת התאריכים ועד התשלום.
- [ ] **אמון:** דירוג ממוצע מ-Airbnb ומ-Booking בראש הדף, מדיניות ביטולים, שאלות נפוצות ו"מה כלול".
- [ ] **מדידה:** אירועי GA4 (בחירת תאריכים, `begin_checkout`, `purchase`), כדי לראות איפה אורחים נוטשים.

## שלב 5: עיצוב מחודש

- [ ] 2–3 כיווני עיצוב (צבעים, טיפוגרפיה, מבנה דף הבית) להצגה ולבחירה, לפני שנוגעים בקוד
- [ ] מערכת עיצוב: משתני SCSS (צבעים, מרווחים, טיפוגרפיה) במקום מאות inline styles
- [ ] יישום הדרגתי: סקשן אחרי סקשן, קודם לנייד

---

## שאלות פתוחות

1. ~~**Supabase:** מערכת Hostly החדשה משתמשת באותו פרויקט?~~ לפי הגיבוי, כנראה שכן. לא מוחקים טבלאות. (כדאי לאשר)
2. **Vercel:** הדומיין hostly.co.il עדיין מחובר לפרויקט ב-Vercel? אם כן, צריך להסיר אותו שם.
3. **צילומים:** יש תמונות חדשות של הצימר, או שעובדים עם הקיימות?

**נסגרו:** hostly.co.il והדשבורד. שניהם יוצאים, ראו "החלטות".

## יומן

| תאריך | מה נעשה |
|---|---|
| 21.12.2026 | נכתבה התוכנית והתקבלו ההחלטות שלמעלה |
| 21.12.2026 | הובהר: Hostly עבר למערכת נפרדת. שלב 2 הורחב, וגם הדשבורד, האדמין וההתחברות יוצאים. |
| 21.12.2026 | שלב 0: מדידות Lighthouse וגיבוי Supabase. התגלו מפתחות חשופים בריפו הציבורי. הוחלט להחליף את המפתחות אחרי שלב 1, ולהפוך את הריפו ל-Private בלי לשכתב את ההיסטוריה. |
| 21.12.2026 | שלב 1: הניקוי הושלם ב-branch `refresh/phase-0-1-cleanup` וה-build עובר. |
| 21.12.2026 | PR #3 נפתח ומוזג ל-`main`. האתר החי נבדק: דף הבית, redirects, sitemap, ‏hotel-feed וחישוב המחיר עובדים. בדיקת תשלום של ₪1 עדיין לא נעשתה (קוד התשלום לא השתנה). |
| 21.12.2026 | שלב 2: Hostly הוסר (דשבורד, אדמין, התחברות, דפי נחיתה, PWA, middleware). הוחלט שה-webhook של Beds24 יתעלם מנכסים אחרים. ה-build נקי, בלי אזהרות. ממתין לאישור ש-`OWNER_WHATSAPP_NUMBER` מוגדר ב-Vercel. |
| 24.12.2026 | ניקוי שאריות התבנית שנותרו אחרי שלב 1: עיצובים לא בשימוש (`_blog`, `_client`, `_instagram`, `_footer`, `_contact` וחלקים מהשאר), 4 קומפוננטות מתות, תמונת תבנית ו-`lucide-react`. הגלריה מציגה רק שמות בעברית, תיאור האתר כבר לא "מערכת ניהול אירוח", ו-`robots.txt` לא חוסם יותר את כתובות התבנית, כדי ש-Google יראה את ה-301. |
