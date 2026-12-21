# איפה עצרנו

> הקובץ הזה מיועד להמשך עבודה ממחשב או סשן אחר. מעדכנים אותו בסוף כל יום עבודה.
> **עודכן:** 21.12.2026 בלילה

## המצב עכשיו

- **שלבים 0–1 הושלמו** (PR #3 מוזג).
- **שלב 2 (הסרת Hostly) מוכן ב-PR #4** (branch `refresh/phase-2-remove-hostly`), ‏**עדיין לא מוזג.** ה-build ב-Vercel הצליח, ונבדק מקומית.
  ב-branch הזה נמצאים גם העדכונים של `docs/REFRESH_PLAN.md` ושל `CLAUDE.md` לשלב 2. עד ה-merge, `main` עדיין מראה ששלב 2 לא התחיל.
  https://github.com/link-in/mountain-view-dafna.co.il/pull/4

## הצעד הבא

1. **לאשר ש-`OWNER_WHATSAPP_NUMBER` מוגדר ב-Vercel (Production)**, בפורמט `9725XXXXXXXX`. אחרי שלב 2, ה-webhook של Beds24 לוקח ממנו את טלפון הבעלים. אם הוא חסר, ההודעות לבעלים על הזמנות מ-Airbnb ומ-Booking ייפסקו.
2. אחר כך **למזג את PR #4**, ולבדוק את האתר החי (דף הבית, redirects, חישוב מחיר).
3. **להחליף את המפתחות שדלפו** (ראו סעיף "אבטחה" ב-`REFRESH_PLAN.md`). זה דחוף.
4. **להפוך את הריפו ל-Private** ב-GitHub.
5. אם hostly.co.il עדיין מחובר לפרויקט ב-Vercel, להסיר אותו (Settings → Domains).
6. **שלב 3: מהירות.** כיווץ התמונות הוא השיפור הגדול: ב-LCP בנייד לוקח 55 שניות עד שהתמונה הראשית מופיעה.

## שאלות פתוחות
- יש צילומים חדשים של הצימר? (רלוונטי לשלבים 3 ו-5)

## הגדרת מחשב חדש

```bash
git clone https://github.com/link-in/mountain-view-dafna.co.il.git   # או git pull אם כבר קיים
cd mountain-view-dafna.co.il
npm install
```

**`.env.local`:** הקובץ לא ב-git, ובצדק. שתי דרכים להשיג אותו:
- **מ-Vercel (מומלץ):** `npx vercel login`, אחר כך `npx vercel link`, ואז `npx vercel env pull .env.local`. זה מושך את משתני סביבת Development. מה שחסר שם, מעתיקים מ-Production בדשבורד.
- **להעתיק את הקובץ מהמחשב בבית** בדרך פרטית (מנהל סיסמאות, USB). לא במייל ולא בצ'אט.

אחרי החלפת המפתחות צריך לעדכן את `.env.local` בכל המחשבים.

**מה נשאר רק במחשב בבית (בכוונה, לא ב-git):**
- הגיבוי של Supabase, כי יש בו פרטי אורחים
- דוחות Lighthouse המלאים (התוצאות עצמן רשומות ב-`REFRESH_PLAN.md`)
