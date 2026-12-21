# הקמה ופיתוח מקומי

## דרישות
- Node.js 20 ומעלה (נבדק על 24)
- npm (lockfile: `package-lock.json`)

## הרצה
```bash
npm install
cp .env.example .env.local   # למלא ערכים, ראו למטה
npm run dev                  # http://localhost:3000
npm run build                # הבדיקה העיקרית לפני merge (אין טסטים)
```

## משתני סביבה
הרשימה המלאה, עם הסבר לכל משתנה, נמצאת ב-`.env.example`. את אותם ערכים מגדירים גם ב-Vercel. **לא שומרים ערכים אמיתיים באף קובץ שנכנס ל-git.**

| קבוצה | חובה | הערות |
|---|---|---|
| Beds24 | כן | `BEDS24_REFRESH_TOKEN` הוא העיקר. ראו [INTEGRATIONS.md](INTEGRATIONS.md#beds24) |
| Supabase | כן | `SUPABASE_SERVICE_ROLE_KEY` נותן גישה מלאה למסד הנתונים, ומשמש רק בשרת |
| Cardcom | כן | בלי זה אין תשלום |
| Invoice4U | כן בפרודקשן | `INVOICE4U_SKIP=true` לבדיקות מקומיות |
| WhatsApp (Whapi) | מומלץ | בלי `WHAPI_TOKEN` נעשה שימוש ב-mock (רק לוג) |
| Google Places + `CRON_SECRET` | מומלץ | לסנכרון הביקורות היומי |

## מצבי בדיקה
| מצב | איך | מה קורה |
|---|---|---|
| Mock מלא | `CARDCOM_MOCK_MODE=true` (מקומי בלבד) | בלי Cardcom: ההזמנה מסומנת כשולמה מיד |
| תשלום של ₪1 | `?test=<CARDCOM_TEST_TOKEN>` בכתובת האתר | חיוב אמיתי של ₪1 שעובר בכל הזרימה (קבלה, Beds24, וואטסאפ) |
| בלי קבלה | `INVOICE4U_SKIP=true` | מדלג על Invoice4U |
| בלי וואטסאפ | `WHATSAPP_PROVIDER=mock` | ההודעות נרשמות רק בלוג |

נקודות בדיקה נוספות (מוגנות בטוקן הבדיקה): `/api/test/whatsapp`, `/api/test/invoice4u`.

## מעקב אחרי תשלומים
כל שלב בזרימת התשלום נרשם בטבלה `payment_audit_logs` ב-Supabase:
```sql
select created_at, stage, status, message
from payment_audit_logs
order by created_at desc
limit 50;
```
