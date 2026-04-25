import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db, schema } from "@/lib/db";
import { eq } from "drizzle-orm";

export const runtime = "nodejs";

export async function POST(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "auth" }, { status: 401 });
  if (session.user.role !== "teacher" && session.user.role !== "admin")
    return NextResponse.json({ error: "forbidden" }, { status: 403 });

  const rows = await db
    .select({ lecture: schema.lectures, course: schema.courses })
    .from(schema.lectures)
    .innerJoin(schema.courses, eq(schema.courses.id, schema.lectures.courseId))
    .where(eq(schema.lectures.id, params.id))
    .limit(1);
  const row = rows[0];
  if (!row) return NextResponse.json({ error: "محاضرة غير موجودة" }, { status: 404 });
  if (row.course.orgId !== session.user.orgId)
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  if (session.user.role !== "admin" && row.course.teacherId !== session.user.id)
    return NextResponse.json({ error: "forbidden" }, { status: 403 });

  await db
    .update(schema.lectures)
    .set({ status: "ended", activeUntil: new Date() })
    .where(eq(schema.lectures.id, params.id));

  return NextResponse.json({ ok: true });
}
