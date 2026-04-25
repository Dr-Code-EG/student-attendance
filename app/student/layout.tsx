import { Topbar } from "@/components/Topbar";
import { Sidebar } from "@/components/Sidebar";

export default function StudentLayout({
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
              { href: "/student", label: "الرئيسية" },
              { href: "/student/courses", label: "موادي" },
              { href: "/student/join", label: "الانضمام لمادة" },
              { href: "/student/scan", label: "مسح QR" },
              { href: "/student/history", label: "سجل الحضور" },
            ]}
          />
          <div className="flex-1">{children}</div>
        </div>
      </div>
    </div>
  );
}
