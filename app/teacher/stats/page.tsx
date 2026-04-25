import Link from "next/link";
import { requireRole } from "@/lib/server-auth";
import { db, schema } from "@/lib/db";
import { eq, sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

export default async function TeacherStats() {
  const user = await requireRole("teacher", "admin");

  const courses = await db
    .select({
      id: schema.courses.id,
      name: schema.courses.name,
      code: schema.courses.code,
      students: sql<number>`(select count(*) from ${schema.enrollments} e where e.course_id = ${schema.courses.id})`,
      lectures: sql<number>`(select count(*) from ${schema.lectures} l where l.course_id = ${schema.courses.id})`,
      totalAttendance: sql<number>`(
        select count(*) from ${schema.attendance} a
        join ${schema.lectures} l on l.id = a.lecture_id
        where l.course_id = ${schema.courses.id}
      )`,
    })
    .from(schema.courses)
    .where(
      user.role === "admin"
        ? eq(schema.courses.orgId, user.orgId)
        : eq(schema.courses.teacherId, user.id)
    );

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">إحصائيات</h1>
      <div className="grid gap-3">
        {courses.map((c) => {
          const expected =
            Number(c.students) * Number(c.lectures) || 0;
          const got = Number(c.totalAttendance) || 0;
          const pct = expected ? Math.round((got / expected) * 100) : 0;
          return (
            <div key={c.id} className="card">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-bold">{c.name}</div>
                  <div className="text-xs text-slate-500">
                    كود: {c.code} · {Number(c.students)} طالب ·{" "}
                    {Number(c.lectures)} محاضرة
                  </div>
                </div>
                <div className="text-left">
                  <div className="text-2xl font-extrabold">{pct}%</div>
                  <div className="text-xs text-slate-500">معدل الحضور</div>
                </div>
              </div>
              <div className="mt-3 h-2 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-emerald-500"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <div className="mt-3 flex gap-3 text-sm">
                <Link
                  href={`/teacher/courses/${c.id}`}
                  className="text-sky-700"
                >
                  تفاصيل المادة
                </Link>
                <a
                  href={`/api/courses/${c.id}/export`}
                  className="text-slate-600"
                >
                  تصدير CSV
                </a>
              </div>
            </div>
          );
        })}
        {courses.length === 0 && (
          <div className="card text-slate-500 text-sm">لا توجد مواد بعد.</div>
        )}
      </div>
    </div>
  );
}
