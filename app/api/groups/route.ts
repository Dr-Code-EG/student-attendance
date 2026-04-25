import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db, schema } from "@/lib/db";
import { and, eq } from "drizzle-orm";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "auth" }, { status: 401 });
  const url = new URL(req.url);
  const departmentId = url.searchParams.get("departmentId");
  if (!departmentId) return NextResponse.json({ groups: [] });

  // Validate department belongs to user's org
  const dept = await db
    .select()
    .from(schema.departments)
    .where(
      and(
        eq(schema.departments.id, departmentId),
        eq(schema.departments.orgId, session.user.orgId)
      )
    )
    .limit(1);
  if (!dept.length) return NextResponse.json({ groups: [] });

  const rows = await db
    .select({
      id: schema.groups.id,
      name: schema.groups.name,
      year: schema.groups.year,
    })
    .from(schema.groups)
    .where(eq(schema.groups.departmentId, departmentId));
  return NextResponse.json({ groups: rows });
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "auth" }, { status: 401 });
  if (session.user.role !== "admin")
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const body = await req.json();
  if (!body?.name || !body?.departmentId)
    return NextResponse.json({ error: "missing" }, { status: 400 });

  const dept = await db
    .select()
    .from(schema.departments)
    .where(
      and(
        eq(schema.departments.id, body.departmentId),
        eq(schema.departments.orgId, session.user.orgId)
      )
    )
    .limit(1);
  if (!dept.length)
    return NextResponse.json({ error: "قسم غير موجود" }, { status: 404 });

  const [row] = await db
    .insert(schema.groups)
    .values({
      departmentId: body.departmentId,
      name: body.name,
      year: Number(body.year ?? 1),
    })
    .returning();
  return NextResponse.json({ group: row });
}
