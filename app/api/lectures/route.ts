import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db, schema } from "@/lib/db";
import { and, eq } from "drizzle-orm";
import { z } from "zod";

export const runtime = "nodejs";

const Body = z.object({
  courseId: z.string().uuid(),
  title: z.string().min(1).max(200),
  scheduledAt: z
    .union([z.string(), z.null()])
    .optional()
    .transform((v) => (v ? new Date(v) : null)),
});

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "auth" }, { status: 401 });
  if (session.user.role !== "teacher" && session.user.role !== "admin")
    return NextResponse.json({ error: "forbidden" }, { status: 403 });

  let body;
  try {
    body = Body.parse(await req.json());
  } catch {
    return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 });
  }

  const course = (
    await db
      .select()
      .from(schema.courses)
      .where(
        and(
          eq(schema.courses.id, body.courseId),
          eq(schema.courses.orgId, session.user.orgId)
        )
      )
      .limit(1)
  )[0];
  if (!course)
    return NextResponse.json({ error: "مادة غير موجودة" }, { status: 404 });
  if (session.user.role !== "admin" && course.teacherId !== session.user.id)
    return NextResponse.json({ error: "forbidden" }, { status: 403 });

  const [lecture] = await db
    .insert(schema.lectures)
    .values({
      courseId: course.id,
      title: body.title,
      scheduledAt: body.scheduledAt ?? null,
      status: "scheduled",
    })
    .returning();

  return NextResponse.json({ lecture });
}
