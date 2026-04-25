"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Department = { id: string; name: string };
type Group = { id: string; name: string; year: number };

export default function JoinPage() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [departments, setDepartments] = useState<Department[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [deptId, setDeptId] = useState("");
  const [groupId, setGroupId] = useState("");

  useEffect(() => {
    fetch("/api/departments")
      .then((r) => r.json())
      .then((d) => setDepartments(d.departments ?? []));
  }, []);

  useEffect(() => {
    if (!deptId) return setGroups([]);
    fetch(`/api/groups?departmentId=${deptId}`)
      .then((r) => r.json())
      .then((d) => setGroups(d.groups ?? []));
  }, [deptId]);

  async function joinByCode(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setMsg(null);
    setLoading(true);
    const res = await fetch("/api/courses/join", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ code: code.trim() }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setErr(data.error || "تعذر الانضمام");
      return;
    }
    setMsg(`تم الانضمام للمادة: ${data.course.name}`);
    setCode("");
    router.refresh();
  }

  async function joinGroup(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setMsg(null);
    if (!groupId) return setErr("اختر فرقة أولاً");
    setLoading(true);
    const res = await fetch("/api/groups/join", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ groupId }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) return setErr(data.error || "تعذّر الانضمام");
    setMsg("تم الانضمام للفرقة بنجاح");
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">الانضمام لمادة / فرقة</h1>

      <div className="card">
        <h2 className="font-bold mb-3">انضمام بكود مادة (Course Code)</h2>
        <form onSubmit={joinByCode} className="flex gap-2">
          <input
            className="input"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="مثال: CS101"
            dir="ltr"
          />
          <button className="btn-primary whitespace-nowrap" disabled={loading}>
            انضمام
          </button>
        </form>
      </div>

      <div className="card">
        <h2 className="font-bold mb-3">اختيار القسم/الفرقة</h2>
        <form onSubmit={joinGroup} className="space-y-3">
          <div>
            <label className="label">القسم</label>
            <select
              className="input"
              value={deptId}
              onChange={(e) => {
                setDeptId(e.target.value);
                setGroupId("");
              }}
            >
              <option value="">— اختر —</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">الفرقة</label>
            <select
              className="input"
              value={groupId}
              onChange={(e) => setGroupId(e.target.value)}
              disabled={!groups.length}
            >
              <option value="">— اختر —</option>
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name} (سنة {g.year})
                </option>
              ))}
            </select>
          </div>
          <button className="btn-primary" disabled={loading}>
            انضمام للفرقة
          </button>
        </form>
      </div>

      {msg && (
        <div className="rounded-lg bg-emerald-50 text-emerald-700 p-3">
          {msg}
        </div>
      )}
      {err && (
        <div className="rounded-lg bg-rose-50 text-rose-700 p-3">{err}</div>
      )}
    </div>
  );
}
