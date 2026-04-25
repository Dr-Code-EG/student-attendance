import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db, schema } from "@/lib/db";
import { and, eq } from "drizzle-orm";

export const runtime = "nodejs";

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "auth" }, { status: 401 });

  const course = (
    await db
      .select()
      .from(schema.courses)
      .where(
        and(
          eq(schema.courses.id, params.id),
          eq(schema.courses.orgId, session.user.orgId)
        )
      )
      .limit(1)
  )[0];
  if (!course) return NextResponse.json({ error: "not found" }, { status: 404 });
  if (
    session.user.role === "teacher" &&
    course.teacherId !== session.user.id
  )
    return NextResponse.json({ error: "forbidden" }, { status: 403 });

  const rows = await db
    .select({
      lectureTitle: schema.lectures.title,
      scannedAt: schema.attendance.scannedAt,
      status: schema.attendance.status,
      studentName: schema.users.name,
      studentEmail: schema.users.email,
    })
    .from(schema.attendance)
    .innerJoin(schema.lectures, eq(schema.lectures.id, schema.attendance.lectureId))
    .innerJoin(schema.users, eq(schema.users.id, schema.attendance.studentId))
    .where(eq(schema.lectures.courseId, course.id));

  const header = ["lecture", "student_name", "student_email", "status", "scanned_at"];
  const escape = (v: unknown) =>
    `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = [
    header.join(","),
    ...rows.map((r) =>
      [
        r.lectureTitle,
        r.studentName,
        r.studentEmail,
        r.status,
        new Date(r.scannedAt).toISOString(),
      ]
        .map(escape)
        .join(",")
    ),
  ].join("\n");

  return new NextResponse(csv, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename=course-${course.code}-attendance.csv`,
    },
  });
}
