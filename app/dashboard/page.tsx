import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export default async function DashboardRouter() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");
  const role = session.user.role;
  if (role === "admin") redirect("/admin");
  if (role === "teacher") redirect("/teacher");
  if (role === "supervisor") redirect("/supervisor");
  redirect("/student");
}
