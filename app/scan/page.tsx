import { Suspense } from "react";
import ScanClient from "./ScanClient";

export const dynamic = "force-dynamic";

export default function ScanPage() {
  return (
    <Suspense fallback={<div className="p-6 text-center">جارٍ التحميل…</div>}>
      <ScanClient />
    </Suspense>
  );
}
