import { requireRole } from "@/lib/server-auth";
import { db, schema } from "@/lib/db";
import { eq, sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

export default async function AdminReportsPage() {
  const user = await requireRole("admin");

  const teacherStats = await db
    .select({
      teacherId: schema.users.id,
      teacherName: schema.users.name,
      teacherEmail: schema.users.email,
      coursesCount: sql<number>`(select count(*) from ${schema.courses} c where c.teacher_id = ${schema.users.id})`,
      lecturesCount: sql<number>`(select count(*) from ${schema.lectures} l join ${schema.courses} c on c.id = l.course_id where c.teacher_id = ${schema.users.id})`,
      attendanceCount: sql<number>`(
        select count(*) from ${schema.attendance} a
        join ${schema.lectures} l on l.id = a.lecture_id
        join ${schema.courses} c on c.id = l.course_id
        where c.teacher_id = ${schema.users.id}
      )`,
    })
    .from(schema.users)
    .where(eq(schema.users.orgId, user.orgId));

  const teachers = teacherStats.filter((t) => Number(t.coursesCount) > 0);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">تقارير المعلمين</h1>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-slate-500 text-right">
            <tr>
              <th className="py-2">المعلم</th>
              <th className="py-2">البريد</th>
              <th className="py-2">المواد</th>
              <th className="py-2">المحاضرات</th>
              <th className="py-2">إجمالي الحضور</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {teachers.map((t) => (
              <tr key={t.teacherId}>
                <td className="py-2 font-medium">{t.teacherName}</td>
                <td className="py-2" dir="ltr">
                  {t.teacherEmail}
                </td>
                <td className="py-2">{Number(t.coursesCount)}</td>
                <td className="py-2">{Number(t.lecturesCount)}</td>
                <td className="py-2">{Number(t.attendanceCount)}</td>
              </tr>
            ))}
            {teachers.length === 0 && (
              <tr>
                <td colSpan={5} className="py-4 text-center text-slate-500">
                  لا يوجد معلمون لديهم مواد بعد.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
