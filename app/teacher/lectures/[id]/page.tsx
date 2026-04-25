import { notFound } from "next/navigation";
import Link from "next/link";
import { requireRole } from "@/lib/server-auth";
import { db, schema } from "@/lib/db";
import { eq } from "drizzle-orm";
import { LectureLive } from "./LectureLive";

export const dynamic = "force-dynamic";

export default async function LecturePage({
  params,
}: {
  params: { id: string };
}) {
  const user = await requireRole("teacher", "admin");

  const rows = await db
    .select({ lecture: schema.lectures, course: schema.courses })
    .from(schema.lectures)
    .innerJoin(schema.courses, eq(schema.courses.id, schema.lectures.courseId))
    .where(eq(schema.lectures.id, params.id))
    .limit(1);
  const row = rows[0];
  if (!row) notFound();
  if (row.course.orgId !== user.orgId) notFound();
  if (user.role !== "admin" && row.course.teacherId !== user.id) notFound();

  return (
    <div className="space-y-4">
      <Link
        href={`/teacher/courses/${row.course.id}`}
        className="text-sky-700 text-sm"
      >
        ← {row.course.name}
      </Link>
      <h1 className="text-2xl font-bold">{row.lecture.title}</h1>
      <LectureLive
        lectureId={row.lecture.id}
        initialStatus={row.lecture.status}
        rotationSeconds={row.lecture.rotationSeconds}
      />
    </div>
  );
}
