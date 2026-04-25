"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Row = {
  id: string;
  name: string;
  email: string;
  role: "admin" | "supervisor" | "teacher" | "student";
  createdAt: string | Date;
};

const ROLE_LABEL: Record<Row["role"], string> = {
  admin: "أدمن",
  supervisor: "مشرف",
  teacher: "معلم",
  student: "طالب",
};

export function UsersTable({
  users,
  currentUserId,
}: {
  users: Row[];
  currentUserId: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);

  async function setRole(id: string, role: Row["role"]) {
    setBusy(id);
    await fetch(`/api/admin/users/${id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ role }),
    });
    setBusy(null);
    router.refresh();
  }

  return (
    <div className="card overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="text-slate-500 text-right">
          <tr>
            <th className="py-2">الاسم</th>
            <th className="py-2">البريد</th>
            <th className="py-2">الدور</th>
            <th className="py-2">تاريخ الإنشاء</th>
            <th className="py-2">إجراءات</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {users.map((u) => (
            <tr key={u.id}>
              <td className="py-2 font-medium">{u.name}</td>
              <td className="py-2" dir="ltr">
                {u.email}
              </td>
              <td className="py-2">{ROLE_LABEL[u.role]}</td>
              <td className="py-2">
                {new Date(u.createdAt).toLocaleDateString("ar-EG")}
              </td>
              <td className="py-2">
                {u.id === currentUserId ? (
                  <span className="text-slate-400 text-xs">(أنت)</span>
                ) : (
                  <select
                    className="input !py-1 text-xs"
                    value={u.role}
                    disabled={busy === u.id}
                    onChange={(e) => setRole(u.id, e.target.value as Row["role"])}
                  >
                    <option value="student">طالب</option>
                    <option value="teacher">معلم</option>
                    <option value="supervisor">مشرف</option>
                    <option value="admin">أدمن</option>
                  </select>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
