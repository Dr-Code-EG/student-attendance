import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db, schema } from "@/lib/db";
import { eq } from "drizzle-orm";
import { buildToken, currentWindow } from "@/lib/qr";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  req: Request,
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
  if (!row) return NextResponse.json({ error: "not found" }, { status: 404 });
  if (row.course.orgId !== session.user.orgId)
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  if (session.user.role !== "admin" && row.course.teacherId !== session.user.id)
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  if (row.lecture.status !== "active" || !row.lecture.secret)
    return NextResponse.json({ error: "ليست نشطة" }, { status: 400 });

  const w = currentWindow(row.lecture.rotationSeconds);
  const token = buildToken(row.lecture.secret, row.lecture.id, w);
  const ttl =
    row.lecture.rotationSeconds -
    Math.floor((Date.now() / 1000) % row.lecture.rotationSeconds);

  const origin = new URL(req.url).origin;
  const url = `${origin}/scan?l=${row.lecture.id}&t=${token}`;

  return NextResponse.json({
    url,
    token,
    window: w,
    ttl,
    rotationSeconds: row.lecture.rotationSeconds,
  });
}
