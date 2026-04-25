import { requireRole } from "@/lib/server-auth";

export const dynamic = "force-dynamic";

export default async function SupervisorHome() {
  const user = await requireRole("supervisor", "admin");
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">لوحة المشرف</h1>
      <div className="card">
        <p className="text-slate-600">أهلاً، {user.name}.</p>
        <p className="text-slate-500 text-sm mt-2">
          استخدم القائمة لمراجعة التقارير. (يمكن للأدمن منحك صلاحيات أوسع لإدارة
          الطلاب).
        </p>
      </div>
    </div>
  );
}
