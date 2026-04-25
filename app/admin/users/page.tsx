import { requireRole } from "@/lib/server-auth";
import { db, schema } from "@/lib/db";
import { eq } from "drizzle-orm";
import { UsersTable } from "./UsersTable";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const user = await requireRole("admin");
  const users = await db
    .select({
      id: schema.users.id,
      name: schema.users.name,
      email: schema.users.email,
      role: schema.users.role,
      createdAt: schema.users.createdAt,
    })
    .from(schema.users)
    .where(eq(schema.users.orgId, user.orgId));
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">المستخدمون</h1>
      <UsersTable users={users} currentUserId={user.id} />
    </div>
  );
}
