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
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const body = await req.json();
  if (!body?.groupId)
    return NextResponse.json({ error: "groupId مطلوب" }, { status: 400 });

  // Ensure group belongs to user's org
  const grp = await db
    .select({ id: schema.groups.id })
    .from(schema.groups)
    .innerJoin(schema.departments, eq(schema.departments.id, schema.groups.departmentId))
    .where(
      and(
        eq(schema.groups.id, body.groupId),
        eq(schema.departments.orgId, session.user.orgId)
      )
    )
    .limit(1);
  if (!grp.length)
    return NextResponse.json({ error: "فرقة غير موجودة" }, { status: 404 });

  await db
    .insert(schema.studentGroups)
    .values({ studentId: session.user.id, groupId: body.groupId })
    .onConflictDoNothing();

  return NextResponse.json({ ok: true });
}
