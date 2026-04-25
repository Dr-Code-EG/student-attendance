import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db, schema } from "@/lib/db";
import { eq, desc } from "drizzle-orm";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "auth" }, { status: 401 });

  const rows = await db
    .select({ lecture: schema.lectures, course: schema.courses })
    .from(schema.lectures)
    .innerJoin(schema.courses, eq(schema.courses.id, schema.lectures.courseId))
    .where(eq(schema.lectures.id, params.id))
    .limit(1);
  const row = rows[0];
  if (!row) return NextResponse.json({ error: "not found" }, { status: 404 });
  if (row.course.orgId !== session.user.orgId)
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  if (
    session.user.role === "teacher" &&
    row.course.teacherId !== session.user.id
  )
    return NextResponse.json({ error: "forbidden" }, { status: 403 });

  const list = await db
    .select({
      id: schema.attendance.id,
      scannedAt: schema.attendance.scannedAt,
      status: schema.attendance.status,
      studentId: schema.users.id,
      studentName: schema.users.name,
      studentEmail: schema.users.email,
    })
    .from(schema.attendance)
    .innerJoin(schema.users, eq(schema.users.id, schema.attendance.studentId))
    .where(eq(schema.attendance.lectureId, params.id))
    .orderBy(desc(schema.attendance.scannedAt));

  return NextResponse.json({ attendance: list });
}
