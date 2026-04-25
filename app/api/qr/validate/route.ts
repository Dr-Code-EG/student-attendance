import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db, schema } from "@/lib/db";
import { and, eq } from "drizzle-orm";
import { verifyToken } from "@/lib/qr";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user)
    return NextResponse.json({ error: "auth" }, { status: 401 });
  if (session.user.role !== "student")
    return NextResponse.json({ error: "للطلاب فقط" }, { status: 403 });

  const body = await req.json();
  const lectureId = String(body?.l ?? "").trim();
  const token = String(body?.t ?? "").trim();
  if (!lectureId || !token)
    return NextResponse.json({ error: "بيانات ناقصة" }, { status: 400 });

  // Load lecture + course
  const rows = await db
    .select({
      lecture: schema.lectures,
      course: schema.courses,
    })
    .from(schema.lectures)
    .innerJoin(schema.courses, eq(schema.courses.id, schema.lectures.courseId))
    .where(eq(schema.lectures.id, lectureId))
    .limit(1);
  const row = rows[0];
  if (!row)
    return NextResponse.json({ error: "محاضرة غير موجودة" }, { status: 404 });
  const { lecture, course } = row;

  if (course.orgId !== session.user.orgId)
    return NextResponse.json({ error: "ليست في مؤسستك" }, { status: 403 });

  if (lecture.status !== "active" || !lecture.secret)
    return NextResponse.json(
      { error: "المحاضرة ليست نشطة" },
      { status: 400 }
    );

  // Time window check
  const now = Date.now();
  if (
    (lecture.activeFrom && now < new Date(lecture.activeFrom).getTime()) ||
    (lecture.activeUntil && now > new Date(lecture.activeUntil).getTime())
  ) {
    return NextResponse.json(
      { error: "خارج وقت المحاضرة" },
      { status: 400 }
    );
  }

  // HMAC validation
  const v = verifyToken(lecture.secret, lecture.id, token, lecture.rotationSeconds);
  if (!v.ok)
    return NextResponse.json(
      { error: "رمز QR منتهي. تأكد من مسح الكود الحالي." },
      { status: 400 }
    );

  // Student must be enrolled in the course
  const enrolled = await db
    .select()
    .from(schema.enrollments)
    .where(
      and(
        eq(schema.enrollments.courseId, course.id),
        eq(schema.enrollments.studentId, session.user.id)
      )
    )
    .limit(1);
  if (!enrolled.length) {
    // Auto-enroll for ease of use? Configurable. We'll require manual enrollment.
    return NextResponse.json(
      { error: "لست مسجّلاً في هذه المادة" },
      { status: 403 }
    );
  }

  // Compute status (late if scanned after lateAfter from activeFrom)
  let status: "present" | "late" = "present";
  if (lecture.activeFrom && lecture.lateAfterSeconds) {
    const elapsed =
      (now - new Date(lecture.activeFrom).getTime()) / 1000;
    if (elapsed > lecture.lateAfterSeconds) status = "late";
  }

  // Insert attendance (idempotent via UNIQUE)
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    null;
  const ua = req.headers.get("user-agent");

  try {
    await db
      .insert(schema.attendance)
      .values({
        lectureId: lecture.id,
        studentId: session.user.id,
        status,
        ip: ip ?? undefined,
        userAgent: ua ?? undefined,
      })
      .onConflictDoNothing();
  } catch {
    // ignore duplicates
  }

  return NextResponse.json({
    ok: true,
    course: { id: course.id, name: course.name },
    lecture: { id: lecture.id, title: lecture.title },
    status,
  });
}
