"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";

type Result =
  | { ok: true; course: { name: string }; lecture: { title: string }; status: "present" | "late" }
  | { ok: false; error: string };

export default function ScanClient() {
  const params = useSearchParams();
  const router = useRouter();
  const { data: session, status } = useSession();

  const lFromUrl = params.get("l");
  const tFromUrl = params.get("t");

  const [result, setResult] = useState<Result | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (status === "loading") return;
    if (!session?.user) {
      const next = `/scan?${params.toString()}`;
      router.replace(`/login?from=${encodeURIComponent(next)}`);
      return;
    }
    if (lFromUrl && tFromUrl && !result && !submitting) {
      submit(lFromUrl, tFromUrl);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, session, lFromUrl, tFromUrl]);

  async function submit(l: string, t: string) {
    setSubmitting(true);
    const res = await fetch("/api/qr/validate", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ l, t }),
    });
    const data = await res.json();
    setSubmitting(false);
    if (!res.ok) setResult({ ok: false, error: data.error || "فشل" });
    else setResult({ ok: true, ...data });
  }

  if (lFromUrl && tFromUrl) {
    return (
      <main className="min-h-screen grid place-items-center px-6 py-10">
        <div className="card w-full max-w-md text-center">
          <h1 className="text-2xl font-bold mb-3">تسجيل الحضور</h1>
          {submitting && <p className="text-slate-600">جارٍ التحقق من رمز QR…</p>}
          {result?.ok && (
            <div className="space-y-3">
              <div className="text-5xl">✓</div>
              <div className="text-emerald-700 font-bold text-lg">
                تم تسجيل حضورك بنجاح
              </div>
              <div className="text-slate-700">
                <div className="font-medium">{result.course.name}</div>
                <div className="text-sm">{result.lecture.title}</div>
              </div>
              <span
                className={`badge ${
                  result.status === "present"
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-amber-50 text-amber-700"
                }`}
              >
                {result.status === "present" ? "حاضر" : "متأخر"}
              </span>
              <div>
                <Link href="/student" className="btn-primary">
                  العودة للوحة الطالب
                </Link>
              </div>
            </div>
          )}
          {result && !result.ok && (
            <div className="space-y-3">
              <div className="text-5xl">✗</div>
              <div className="text-rose-700 font-bold">{result.error}</div>
              <div className="flex gap-2 justify-center">
                <Link href="/student/scan" className="btn-secondary">
                  المسح مرة أخرى
                </Link>
                <Link href="/student" className="btn-primary">
                  لوحة الطالب
                </Link>
              </div>
            </div>
          )}
        </div>
      </main>
    );
  }

  // No params — redirect to scanner
  return (
    <main className="min-h-screen grid place-items-center px-6 py-10">
      <div className="card w-full max-w-md text-center">
        <h1 className="text-xl font-bold mb-2">يلزم وجود رمز QR</h1>
        <p className="text-slate-600 mb-4">
          هذه الصفحة تُستخدم بعد مسح كود QR من شاشة المعلم.
        </p>
        <Link href="/student/scan" className="btn-primary">
          فتح الكاميرا للمسح
        </Link>
      </div>
    </main>
  );
}
