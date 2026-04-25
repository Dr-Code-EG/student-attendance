import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "./auth";

export async function requireUser() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");
  return session.user;
}

export async function requireRole(
  ...roles: Array<"admin" | "supervisor" | "teacher" | "student">
) {
  const user = await requireUser();
  if (!roles.includes(user.role)) {
    if (user.role === "admin") redirect("/admin");
    if (user.role === "teacher") redirect("/teacher");
    if (user.role === "supervisor") redirect("/supervisor");
    redirect("/student");
  }
  return user;
}
