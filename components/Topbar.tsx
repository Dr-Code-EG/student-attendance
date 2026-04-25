"use client";

import { signOut, useSession } from "next-auth/react";
import Link from "next/link";

const ROLE_LABEL: Record<string, string> = {
  admin: "أدمن",
  supervisor: "مشرف",
  teacher: "معلم",
  student: "طالب",
};

export function Topbar() {
  const { data } = useSession();
  const u = data?.user;
  return (
    <header className="border-b bg-white">
      <div className="mx-auto max-w-6xl flex items-center justify-between px-6 py-3">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="size-8 rounded-lg bg-sky-600 grid place-items-center text-white font-bold">
            ح
          </div>
          <span className="font-bold">حاضِر</span>
        </Link>
        <div className="flex items-center gap-3 text-sm">
          {u && (
            <>
              <span className="badge bg-sky-50 text-sky-700">
                {ROLE_LABEL[u.role] ?? u.role}
              </span>
              <span className="text-slate-700 font-medium">{u.name}</span>
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="btn-secondary"
              >
                خروج
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
