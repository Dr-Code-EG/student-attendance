import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/server-auth";
import { db, schema } from "@/lib/db";
import { and, eq, desc } from "drizzle-orm";
import { CreateLectureForm } from "./CreateLectureForm";

export const dynamic = "force-dynamic";

export default async function CourseDetail({
  params,
}: {
  params: { id: string };
}) {
  const user = await requireRole("teacher", "admin");

  const course = (
    await db
      .select()
      .from(schema.courses)
      .where(
        and(
          eq(schema.courses.id, params.id),
          eq(schema.courses.orgId, user.orgId)
        )
      )
      .limit(1)
  )[0];
  if (!course || (user.role !== "admin" && course.teacherId !== user.id)) notFound();

  const lectures = await db
    .select()
    .from(schema.lectures)
    .where(eq(schema.lectures.courseId, course.id))
    .orderBy(desc(schema.lectures.createdAt));

  const enrolled = await db
    .select({ id: schema.users.id, name: schema.users.name, email: schema.users.email })
    .from(schema.enrollments)
    .innerJoin(schema.users, eq(schema.users.id, schema.enrollments.studentId))
    .where(eq(schema.enrollments.courseId, course.id));

  return (
    <div className="space-y-6">
      <div>
        <Link href="/teacher/courses" className="text-sky-700 text-sm">
          ← العودة للمواد
        </Link>
        <h1 className="text-2xl font-bold mt-1">{course.name}</h1>
        <div className="text-sm text-slate-500">
          كود: <span className="font-mono">{course.code}</span> ·{" "}
          {enrolled.length} طالب
        </div>
      </div>

      <CreateLectureForm courseId={course.id} />

      <div className="card">
        <h2 className="font-bold mb-3">المحاضرات</h2>
        {lectures.length === 0 ? (
          <div className="text-slate-500 text-sm">لا توجد محاضرات بعد.</div>
        ) : (
          <ul className="divide-y">
            {lectures.map((l) => (
              <li
                key={l.id}
                className="py-3 flex items-center justify-between"
              >
                <div>
                  <div className="font-medium">{l.title}</div>
                  <div className="text-xs text-slate-500">
                    {l.scheduledAt
                      ? new Date(l.scheduledAt).toLocaleString("ar-EG")
                      : "بدون موعد محدد"}{" "}
                    · حالة:{" "}
                    <span className="font-medium">
                      {l.status === "active"
                        ? "نشطة"
                        : l.status === "ended"
                        ? "منتهية"
                        : "مجدولة"}
                    </span>
                  </div>
                </div>
                <Link
                  href={`/teacher/lectures/${l.id}`}
                  className="btn-secondary"
                >
                  فتح المحاضرة
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="card">
        <h2 className="font-bold mb-3">الطلاب المسجّلون</h2>
        {enrolled.length === 0 ? (
          <div className="text-slate-500 text-sm">
            لا يوجد طلاب بعد. شارك كود المادة:{" "}
            <span className="font-mono font-bold">{course.code}</span>
          </div>
        ) : (
          <ul className="divide-y text-sm">
            {enrolled.map((s) => (
              <li key={s.id} className="py-2 flex justify-between">
                <span className="font-medium">{s.name}</span>
                <span className="text-slate-500" dir="ltr">
                  {s.email}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
