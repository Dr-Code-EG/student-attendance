import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen">
      <header className="border-b bg-white">
        <div className="mx-auto max-w-6xl flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <div className="size-8 rounded-lg bg-sky-600 grid place-items-center text-white font-bold">ح</div>
            <span className="font-bold text-lg">حاضِر · Hadir</span>
          </div>
          <nav className="flex items-center gap-3">
            <Link href="/login" className="btn-secondary">تسجيل الدخول</Link>
            <Link href="/register" className="btn-primary">إنشاء حساب</Link>
          </nav>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-6 py-20">
        <div className="grid md:grid-cols-2 gap-10 items-center">
          <div>
            <h1 className="text-4xl md:text-5xl font-extrabold leading-tight">
              نظام حضور الطلاب بالـ QR <span className="text-sky-600">يتغير كل 30 ثانية</span>
            </h1>
            <p className="mt-5 text-slate-600 text-lg leading-relaxed">
              منصة كاملة للجامعات والمدارس: تسجيل دخول بالإيميل، لوحات تحكم للطلاب والمعلمين والإدارة،
              إحصائيات لكل مدرس، وانضمام بالأقسام أو بكود المادة. مبني على Vercel (Postgres + Next.js).
            </p>
            <div className="mt-8 flex gap-3">
              <Link href="/register" className="btn-primary text-lg">ابدأ الآن مجاناً</Link>
              <Link href="/login" className="btn-secondary text-lg">دخول للحساب</Link>
            </div>
          </div>
          <div className="card">
            <ul className="space-y-3 text-slate-700">
              <li>✓ QR دوّار آمن بـ HMAC كل 30 ثانية</li>
              <li>✓ أدوار: Admin / Supervisor / Teacher / Student</li>
              <li>✓ تسجيل بالإيميل + كلمة سر</li>
              <li>✓ انضمام بالقسم/الفرقة أو بكود مادة</li>
              <li>✓ لوحة معلم Live بالحاضرين</li>
              <li>✓ إحصائيات وتقارير CSV</li>
              <li>✓ يعمل على Vercel — بدون أي بنية تحتية خارجية</li>
            </ul>
          </div>
        </div>
      </section>

      <footer className="border-t bg-white py-6 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} حاضِر · Hadir
      </footer>
    </main>
  );
}
