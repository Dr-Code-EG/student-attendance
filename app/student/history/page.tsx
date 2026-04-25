import { requireRole } from "@/lib/server-auth";
import { db, schema } from "@/lib/db";
import { desc, eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export default async function HistoryPage() {
  const user = await requireRole("student", "admin");
  const rows = await db
    .select({
      id: schema.attendance.id,
      scannedAt: schema.attendance.scannedAt,
      status: schema.attendance.status,
      lectureTitle: schema.lectures.title,
      courseName: schema.courses.name,
    })
    .from(schema.attendance)
    .innerJoin(schema.lectures, eq(schema.lectures.id, schema.attendance.lectureId))
    .innerJoin(schema.courses, eq(schema.courses.id, schema.lectures.courseId))
    .where(eq(schema.attendance.studentId, user.id))
    .orderBy(desc(schema.attendance.scannedAt))
    .limit(200);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">سجل الحضور</h1>
      <div className="card">
        {rows.length === 0 ? (
          <div className="text-slate-500 text-sm">لا يوجد سجل حضور بعد.</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="text-slate-500 text-right">
              <tr>
                <th className="py-2">المادة</th>
                <th className="py-2">المحاضرة</th>
                <th className="py-2">التاريخ</th>
                <th className="py-2">الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="py-2 font-medium">{r.courseName}</td>
                  <td className="py-2">{r.lectureTitle}</td>
                  <td className="py-2">
                    {new Date(r.scannedAt).toLocaleString("ar-EG")}
                  </td>
                  <td className="py-2">
                    <span
                      className={`badge ${
                        r.status === "present"
                          ? "bg-emerald-50 text-emerald-700"
                          : r.status === "late"
                          ? "bg-amber-50 text-amber-700"
                          : "bg-rose-50 text-rose-700"
                      }`}
                    >
                      {r.status === "present"
                        ? "حاضر"
                        : r.status === "late"
                        ? "متأخر"
                        : "غائب"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
