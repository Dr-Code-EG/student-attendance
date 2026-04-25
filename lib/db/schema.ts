import {
  pgTable,
  uuid,
  text,
  timestamp,
  integer,
  pgEnum,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

export const roleEnum = pgEnum("role", [
  "admin",
  "supervisor",
  "teacher",
  "student",
]);

export const attendanceStatusEnum = pgEnum("attendance_status", [
  "present",
  "late",
  "absent",
]);

export const lectureStatusEnum = pgEnum("lecture_status", [
  "scheduled",
  "active",
  "ended",
]);

export const organizations = pgTable("organizations", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orgId: uuid("org_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    email: text("email").notNull(),
    name: text("name").notNull(),
    passwordHash: text("password_hash").notNull(),
    role: roleEnum("role").notNull().default("student"),
    studentNumber: text("student_number"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => ({
    emailIdx: uniqueIndex("users_email_unique").on(t.email),
    orgIdx: index("users_org_idx").on(t.orgId),
  })
);

export const departments = pgTable(
  "departments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orgId: uuid("org_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => ({
    orgIdx: index("departments_org_idx").on(t.orgId),
  })
);

export const groups = pgTable(
  "groups",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    departmentId: uuid("department_id")
      .notNull()
      .references(() => departments.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    year: integer("year").notNull().default(1),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => ({
    deptIdx: index("groups_department_idx").on(t.departmentId),
  })
);

export const studentGroups = pgTable(
  "student_groups",
  {
    studentId: uuid("student_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    groupId: uuid("group_id")
      .notNull()
      .references(() => groups.id, { onDelete: "cascade" }),
  },
  (t) => ({
    pk: uniqueIndex("student_groups_pk").on(t.studentId, t.groupId),
  })
);

export const courses = pgTable(
  "courses",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orgId: uuid("org_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    departmentId: uuid("department_id").references(() => departments.id, {
      onDelete: "set null",
    }),
    teacherId: uuid("teacher_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    code: text("code").notNull(),
    name: text("name").notNull(),
    description: text("description"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => ({
    codeIdx: uniqueIndex("courses_code_unique").on(t.orgId, t.code),
    teacherIdx: index("courses_teacher_idx").on(t.teacherId),
  })
);

export const enrollments = pgTable(
  "enrollments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    courseId: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    studentId: uuid("student_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    enrolledAt: timestamp("enrolled_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => ({
    pk: uniqueIndex("enrollments_unique").on(t.courseId, t.studentId),
  })
);

export const lectures = pgTable(
  "lectures",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    courseId: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    scheduledAt: timestamp("scheduled_at", { withTimezone: true }),
    status: lectureStatusEnum("status").notNull().default("scheduled"),
    secret: text("secret"),
    activeFrom: timestamp("active_from", { withTimezone: true }),
    activeUntil: timestamp("active_until", { withTimezone: true }),
    rotationSeconds: integer("rotation_seconds").notNull().default(30),
    lateAfterSeconds: integer("late_after_seconds").notNull().default(600),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => ({
    courseIdx: index("lectures_course_idx").on(t.courseId),
  })
);

export const attendance = pgTable(
  "attendance",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    lectureId: uuid("lecture_id")
      .notNull()
      .references(() => lectures.id, { onDelete: "cascade" }),
    studentId: uuid("student_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    scannedAt: timestamp("scanned_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    status: attendanceStatusEnum("status").notNull().default("present"),
    ip: text("ip"),
    userAgent: text("user_agent"),
  },
  (t) => ({
    pk: uniqueIndex("attendance_unique").on(t.lectureId, t.studentId),
    studentIdx: index("attendance_student_idx").on(t.studentId),
  })
);

export const auditLogs = pgTable("audit_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  orgId: uuid("org_id").references(() => organizations.id, {
    onDelete: "cascade",
  }),
  actorId: uuid("actor_id").references(() => users.id, { onDelete: "set null" }),
  action: text("action").notNull(),
  meta: text("meta"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// Relations
export const orgsRelations = relations(organizations, ({ many }) => ({
  users: many(users),
  departments: many(departments),
  courses: many(courses),
}));

export const usersRelations = relations(users, ({ one, many }) => ({
  org: one(organizations, {
    fields: [users.orgId],
    references: [organizations.id],
  }),
  enrollments: many(enrollments),
  taughtCourses: many(courses),
  attendances: many(attendance),
  groups: many(studentGroups),
}));

export const departmentsRelations = relations(departments, ({ one, many }) => ({
  org: one(organizations, {
    fields: [departments.orgId],
    references: [organizations.id],
  }),
  groups: many(groups),
  courses: many(courses),
}));

export const groupsRelations = relations(groups, ({ one, many }) => ({
  department: one(departments, {
    fields: [groups.departmentId],
    references: [departments.id],
  }),
  students: many(studentGroups),
}));

export const studentGroupsRelations = relations(studentGroups, ({ one }) => ({
  student: one(users, {
    fields: [studentGroups.studentId],
    references: [users.id],
  }),
  group: one(groups, {
    fields: [studentGroups.groupId],
    references: [groups.id],
  }),
}));

export const coursesRelations = relations(courses, ({ one, many }) => ({
  org: one(organizations, {
    fields: [courses.orgId],
    references: [organizations.id],
  }),
  department: one(departments, {
    fields: [courses.departmentId],
    references: [departments.id],
  }),
  teacher: one(users, {
    fields: [courses.teacherId],
    references: [users.id],
  }),
  enrollments: many(enrollments),
  lectures: many(lectures),
}));

export const enrollmentsRelations = relations(enrollments, ({ one }) => ({
  course: one(courses, {
    fields: [enrollments.courseId],
    references: [courses.id],
  }),
  student: one(users, {
    fields: [enrollments.studentId],
    references: [users.id],
  }),
}));

export const lecturesRelations = relations(lectures, ({ one, many }) => ({
  course: one(courses, {
    fields: [lectures.courseId],
    references: [courses.id],
  }),
  attendances: many(attendance),
}));

export const attendanceRelations = relations(attendance, ({ one }) => ({
  lecture: one(lectures, {
    fields: [attendance.lectureId],
    references: [lectures.id],
  }),
  student: one(users, {
    fields: [attendance.studentId],
    references: [users.id],
  }),
}));

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Course = typeof courses.$inferSelect;
export type Lecture = typeof lectures.$inferSelect;
export type AttendanceRow = typeof attendance.$inferSelect;
