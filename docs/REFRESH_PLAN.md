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
| 0. הכנה | ⬜ לא התחיל | | |
| 1. ניקוי שאריות | ⬜ לא התחיל | | |
| 2. הסרת Hostly | ⬜ לא התחיל | | |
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

## שלב 0: הכנה

- [ ] מדידת Lighthouse של המצב הנוכחי (נייד ומחשב: Performance, SEO, Accessibility) ורישום התוצאות בטבלה למטה
- [ ] גיבוי Supabase (schema ונתונים) לפני כל מחיקה של טבלאות
- [ ] וידוא ש-Vercel מייצר preview לכל PR

| מדד | נייד: לפני | נייד: אחרי | מחשב: לפני | מחשב: אחרי |
|---|---|---|---|---|
| Performance | | | | |
| SEO | | | | |
| Accessibility | | | | |
| LCP | | | | |

## שלב 1: ניקוי שאריות (סיכון נמוך)

- [ ] מחיקת דפי התבנית: `src/app/shop`, `blog`, `portfolio`, `home`, `(pages)` (כ-50 קבצים). **ה-redirects ב-`middleware.ts` נשארים**, כי Google כבר הכיר את הכתובות האלה.
- [ ] מחיקת תמונות ואייקונים של התבנית שלא בשימוש ב-`src/assets/images` (333 קבצים, 15MB)
- [ ] מחיקת `next.config.zip` (440MB, לא ב-git) והסקריפטים החד-פעמיים בתיקייה הראשית (`cleanup-icons.js`, `copy-downloaded-icons.js`, `create-pwa-icons.*`)
- [ ] איחוד 44 קבצי ה-md בתיקייה הראשית לכמה מסמכים עדכניים ב-`docs/` (setup, deploy, integrations). מחיקת הקבצים שלא מעודכנים.
- [ ] מחיקת endpoints מיותרים: `api/public/payment/webhook` (רק רושם לוג), `api/dashboard/reservations`, `api/dashboard/pricing`, `api/webhook-logger`
- [ ] בחירת lockfile אחד ומחיקת השאר (`bun.lock`, ו-`yarn.lock` או `package-lock.json`)
- [ ] עדכון תלויות קטנות: Next 16.1 ל-16.5, ‏supabase-js, ‏next-auth, ‏zod. הקפיצות הגדולות (TypeScript 7, ‏Sass 2, ‏lucide 1.x) נדחות.

## שלב 2: הסרת Hostly

**מה נמחק (כל החלק של Hostly):**
- [ ] הדשבורד: `src/app/dashboard/*`, `api/dashboard/*`, `lib/dashboard/*` (כולל demo mode)
- [ ] האדמין: `src/app/admin/*`, `api/admin/*` (משתמשים, מנויים, עמלות, ביקורות, סנכרון)
- [ ] התחברות: NextAuth (`api/auth/*`, `lib/auth/*`, `src/data/users.json`) והתלויות `next-auth` ו-`bcryptjs`
- [ ] דפי נחיתה: `src/app/[site]`, `src/app/sites`, `api/landing/*`
- [ ] עמלות ומנויים: `api/commission-rates`, `lib/types/commission.ts`, `lib/billing`
- [ ] `middleware.ts`: הטיפול ב-hostly.co.il, ה-rewrite של סאב-דומיינים וההגנה על `/admin`. ה-redirects של דפי התבנית נשארים.
- [ ] מיתוג Hostly: `PWAInstallPrompt` ו-`manifest.json` (לבדוק אם צריך PWA בכלל באתר תדמית), `hostly-logo.png`
- [ ] טוקן Beds24 לכל משתמש: נשאר רק הטוקן מ-env דרך `tokenManager`
- [ ] **webhook של Beds24 (`api/webhook`):** היום הוא מחפש את טלפון הבעלים בטבלת `users`, ויש לו fallback ל-`OWNER_PHONE_NUMBER`. צריך לעבור ל-env בלבד, ולאחד עם `OWNER_WHATSAPP_NUMBER` שבו משתמש ה-webhook של Cardcom.
- [ ] סקריפטים ומסמכים של Hostly: `scripts/generate-demo-password.js`, `scripts/setup-beds24-tokens.js`, ומסמכים כמו `ADMIN_SETUP.md`, `MULTI_TENANT_TOKENS.md`, `ONBOARDING_NEW_CLIENT.md`, `DEMO_MODE_*`, `LANDING_PAGES_SETUP.md`, `BILLING_SETUP.md`
- [ ] טבלאות מיותרות ב-Supabase (רק אחרי גיבוי): `users`, `subscription_plans`, `subscriptions`, `usage_stats`, `invoices`, `payment_history`, `landing_pages`, `landing_sections`, `landing_images`, `commission_rates`. לבדוק קודם שמערכת Hostly החדשה לא משתמשת באותו פרויקט Supabase. אם היא משתמשת, לא מוחקים, רק מפסיקים להשתמש.

**מה נשאר:** דף הבית וכל הקומפוננטות שלו, זרימת ההזמנה והתשלום (`api/public/*`, `api/cardcom/webhook`), ה-webhook של Beds24, הודעות וואטסאפ, Invoice4U, סנכרון הביקורות (`api/cron/sync-reviews`, `lib/reviews`, `lib/bookings`), ‏`hotel-feed`, ‏`ical`, ‏sitemap ו-robots. הטבלאות שנשארות ב-Supabase: `pending_bookings`, `payment_audit_logs`, `reviews`, `bookings`, `notifications_log`.

**אחרי השלב הזה:** ניהול ביקורות ידני (תיקון שמות) כבר לא יהיה זמין בממשק. אם צריך, עושים את זה ישירות ב-Supabase.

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

1. **Supabase:** מערכת Hostly החדשה משתמשת באותו פרויקט Supabase, או בפרויקט משלה? (קובע אם מוחקים טבלאות בשלב 2)
2. **Vercel:** הדומיין hostly.co.il עדיין מחובר לפרויקט ב-Vercel? אם כן, צריך להסיר אותו שם.
3. **צילומים:** יש תמונות חדשות של הצימר, או שעובדים עם הקיימות?

**נסגרו:** hostly.co.il והדשבורד. שניהם יוצאים, ראו "החלטות".

## יומן

| תאריך | מה נעשה |
|---|---|
| 21.12.2026 | נכתבה התוכנית והתקבלו ההחלטות שלמעלה |
| 21.12.2026 | הובהר: Hostly עבר למערכת נפרדת. שלב 2 הורחב, וגם הדשבורד, האדמין וההתחברות יוצאים. |
