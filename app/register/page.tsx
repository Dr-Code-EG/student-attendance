"use client";

import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState } from "react";

type Role = "student" | "teacher";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [orgName, setOrgName] = useState("");
  const [role, setRole] = useState<Role>("student");
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name, email, password, orgName, role }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErr(data.error || "تعذّر إنشاء الحساب");
        setLoading(false);
        return;
      }
      const sign = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });
      setLoading(false);
      if (sign?.error) {
        setErr("تم إنشاء الحساب لكن فشل تسجيل الدخول، حاول من صفحة الدخول.");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setLoading(false);
      setErr("حدث خطأ غير متوقع");
    }
  }

  return (
    <main className="min-h-screen grid place-items-center px-6 py-10">
      <div className="card w-full max-w-lg">
        <h1 className="text-2xl font-bold mb-1">إنشاء حساب جديد</h1>
        <p className="text-slate-500 text-sm mb-6">
          أنشئ مؤسسة جديدة كمسؤول، أو انضم كطالب/معلم لمؤسسة موجودة عبر اسمها.
        </p>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setRole("student")}
              className={`rounded-lg border p-3 text-sm font-medium ${
                role === "student"
                  ? "border-sky-500 bg-sky-50 text-sky-700"
                  : "border-slate-200 bg-white"
              }`}
            >
              طالب
            </button>
            <button
              type="button"
              onClick={() => setRole("teacher")}
              className={`rounded-lg border p-3 text-sm font-medium ${
                role === "teacher"
                  ? "border-sky-500 bg-sky-50 text-sky-700"
                  : "border-slate-200 bg-white"
              }`}
            >
              معلم
            </button>
          </div>

          <div>
            <label className="label">الاسم الكامل</label>
            <input
              required
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div>
            <label className="label">البريد الإلكتروني</label>
            <input
              type="email"
              required
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              dir="ltr"
            />
          </div>
          <div>
            <label className="label">كلمة المرور (٨ أحرف على الأقل)</label>
            <input
              type="password"
              required
              minLength={8}
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              dir="ltr"
            />
          </div>
          <div>
            <label className="label">
              اسم المؤسسة / الجامعة / المدرسة
            </label>
            <input
              required
              className="input"
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              placeholder="مثال: جامعة القاهرة"
            />
            <p className="text-xs text-slate-500 mt-1">
              لو ده أول حساب باسم المؤسسة، هتتعمل تلقائياً وأنت تكون أدمن لها.
            </p>
          </div>

          {err && (
            <div className="rounded-lg bg-rose-50 text-rose-700 text-sm p-3">
              {err}
            </div>
          )}
          <button className="btn-primary w-full" disabled={loading}>
            {loading ? "جارٍ الإنشاء..." : "إنشاء الحساب"}
          </button>
        </form>
        <p className="text-sm text-slate-600 mt-5 text-center">
          عندك حساب؟{" "}
          <Link href="/login" className="text-sky-700 font-medium">
            تسجيل الدخول
          </Link>
        </p>
      </div>
    </main>
  );
}
