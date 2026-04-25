import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { db, schema } from "@/lib/db";
import { eq } from "drizzle-orm";

export const runtime = "nodejs";

const Body = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email().transform((v) => v.toLowerCase().trim()),
  password: z.string().min(8).max(200),
  orgName: z.string().min(2).max(200),
  role: z.enum(["student", "teacher", "admin"]).default("student"),
});

function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06FF]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export async function POST(req: Request) {
  let body;
  try {
    body = Body.parse(await req.json());
  } catch {
    return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 });
  }

  const existing = await db
    .select()
    .from(schema.users)
    .where(eq(schema.users.email, body.email))
    .limit(1);
  if (existing.length) {
    return NextResponse.json(
      { error: "هذا البريد مسجّل بالفعل" },
      { status: 400 }
    );
  }

  // Find or create org by slug
  const slug = slugify(body.orgName) || "org";
  let org = (
    await db
      .select()
      .from(schema.organizations)
      .where(eq(schema.organizations.slug, slug))
      .limit(1)
  )[0];
  let isFirstUserOfOrg = false;
  if (!org) {
    const inserted = await db
      .insert(schema.organizations)
      .values({ name: body.orgName, slug })
      .returning();
    org = inserted[0];
    isFirstUserOfOrg = true;
  } else {
    const count = await db.select().from(schema.users).where(eq(schema.users.orgId, org.id)).limit(1);
    isFirstUserOfOrg = count.length === 0;
  }

  // First user of org becomes admin (regardless of submitted role)
  const finalRole: schema.User["role"] = isFirstUserOfOrg ? "admin" : body.role;

  const passwordHash = await bcrypt.hash(body.password, 10);
  const [created] = await db
    .insert(schema.users)
    .values({
      orgId: org.id,
      email: body.email,
      name: body.name,
      passwordHash,
      role: finalRole,
    })
    .returning();

  return NextResponse.json({
    ok: true,
    user: { id: created.id, email: created.email, role: created.role },
    org: { id: org.id, slug: org.slug },
    isFirstUserOfOrg,
  });
}
