import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db, schema } from "@/lib/db";
import { and, eq } from "drizzle-orm";
import { z } from "zod";

export const runtime = "nodejs";

const Body = z.object({
  role: z.enum(["admin", "supervisor", "teacher", "student"]).optional(),
  name: z.string().min(2).max(120).optional(),
});

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "auth" }, { status: 401 });
  if (session.user.role !== "admin")
    return NextResponse.json({ error: "forbidden" }, { status: 403 });

  let body;
  try {
    body = Body.parse(await req.json());
  } catch {
    return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 });
  }
  if (params.id === session.user.id && body.role)
    return NextResponse.json(
      { error: "لا يمكن تغيير دور حسابك بنفسك" },
      { status: 400 }
    );

  const [updated] = await db
    .update(schema.users)
    .set(body)
    .where(
      and(
        eq(schema.users.id, params.id),
        eq(schema.users.orgId, session.user.orgId)
      )
    )
    .returning();
  if (!updated) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json({ user: updated });
}

export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "auth" }, { status: 401 });
  if (session.user.role !== "admin")
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  if (params.id === session.user.id)
    return NextResponse.json({ error: "لا يمكنك حذف حسابك" }, { status: 400 });

  await db
    .delete(schema.users)
    .where(
      and(
        eq(schema.users.id, params.id),
        eq(schema.users.orgId, session.user.orgId)
      )
    );
  return NextResponse.json({ ok: true });
}
