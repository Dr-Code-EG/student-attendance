"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function CreateCourseForm() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    const res = await fetch("/api/courses", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ code: code.trim().toUpperCase(), name }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) return setErr(data.error || "تعذّر الإنشاء");
    setCode("");
    setName("");
    router.refresh();
  }

  return (
    <div className="card">
      <h2 className="font-bold mb-3">إنشاء مادة جديدة</h2>
      <form onSubmit={onSubmit} className="grid md:grid-cols-3 gap-3">
        <input
          required
          className="input"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="كود المادة (مثال: CS101)"
          dir="ltr"
        />
        <input
          required
          className="input md:col-span-1"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="اسم المادة"
        />
        <button className="btn-primary" disabled={loading}>
          {loading ? "..." : "إنشاء"}
        </button>
      </form>
      {err && (
        <div className="mt-3 rounded-lg bg-rose-50 text-rose-700 p-2 text-sm">
          {err}
        </div>
      )}
      <p className="text-xs text-slate-500 mt-2">
        كود المادة فريد داخل مؤسستك ويُستخدم من الطلاب للانضمام.
      </p>
    </div>
  );
}
