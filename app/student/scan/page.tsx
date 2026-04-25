"use client";

/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useRef, useState } from "react";

export default function StudentScanPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const [scanned, setScanned] = useState<string | null>(null);

  useEffect(() => {
    let scanner: any = null;
    let cancelled = false;

    (async () => {
      setStarting(true);
      try {
        const mod: any = await import("html5-qrcode");
        const Html5Qrcode = mod.Html5Qrcode;
        if (!containerRef.current) return;
        scanner = new Html5Qrcode(containerRef.current.id);
        await scanner.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 250, height: 250 } },
          (decodedText: string) => {
            if (cancelled) return;
            setScanned(decodedText);
            try {
              const u = new URL(decodedText, window.location.origin);
              if (u.pathname === "/scan") {
                window.location.href = u.toString();
              } else {
                setError("رمز QR غير صالح لهذا النظام");
              }
            } catch {
              setError("رمز QR غير صالح");
            }
            scanner?.stop().catch(() => {});
          },
          () => {}
        );
      } catch (e: unknown) {
        const msg = e instanceof Error ? e.message : String(e);
        setError("تعذّر فتح الكاميرا: " + msg);
      } finally {
        setStarting(false);
      }
    })();

    return () => {
      cancelled = true;
      try {
        scanner?.stop?.().catch(() => {});
        scanner?.clear?.();
      } catch {}
    };
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">مسح رمز QR للمحاضرة</h1>
      <p className="text-slate-600 text-sm">
        وجّه الكاميرا إلى رمز QR المعروض على شاشة المعلم.
      </p>
      <div
        id="qr-reader"
        ref={containerRef}
        className="rounded-xl overflow-hidden border border-slate-200 bg-black aspect-square max-w-md mx-auto"
      />
      {starting && (
        <div className="text-center text-sm text-slate-500">
          جارٍ تشغيل الكاميرا…
        </div>
      )}
      {scanned && !error && (
        <div className="rounded-lg bg-emerald-50 text-emerald-700 p-3 text-center text-sm">
          تم القراءة، جارٍ التحقق…
        </div>
      )}
      {error && (
        <div className="rounded-lg bg-rose-50 text-rose-700 p-3 text-center text-sm">
          {error}
        </div>
      )}
    </div>
  );
}
