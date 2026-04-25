import { requireRole } from "@/lib/server-auth";
import { db, schema } from "@/lib/db";
import { eq, sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

export default async function StudentCoursesPage() {
  const user = await requireRole("student", "admin");

  const rows = await db
    .select({
      courseId: schema.courses.id,
      courseName: schema.courses.name,
      courseCode: schema.courses.code,
      teacherName: schema.users.name,
      lectureCount: sql<number>`(select count(*) from ${schema.lectures} where ${schema.lectures.courseId} = ${schema.courses.id})`,
      attendedCount: sql<number>`(
        select count(*) from ${schema.attendance} a
        join ${schema.lectures} l on l.id = a.lecture_id
        where l.course_id = ${schema.courses.id} and a.student_id = ${user.id}
      )`,
    })
    .from(schema.enrollments)
    .innerJoin(schema.courses, eq(schema.courses.id, schema.enrollments.courseId))
    .innerJoin(schema.users, eq(schema.users.id, schema.courses.teacherId))
    .where(eq(schema.enrollments.studentId, user.id));

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">موادي</h1>
      {rows.length === 0 ? (
        <div className="card text-slate-500">لا توجد مواد بعد.</div>
      ) : (
        <div className="grid gap-3">
          {rows.map((r) => {
            const total = Number(r.lectureCount ?? 0);
            const attended = Number(r.attendedCount ?? 0);
            const pct = total ? Math.round((attended / total) * 100) : 0;
            return (
              <div key={r.courseId} className="card">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-bold">{r.courseName}</div>
                    <div className="text-xs text-slate-500">
                      كود: {r.courseCode} · معلم: {r.teacherName}
                    </div>
                  </div>
                  <div className="text-left">
                    <div className="text-2xl font-extrabold">{pct}%</div>
                    <div className="text-xs text-slate-500">
                      {attended}/{total} محاضرة
                    </div>
                  </div>
                </div>
                <div className="mt-3 h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-sky-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
