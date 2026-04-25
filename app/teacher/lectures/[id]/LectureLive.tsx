"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { useRouter } from "next/navigation";

type AttendanceRow = {
  id: string;
  scannedAt: string;
  status: "present" | "late" | "absent";
  studentId: string;
  studentName: string;
  studentEmail: string;
};

export function LectureLive({
  lectureId,
  initialStatus,
  rotationSeconds,
}: {
  lectureId: string;
  initialStatus: "scheduled" | "active" | "ended";
  rotationSeconds: number;
}) {
  const router = useRouter();
  const [status, setStatus] = useState(initialStatus);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [ttl, setTtl] = useState(rotationSeconds);
  const [attendance, setAttendance] = useState<AttendanceRow[]>([]);
  const [loadingAction, setLoadingAction] = useState(false);
  const tickRef = useRef<NodeJS.Timeout | null>(null);
  const fetchedAtRef = useRef<number>(0);

  const refreshQR = useCallback(async () => {
    const r = await fetch(`/api/lectures/${lectureId}/qr`, {
      cache: "no-store",
    });
    if (!r.ok) return;
    const data = await r.json();
    setTtl(data.ttl ?? rotationSeconds);
    fetchedAtRef.current = Date.now();
    const png = await QRCode.toDataURL(data.url, {
      errorCorrectionLevel: "M",
      width: 480,
      margin: 1,
    });
    setQrDataUrl(png);
  }, [lectureId, rotationSeconds]);

  const refreshAttendance = useCallback(async () => {
    const r = await fetch(`/api/lectures/${lectureId}/attendance`, {
      cache: "no-store",
    });
    if (!r.ok) return;
    const data = await r.json();
    setAttendance(data.attendance ?? []);
  }, [lectureId]);

  useEffect(() => {
    if (status !== "active") return;
    refreshQR();
    refreshAttendance();
    tickRef.current = setInterval(() => {
      const elapsed = Math.floor((Date.now() - fetchedAtRef.current) / 1000);
      const remaining = Math.max(0, (ttl ?? rotationSeconds) - elapsed);
      if (remaining <= 0) {
        refreshQR();
      } else {
        setTtl(remaining);
      }
    }, 1000);
    const att = setInterval(refreshAttendance, 4000);
    return () => {
      if (tickRef.current) clearInterval(tickRef.current);
      clearInterval(att);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  async function startSession() {
    setLoadingAction(true);
    const r = await fetch(`/api/lectures/${lectureId}/start`, {
      method: "POST",
    });
    setLoadingAction(false);
    if (r.ok) {
      setStatus("active");
      router.refresh();
    }
  }

  async function endSession() {
    if (!confirm("هل تريد إنهاء المحاضرة؟")) return;
    setLoadingAction(true);
    const r = await fetch(`/api/lectures/${lectureId}/end`, { method: "POST" });
    setLoadingAction(false);
    if (r.ok) {
      setStatus("ended");
      router.refresh();
    }
  }

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <div className="card flex flex-col items-center text-center">
        <div className="text-sm text-slate-500 mb-1">الحالة</div>
        <div
          className={`badge mb-4 ${
            status === "active"
              ? "bg-emerald-50 text-emerald-700"
              : status === "ended"
              ? "bg-slate-100 text-slate-600"
              : "bg-amber-50 text-amber-700"
          }`}
        >
          {status === "active"
            ? "نشطة"
            : status === "ended"
            ? "منتهية"
            : "مجدولة"}
        </div>

        {status !== "active" && (
          <button
            className="btn-primary"
            onClick={startSession}
            disabled={loadingAction || status === "ended"}
          >
            {status === "ended" ? "انتهت" : "بدء المحاضرة وتشغيل QR"}
          </button>
        )}

        {status === "active" && (
          <>
            <div className="bg-white rounded-xl border p-4">
              {qrDataUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={qrDataUrl} alt="QR" className="w-72 h-72" />
              ) : (
                <div className="w-72 h-72 grid place-items-center text-slate-400">
                  جارٍ التوليد…
                </div>
              )}
            </div>
            <div className="mt-4 w-full">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500">يتجدد خلال</span>
                <span className="font-bold text-lg">{ttl}s</span>
              </div>
              <div className="mt-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-sky-500 transition-all"
                  style={{
                    width: `${Math.min(100, (ttl / rotationSeconds) * 100)}%`,
                  }}
                />
              </div>
            </div>

            <button
              className="btn-danger mt-4"
              onClick={endSession}
              disabled={loadingAction}
            >
              إنهاء المحاضرة
            </button>
          </>
        )}
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-bold">الحاضرون ({attendance.length})</h2>
          <button
            className="text-sky-700 text-sm"
            onClick={refreshAttendance}
          >
            تحديث
          </button>
        </div>
        {attendance.length === 0 ? (
          <div className="text-sm text-slate-500">
            في انتظار أول مسح…
          </div>
        ) : (
          <ul className="divide-y text-sm max-h-[480px] overflow-auto">
            {attendance.map((a) => (
              <li key={a.id} className="py-2 flex items-center justify-between">
                <div>
                  <div className="font-medium">{a.studentName}</div>
                  <div className="text-xs text-slate-500" dir="ltr">
                    {a.studentEmail}
                  </div>
                </div>
                <div className="text-left">
                  <span
                    className={`badge ${
                      a.status === "present"
                        ? "bg-emerald-50 text-emerald-700"
                        : a.status === "late"
                        ? "bg-amber-50 text-amber-700"
                        : "bg-rose-50 text-rose-700"
                    }`}
                  >
                    {a.status === "present"
                      ? "حاضر"
                      : a.status === "late"
                      ? "متأخر"
                      : "غائب"}
                  </span>
                  <div className="text-xs text-slate-500 mt-1">
                    {new Date(a.scannedAt).toLocaleTimeString("ar-EG")}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-3 text-xs text-slate-500">
          ملاحظة: ينضم الطلاب أولاً للمادة بكود{" "}
          <span className="font-mono">CODE</span> من صفحة الانضمام، ثم يمسحون QR
          أثناء المحاضرة.
        </div>
      </div>
    </div>
  );
}
