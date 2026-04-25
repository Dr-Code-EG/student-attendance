# حاضِر · Hadir — QR Student Attendance SaaS

نظام SaaS متعدد المؤسسات لتسجيل حضور الطلاب عبر QR Code يتغيّر تلقائياً كل **30 ثانية**، مع لوحات تحكم للأدمن، المشرفين، المعلمين والطلاب، إحصائيات لكل معلم، وتسجيل دخول بالبريد الإلكتروني.  
يعمل بالكامل على **Vercel** (Postgres + Next.js) بدون أي بنية تحتية خارجية.

A multi-tenant SaaS for student attendance via QR codes that rotate every 30 seconds. Built fully on Vercel-native services.

---

## ✨ المميزات / Features

- **QR دوّار آمن**: HMAC-SHA256 + نافذة 30 ثانية + تسامح ±1 نافذة لتعويض الفرق الزمني.
- **أدوار**: `admin`, `supervisor`, `teacher`, `student`.
- **تسجيل دخول بالبريد**: NextAuth + bcrypt.
- **انضمام الطالب**: عبر القسم/الفرقة، أو بكود مادة مباشر.
- **لوحة المعلم Live**: شاشة QR كبيرة + عدّاد + قائمة حاضرين تتحدث كل 4 ثوانٍ.
- **لوحة الأدمن**: إدارة المستخدمين، الأقسام، الفرق، المواد + تقارير للمعلمين.
- **إحصائيات لكل معلم**: نسبة الحضور لكل مادة + Export CSV.
- **RTL + عربي**: بـ Tailwind + Cairo font.
- **Multi-tenant**: كل مؤسسة معزولة عن الأخرى عبر `org_id`.

## 🛠️ Stack

- [Next.js 14](https://nextjs.org/) (App Router) + TypeScript
- [Drizzle ORM](https://orm.drizzle.team/) + Postgres
- [@vercel/postgres](https://vercel.com/docs/storage/vercel-postgres) (Neon serverless on Vercel)
- [NextAuth v4](https://next-auth.js.org/) (Credentials provider)
- [Tailwind CSS](https://tailwindcss.com/) + Cairo font
- [qrcode](https://www.npmjs.com/package/qrcode) (server) + [html5-qrcode](https://www.npmjs.com/package/html5-qrcode) (client camera)

---

## 🚀 النشر على Vercel

1. **Fork / Push** هذا الريبو إلى حسابك.
2. ادخل على Vercel → **Add New… → Project** واختر الريبو.
3. اضغط **Deploy** (هيفشل أول build لأنه محتاج DB — عادي).
4. من تبويب **Storage** في المشروع: **Create → Postgres** → اربطه بنفس المشروع. هتتولّد متغيرات `POSTGRES_URL` تلقائياً.
5. أضف هذه الـ Environment Variables يدوياً:
   - `NEXTAUTH_SECRET` = ناتج `openssl rand -base64 32`
   - `NEXTAUTH_URL` = رابط النشر (مثال: `https://qr-student-attendance.vercel.app`)
6. شغّل **Redeploy** من تبويب Deployments.
7. شغّل migrations عبر:
   ```bash
   # محلياً مع نفس POSTGRES_URL
   pnpm db:push
   # أو ولّد ملفات migration:
   pnpm db:generate && pnpm db:migrate
   ```
8. (اختياري) شغّل seed لإنشاء بيانات تجريبية:
   ```bash
   pnpm db:seed
   ```

أول حساب يتم إنشاؤه باسم مؤسسة جديدة يصبح **أدمن** لها تلقائياً.

---

## 💻 التطوير المحلي

```bash
pnpm install
cp .env.example .env.local
# عدّل POSTGRES_URL ليشير لقاعدة بيانات محلية أو Neon/Vercel
openssl rand -base64 32  # ضع الناتج في NEXTAUTH_SECRET

pnpm db:push
pnpm db:seed     # اختياري
pnpm dev
```

افتح http://localhost:3000

### Demo accounts (بعد seed)

| Email                | Password      | Role    |
|----------------------|---------------|---------|
| admin@demo.local     | Admin@1234    | admin   |
| teacher@demo.local   | Teacher@1234  | teacher |
| student1@demo.local  | Student@1234  | student |
| student2@demo.local  | Student@1234  | student |

كود مادة تجريبية: **`CS101`**

---

## 🔐 آلية QR الدوّار

عند بدء المحاضرة:
1. يُنشأ `secret` عشوائي 32-byte ويُحفظ في `lectures.secret`.
2. كل 30 ثانية: `token = HMAC_SHA256(secret, lectureId + window).slice(0,16)` حيث `window = floor(now/30)`.
3. شاشة المعلم تطلب `/api/lectures/:id/qr` كل 30 ثانية وتعرض `https://<app>/scan?l=<id>&t=<token>`.
4. الطالب يمسح → الجهاز يفتح الرابط → يتم استدعاء `/api/qr/validate` الذي:
   - يتحقق أن الطالب مسجّل دخول وفي نفس المؤسسة.
   - يعيد حساب HMAC للنوافذ الحالية ± 1 ويقارن بـ `timingSafeEqual`.
   - يضمن أن المحاضرة `active` وضمن نافذتها الزمنية.
   - يضمن أن الطالب مسجّل في المادة (enrolled).
   - يكتب في `attendance` مع UNIQUE على `(lecture_id, student_id)`.
5. حالة `late` لو مرّ أكثر من `lateAfterSeconds` (افتراضي 10 دقائق) من بدء المحاضرة.

---

## 📂 هيكل المشروع

```
app/
  (auth)        login, register
  scan          صفحة المسح للطلاب (تستقبل ?l=&t=)
  student/      لوحة الطالب
  teacher/      لوحة المعلم
  admin/        لوحة الأدمن
  supervisor/   لوحة المشرف
  api/          REST endpoints
lib/
  db/           Drizzle schema + client
  auth.ts       NextAuth config
  qr.ts         HMAC rotating logic
  server-auth.ts helpers لتحقق الأدوار
components/     UI shared
drizzle/        migrations المُولّدة
scripts/seed.ts بيانات تجريبية
middleware.ts   حماية المسارات
```

---

## 🧪 الاختبار اليدوي السريع

1. سجّل كأدمن (المؤسسة الأولى).
2. من لوحة الأدمن → غيّر دور حساب آخر إلى `teacher`.
3. ادخل بحساب المعلم → أنشئ مادة بكود مثل `MATH101`.
4. أنشئ محاضرة جديدة → افتحها → اضغط **بدء المحاضرة**.
5. سجّل طالب جديد → الانضمام بكود `MATH101`.
6. من جهاز ثاني (أو نفس الشاشة) افتح `/student/scan` وامسح QR من شاشة المعلم.
7. لازم يظهر تأكيد الحضور وتحديث القائمة في شاشة المعلم.

---

## 📜 License

MIT
