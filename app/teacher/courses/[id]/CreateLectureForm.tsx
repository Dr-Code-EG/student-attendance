"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function CreateLectureForm({ courseId }: { courseId: string }) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    const res = await fetch("/api/lectures", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        courseId,
        title,
        scheduledAt: scheduledAt || null,
      }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) return setErr(data.error || "فشل");
    setTitle("");
    setScheduledAt("");
    router.refresh();
  }

  return (
    <div className="card">
      <h2 className="font-bold mb-3">إنشاء محاضرة جديدة</h2>
      <form onSubmit={onSubmit} className="grid md:grid-cols-3 gap-3">
        <input
          required
          className="input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="عنوان المحاضرة"
        />
        <input
          type="datetime-local"
          className="input"
          value={scheduledAt}
          onChange={(e) => setScheduledAt(e.target.value)}
          dir="ltr"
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
    </div>
  );
}
