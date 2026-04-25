import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db, schema } from "@/lib/db";
import { and, eq } from "drizzle-orm";
import { z } from "zod";

export const runtime = "nodejs";

const Body = z.object({
  code: z.string().min(2).max(40),
  name: z.string().min(2).max(200),
  description: z.string().max(2000).optional(),
  departmentId: z.string().uuid().optional(),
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

  const exists = await db
    .select()
    .from(schema.courses)
    .where(
      and(
        eq(schema.courses.orgId, session.user.orgId),
        eq(schema.courses.code, body.code.toUpperCase())
      )
    )
    .limit(1);
  if (exists.length)
    return NextResponse.json({ error: "كود مستخدم بالفعل" }, { status: 400 });

  const [row] = await db
    .insert(schema.courses)
    .values({
      orgId: session.user.orgId,
      teacherId: session.user.id,
      code: body.code.toUpperCase(),
      name: body.name,
      description: body.description ?? null,
      departmentId: body.departmentId ?? null,
    })
    .returning();
  return NextResponse.json({ course: row });
}

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "auth" }, { status: 401 });
  const where =
    session.user.role === "teacher"
      ? eq(schema.courses.teacherId, session.user.id)
      : eq(schema.courses.orgId, session.user.orgId);
  const rows = await db.select().from(schema.courses).where(where);
  return NextResponse.json({ courses: rows });
}
