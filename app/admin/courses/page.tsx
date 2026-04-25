import { requireRole } from "@/lib/server-auth";
import { db, schema } from "@/lib/db";
import { eq, sql } from "drizzle-orm";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function AdminCoursesPage() {
  const user = await requireRole("admin");
  const rows = await db
    .select({
      id: schema.courses.id,
      code: schema.courses.code,
      name: schema.courses.name,
      teacherName: schema.users.name,
      students: sql<number>`(select count(*) from ${schema.enrollments} e where e.course_id = ${schema.courses.id})`,
    })
    .from(schema.courses)
    .innerJoin(schema.users, eq(schema.users.id, schema.courses.teacherId))
    .where(eq(schema.courses.orgId, user.orgId));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">المواد</h1>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-slate-500 text-right">
            <tr>
              <th className="py-2">الكود</th>
              <th className="py-2">الاسم</th>
              <th className="py-2">المعلم</th>
              <th className="py-2">عدد الطلاب</th>
              <th className="py-2"></th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {rows.map((c) => (
              <tr key={c.id}>
                <td className="py-2 font-mono">{c.code}</td>
                <td className="py-2 font-medium">{c.name}</td>
                <td className="py-2">{c.teacherName}</td>
                <td className="py-2">{Number(c.students)}</td>
                <td className="py-2 text-left">
                  <Link
                    href={`/teacher/courses/${c.id}`}
                    className="text-sky-700"
                  >
                    فتح
                  </Link>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={5} className="py-4 text-center text-slate-500">
                  لا توجد مواد بعد.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
