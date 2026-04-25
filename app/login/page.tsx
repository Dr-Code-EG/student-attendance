"use client";

import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Suspense, useState } from "react";

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="p-6 text-center">…</div>}>
      <LoginInner />
    </Suspense>
  );
}

function LoginInner() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
    setLoading(false);
    if (res?.error) {
      setErr("بيانات الدخول غير صحيحة");
      return;
    }
    const from = params.get("from") || "/dashboard";
    router.push(from);
    router.refresh();
  }

  return (
    <main className="min-h-screen grid place-items-center px-6 py-10">
      <div className="card w-full max-w-md">
        <h1 className="text-2xl font-bold mb-1">تسجيل الدخول</h1>
        <p className="text-slate-500 text-sm mb-6">ادخل بريدك وكلمة السر</p>
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="label">البريد الإلكتروني</label>
            <input
              type="email"
              required
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              autoComplete="email"
              dir="ltr"
            />
          </div>
          <div>
            <label className="label">كلمة المرور</label>
            <input
              type="password"
              required
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              dir="ltr"
            />
          </div>
          {err && (
            <div className="rounded-lg bg-rose-50 text-rose-700 text-sm p-3">
              {err}
            </div>
          )}
          <button className="btn-primary w-full" disabled={loading}>
            {loading ? "جارٍ الدخول..." : "دخول"}
          </button>
        </form>
        <p className="text-sm text-slate-600 mt-5 text-center">
          ليس لديك حساب؟{" "}
          <Link href="/register" className="text-sky-700 font-medium">
            إنشاء حساب جديد
          </Link>
        </p>
      </div>
    </main>
  );
}
