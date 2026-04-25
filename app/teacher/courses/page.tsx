import Link from "next/link";
import { requireRole } from "@/lib/server-auth";
import { db, schema } from "@/lib/db";
import { eq, sql } from "drizzle-orm";
import { CreateCourseForm } from "./CreateCourseForm";

export const dynamic = "force-dynamic";

export default async function TeacherCoursesPage() {
  const user = await requireRole("teacher", "admin");

  const courses = await db
    .select({
      id: schema.courses.id,
      name: schema.courses.name,
      code: schema.courses.code,
      students: sql<number>`(select count(*) from ${schema.enrollments} e where e.course_id = ${schema.courses.id})`,
    })
    .from(schema.courses)
    .where(eq(schema.courses.teacherId, user.id));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">المواد</h1>
      <CreateCourseForm />
      <div className="card">
        <h2 className="font-bold mb-3">قائمة المواد</h2>
        {courses.length === 0 ? (
          <div className="text-slate-500 text-sm">لا توجد مواد بعد.</div>
        ) : (
          <ul className="divide-y">
            {courses.map((c) => (
              <li key={c.id} className="py-3 flex items-center justify-between">
                <div>
                  <div className="font-medium">{c.name}</div>
                  <div className="text-xs text-slate-500">
                    كود: <span className="font-mono">{c.code}</span> ·{" "}
                    {Number(c.students)} طالب
                  </div>
                </div>
                <Link
                  href={`/teacher/courses/${c.id}`}
                  className="btn-secondary"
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
