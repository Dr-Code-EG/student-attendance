import { Topbar } from "@/components/Topbar";
import { Sidebar } from "@/components/Sidebar";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen">
      <Topbar />
      <div className="mx-auto max-w-6xl px-6 py-6">
        <div className="flex flex-col md:flex-row gap-6">
          <Sidebar
            items={[
              { href: "/admin", label: "نظرة عامة" },
              { href: "/admin/users", label: "المستخدمون" },
              { href: "/admin/departments", label: "الأقسام والفِرق" },
              { href: "/admin/courses", label: "المواد" },
              { href: "/admin/reports", label: "التقارير" },
            ]}
          />
          <div className="flex-1">{children}</div>
        </div>
      </div>
    </div>
  );
}
