import "dotenv/config";
import bcrypt from "bcryptjs";
import { db, schema } from "../lib/db";
import { eq } from "drizzle-orm";

async function main() {
  console.log("→ Seeding demo data…");

  const [org] = await db
    .insert(schema.organizations)
    .values({ name: "جامعة تجريبية", slug: "demo" })
    .onConflictDoNothing()
    .returning();
  const orgRow =
    org ??
    (await db
      .select()
      .from(schema.organizations)
      .where(eq(schema.organizations.slug, "demo"))
      .limit(1))[0];

  async function ensureUser(
    email: string,
    name: string,
    role: schema.User["role"],
    password: string
  ) {
    const existing = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, email))
      .limit(1);
    if (existing.length) return existing[0];
    const passwordHash = await bcrypt.hash(password, 10);
    const [u] = await db
      .insert(schema.users)
      .values({ orgId: orgRow.id, email, name, role, passwordHash })
      .returning();
    return u;
  }

  const admin = await ensureUser(
    "admin@demo.local",
    "أدمن تجريبي",
    "admin",
    "Admin@1234"
  );
  const teacher = await ensureUser(
    "teacher@demo.local",
    "د. محمد المعلم",
    "teacher",
    "Teacher@1234"
  );
  const s1 = await ensureUser(
    "student1@demo.local",
    "أحمد طالب",
    "student",
    "Student@1234"
  );
  const s2 = await ensureUser(
    "student2@demo.local",
    "سارة طالبة",
    "student",
    "Student@1234"
  );

  // department + group
  let dept = (
    await db
      .select()
      .from(schema.departments)
      .where(eq(schema.departments.orgId, orgRow.id))
      .limit(1)
  )[0];
  if (!dept) {
    [dept] = await db
      .insert(schema.departments)
      .values({ orgId: orgRow.id, name: "علوم الحاسب" })
      .returning();
  }
  let group = (
    await db
      .select()
      .from(schema.groups)
      .where(eq(schema.groups.departmentId, dept.id))
      .limit(1)
  )[0];
  if (!group) {
    [group] = await db
      .insert(schema.groups)
      .values({ departmentId: dept.id, name: "مجموعة A", year: 1 })
      .returning();
  }

  // course
  let course = (
    await db
      .select()
      .from(schema.courses)
      .where(eq(schema.courses.code, "CS101"))
      .limit(1)
  )[0];
  if (!course) {
    [course] = await db
      .insert(schema.courses)
      .values({
        orgId: orgRow.id,
        teacherId: teacher.id,
        departmentId: dept.id,
        code: "CS101",
        name: "مقدمة في علوم الحاسب",
        description: "مادة تجريبية",
      })
      .returning();
  }

  // enrollments
  await db
    .insert(schema.enrollments)
    .values([
      { courseId: course.id, studentId: s1.id },
      { courseId: course.id, studentId: s2.id },
    ])
    .onConflictDoNothing();

  console.log("✔ Done.");
  console.log("Demo logins:");
  console.log("  admin@demo.local / Admin@1234");
  console.log("  teacher@demo.local / Teacher@1234");
  console.log("  student1@demo.local / Student@1234");
  console.log("  student2@demo.local / Student@1234");
  console.log("Course code: CS101");
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
