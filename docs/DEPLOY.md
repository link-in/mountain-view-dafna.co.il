# פריסה (Vercel)

- **פרודקשן:** כל push ל-`main` עולה אוטומטית ל-mountain-view-dafna.co.il.
- **Preview:** לכל branch ו-PR נוצרת כתובת preview משלו. היא מוגנת בהתחברות של Vercel (SSO), ולכן נפתחת רק כשמחוברים לחשבון. לבדיקה אוטומטית: `npm run build`, ואז `npx next start -p 3005` מקומית.
- **משתני סביבה:** Vercel → Project → Settings → Environment Variables. אותם מפתחות כמו ב-`.env.example`. אחרי שינוי משתנה צריך לעשות Redeploy.
- **Cron:** `vercel.json` מריץ את `/api/cron/sync-reviews` כל יום ב-02:00 UTC. Vercel שולח את `CRON_SECRET` בכותרת `Authorization: Bearer`.

## לפני merge ל-main
1. `npm run build` עובר.
2. ב-preview: הזמנה עם `?test=<CARDCOM_TEST_TOKEN>` (₪1).
3. מוודאים שהכול הגיע: תשלום ב-Cardcom, קבלה ב-Invoice4U, הזמנה ב-Beds24, וואטסאפ לאורח ולבעלים.
4. ב-`payment_audit_logs` אין שלב עם `status = error`.

> כתובות החזרה וה-webhook של Cardcom נבנות מ-`NEXT_PUBLIC_SITE_URL`. ב-preview הן עדיין מפנות לפרודקשן, אלא אם משנים את המשתנה לסביבת ה-Preview.

## לוגים
Vercel → Project → Logs (אפשר לסנן לפי נתיב, למשל `/api/cardcom/webhook`). כל אחת מהזרימות כותבת ללוג עם אימוג'י בתחילת השורה (✅ ❌ 📩), כדי שיהיה קל לחפש.
