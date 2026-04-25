import { requireRole } from "@/lib/server-auth";
import { db, schema } from "@/lib/db";
import { eq, sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

export default async function AdminHome() {
  const user = await requireRole("admin");

  const [u, c, l, a] = await Promise.all([
    db
      .select({ c: sql<number>`count(*)` })
      .from(schema.users)
      .where(eq(schema.users.orgId, user.orgId)),
    db
      .select({ c: sql<number>`count(*)` })
      .from(schema.courses)
      .where(eq(schema.courses.orgId, user.orgId)),
    db
      .select({
        c: sql<number>`(select count(*) from ${schema.lectures} l join ${schema.courses} c on c.id = l.course_id where c.org_id = ${user.orgId})`,
      })
      .from(schema.organizations)
      .where(eq(schema.organizations.id, user.orgId))
      .limit(1),
    db
      .select({
        c: sql<number>`(select count(*) from ${schema.attendance} a join ${schema.lectures} le on le.id = a.lecture_id join ${schema.courses} co on co.id = le.course_id where co.org_id = ${user.orgId})`,
      })
      .from(schema.organizations)
      .where(eq(schema.organizations.id, user.orgId))
      .limit(1),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">لوحة الإدارة</h1>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Stat label="المستخدمون" value={Number(u[0]?.c ?? 0)} />
        <Stat label="المواد" value={Number(c[0]?.c ?? 0)} />
        <Stat label="المحاضرات" value={Number(l[0]?.c ?? 0)} />
        <Stat label="إجمالي مرات الحضور" value={Number(a[0]?.c ?? 0)} />
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="card">
      <div className="text-slate-500 text-xs">{label}</div>
      <div className="text-3xl font-extrabold mt-1">{value}</div>
    </div>
  );
}
