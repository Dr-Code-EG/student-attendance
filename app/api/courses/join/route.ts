import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db, schema } from "@/lib/db";
import { and, eq } from "drizzle-orm";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "auth" }, { status: 401 });
  if (session.user.role !== "student")
    return NextResponse.json({ error: "هذا الإجراء للطلاب فقط" }, { status: 403 });

  const body = await req.json();
  const code = String(body?.code ?? "").trim().toUpperCase();
  if (!code) return NextResponse.json({ error: "كود المادة مطلوب" }, { status: 400 });

  const course = (
    await db
      .select()
      .from(schema.courses)
      .where(
        and(
          eq(schema.courses.code, code),
          eq(schema.courses.orgId, session.user.orgId)
        )
      )
      .limit(1)
  )[0];
  if (!course)
    return NextResponse.json({ error: "المادة غير موجودة" }, { status: 404 });

  await db
    .insert(schema.enrollments)
    .values({ courseId: course.id, studentId: session.user.id })
    .onConflictDoNothing();

  return NextResponse.json({
    ok: true,
    course: { id: course.id, name: course.name, code: course.code },
  });
}
