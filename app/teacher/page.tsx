import Link from "next/link";
import { requireRole } from "@/lib/server-auth";
import { db, schema } from "@/lib/db";
import { eq, sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

export default async function TeacherHome() {
  const user = await requireRole("teacher", "admin");

  const courses = await db
    .select({
      id: schema.courses.id,
      name: schema.courses.name,
      code: schema.courses.code,
      students: sql<number>`(select count(*) from ${schema.enrollments} e where e.course_id = ${schema.courses.id})`,
      lectures: sql<number>`(select count(*) from ${schema.lectures} l where l.course_id = ${schema.courses.id})`,
    })
    .from(schema.courses)
    .where(eq(schema.courses.teacherId, user.id));

  const total = courses.length;
  const totalStudents = courses.reduce((s, c) => s + Number(c.students), 0);
  const totalLectures = courses.reduce((s, c) => s + Number(c.lectures), 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">لوحة المعلم</h1>
        <Link href="/teacher/courses" className="btn-primary">
          إدارة المواد
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <Stat label="عدد المواد" value={total} />
        <Stat label="إجمالي الطلاب" value={totalStudents} />
        <Stat label="إجمالي المحاضرات" value={totalLectures} />
      </div>

      <div className="card">
        <h2 className="font-bold mb-3">موادك</h2>
        {courses.length === 0 ? (
          <div className="text-slate-500 text-sm">
            لم تنشئ أي مادة بعد.{" "}
            <Link href="/teacher/courses" className="text-sky-700 font-medium">
              أنشئ مادة
            </Link>
          </div>
        ) : (
          <ul className="divide-y">
            {courses.map((c) => (
              <li
                key={c.id}
                className="py-3 flex items-center justify-between"
              >
                <div>
                  <div className="font-medium">{c.name}</div>
                  <div className="text-xs text-slate-500">
                    كود: {c.code} · {Number(c.students)} طالب · {Number(c.lectures)}{" "}
                    محاضرة
                  </div>
                </div>
                <Link
                  href={`/teacher/courses/${c.id}`}
                  className="text-sky-700 text-sm font-medium"
                >
                  فتح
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
