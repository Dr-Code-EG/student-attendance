import Link from "next/link";
import { requireRole } from "@/lib/server-auth";
import { db, schema } from "@/lib/db";
import { eq, sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

export default async function StudentHome() {
  const user = await requireRole("student", "admin");

  const enrollments = await db
    .select({
      courseId: schema.courses.id,
      courseName: schema.courses.name,
      courseCode: schema.courses.code,
      teacherName: schema.users.name,
    })
    .from(schema.enrollments)
    .innerJoin(schema.courses, eq(schema.courses.id, schema.enrollments.courseId))
    .innerJoin(schema.users, eq(schema.users.id, schema.courses.teacherId))
    .where(eq(schema.enrollments.studentId, user.id));

  const totalCount = enrollments.length;

  const totalAttended = await db
    .select({ c: sql<number>`count(*)` })
    .from(schema.attendance)
    .where(eq(schema.attendance.studentId, user.id));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">أهلاً، {user.name}</h1>
        <Link href="/student/scan" className="btn-primary">
          مسح QR للحضور
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <Stat label="المواد المسجّل بها" value={totalCount} />
        <Stat label="مرات الحضور" value={Number(totalAttended[0]?.c ?? 0)} />
        <Stat label="الدور" value="طالب" />
      </div>

      <div className="card">
        <h2 className="font-bold mb-3">موادي</h2>
        {enrollments.length === 0 ? (
          <div className="text-slate-500 text-sm">
            لم تنضم لأي مادة بعد.{" "}
            <Link href="/student/join" className="text-sky-700 font-medium">
              انضم بكود مادة
            </Link>
          </div>
        ) : (
          <ul className="divide-y">
            {enrollments.map((e) => (
              <li key={e.courseId} className="py-3 flex items-center justify-between">
                <div>
                  <div className="font-medium">{e.courseName}</div>
                  <div className="text-xs text-slate-500">
                    كود: {e.courseCode} · معلم: {e.teacherName}
                  </div>
                </div>
                <Link
                  href={`/student/courses`}
                  className="text-sky-700 text-sm font-medium"
                >
                  التفاصيل
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="card">
      <div className="text-slate-500 text-xs">{label}</div>
      <div className="text-3xl font-extrabold mt-1">{value}</div>
    </div>
  );
}
