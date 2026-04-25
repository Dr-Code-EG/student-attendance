"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Department = { id: string; name: string };
type Group = { id: string; departmentId: string; name: string; year: number };

export function DepartmentsManager({
  departments,
  groups,
}: {
  departments: Department[];
  groups: Group[];
}) {
  const router = useRouter();
  const [deptName, setDeptName] = useState("");
  const [grpForms, setGrpForms] = useState<Record<string, { name: string; year: number }>>({});
  const [busy, setBusy] = useState(false);

  async function addDept(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    await fetch("/api/departments", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: deptName }),
    });
    setBusy(false);
    setDeptName("");
    router.refresh();
  }

  async function addGroup(deptId: string) {
    const f = grpForms[deptId] ?? { name: "", year: 1 };
    if (!f.name) return;
    setBusy(true);
    await fetch("/api/groups", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        departmentId: deptId,
        name: f.name,
        year: f.year,
      }),
    });
    setBusy(false);
    setGrpForms({ ...grpForms, [deptId]: { name: "", year: 1 } });
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <div className="card">
        <form onSubmit={addDept} className="flex gap-2">
          <input
            required
            className="input"
            value={deptName}
            onChange={(e) => setDeptName(e.target.value)}
            placeholder="اسم القسم (مثال: علوم الحاسب)"
          />
          <button className="btn-primary whitespace-nowrap" disabled={busy}>
            إضافة قسم
          </button>
        </form>
      </div>

      {departments.length === 0 && (
        <div className="card text-slate-500 text-sm">
          لا توجد أقسام بعد.
        </div>
      )}

      {departments.map((d) => {
        const dgs = groups.filter((g) => g.departmentId === d.id);
        const f = grpForms[d.id] ?? { name: "", year: 1 };
        return (
          <div key={d.id} className="card">
            <div className="font-bold mb-2">{d.name}</div>
            <ul className="divide-y mb-3 text-sm">
              {dgs.length === 0 && (
                <li className="text-slate-500 text-xs">لا توجد فرق بعد.</li>
              )}
              {dgs.map((g) => (
                <li key={g.id} className="py-2 flex justify-between">
                  <span>{g.name}</span>
                  <span className="text-slate-500">سنة {g.year}</span>
                </li>
              ))}
            </ul>
            <div className="flex gap-2">
              <input
                className="input"
                placeholder="اسم الفرقة (مثال: مجموعة A)"
                value={f.name}
                onChange={(e) =>
                  setGrpForms({
                    ...grpForms,
                    [d.id]: { ...f, name: e.target.value },
                  })
                }
              />
              <input
                type="number"
                min={1}
                max={10}
                className="input w-24"
                value={f.year}
                onChange={(e) =>
                  setGrpForms({
                    ...grpForms,
                    [d.id]: { ...f, year: Number(e.target.value) },
                  })
                }
              />
              <button
                className="btn-secondary whitespace-nowrap"
                onClick={() => addGroup(d.id)}
                disabled={busy}
              >
                إضافة فرقة
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
