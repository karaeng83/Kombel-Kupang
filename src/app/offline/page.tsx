"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  CloudOff,
  Home,
  QrCode,
  RefreshCw,
  WifiOff,
} from "lucide-react";
import { DiskominfoLogo } from "@/components/ui/DiskominfoLogo";

const OFFLINE_QR_QUEUE_KEY = "kombel_offline_qr_queue_v1";

export default function OfflinePage() {
  const [queuedCount, setQueuedCount] = useState(0);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(OFFLINE_QR_QUEUE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setQueuedCount(parsed.length);
        }
      }
    } catch {
      // Ignore storage read errors
    }
  }, []);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-10 text-slate-900">
      <div className="w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-xl">
        <div className="bg-gradient-to-br from-blue-700 via-blue-600 to-cyan-600 px-6 py-7 text-white">
          <div className="flex items-center gap-3.5">
            <DiskominfoLogo size="lg" framed />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-100">
                Mode Offline PWA
              </p>
              <h1 className="text-xl font-bold leading-snug">
                Kombel Diskominfo Kupang
              </h1>
            </div>
          </div>

          <div className="mt-5 flex items-start gap-3 rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-xs">
            <WifiOff className="mt-0.5 h-6 w-6 shrink-0 text-cyan-200" />
            <div>
              <p className="text-sm font-semibold">
                Koneksi Internet Tidak Terjangkau
              </p>
              <p className="mt-1 text-xs leading-relaxed text-blue-50">
                Halaman ini belum tersimpan di cache perangkat Anda. Materi{" "}
                <strong>Bank Pengetahuan</strong> yang pernah Anda buka tetap
                dapat diakses secara offline.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-4 p-6">
          {queuedCount > 0 && (
            <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-900">
              <CloudOff className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
              <div className="text-xs">
                <p className="font-bold">
                  {queuedCount} Antrean Scan QR Presensi Tersimpan Lokal
                </p>
                <p className="mt-0.5 leading-relaxed text-amber-800">
                  Data presensi Anda aman di perangkat dan akan tersinkronisasi
                  otomatis segera setelah sinyal internet kembali stabil.
                </p>
              </div>
            </div>
          )}

          <div className="grid gap-2.5 sm:grid-cols-2">
            <Link
              href="/repositori"
              className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
            >
              <BookOpen className="h-4 w-4" />
              <span>Buka Bank Pengetahuan</span>
            </Link>
            <Link
              href="/sesi"
              className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <QrCode className="h-4 w-4 text-blue-600" />
              <span>Jadwal & Scan QR</span>
            </Link>
          </div>

          <div className="flex flex-col gap-2 pt-2 sm:flex-row">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:opacity-95"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Coba Muat Ulang</span>
            </button>
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              <Home className="h-4 w-4" />
              <span>Beranda</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
