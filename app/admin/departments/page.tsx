import { requireRole } from "@/lib/server-auth";
import { db, schema } from "@/lib/db";
import { eq } from "drizzle-orm";
import { DepartmentsManager } from "./DepartmentsManager";

export const dynamic = "force-dynamic";

export default async function AdminDepartmentsPage() {
  const user = await requireRole("admin");
  const departments = await db
    .select()
    .from(schema.departments)
    .where(eq(schema.departments.orgId, user.orgId));

  // Fetch groups for all departments via individual queries (small n)
  const groups = await db
    .select({
      id: schema.groups.id,
      departmentId: schema.groups.departmentId,
      name: schema.groups.name,
      year: schema.groups.year,
    })
    .from(schema.groups);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">الأقسام والفِرق</h1>
      <DepartmentsManager
        departments={departments.map((d) => ({ id: d.id, name: d.name }))}
        groups={groups}
      />
    </div>
  );
}
