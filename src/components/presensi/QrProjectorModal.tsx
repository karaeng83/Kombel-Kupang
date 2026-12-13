"use client";

import React, { useCallback, useEffect, useState } from "react";
import QRCode from "qrcode";
import { Clock, RefreshCw, ShieldCheck, Users, X } from "lucide-react";
import { useKombelStore } from "@/lib/store";
import {
  formatDateWita,
  formatJp,
  formatTimeRangeWita,
} from "@/lib/format";
import type { KombelSession, SesiQrToken, TipePresensi } from "@/types/database";
import { DiskominfoLogo } from "@/components/ui/DiskominfoLogo";

const ROTATE_SECONDS = 60;

export function QrProjectorModal({
  session,
  onClose,
}: {
  session: KombelSession | null;
  onClose: () => void;
}) {
  const { data, generateQrToken } = useKombelStore();
  const [tipe, setTipe] = useState<TipePresensi>("CHECK_IN");
  const [activeToken, setActiveToken] = useState<SesiQrToken | null>(null);
  const [qrImageUrl, setQrImageUrl] = useState<string>("");
  const [secondsLeft, setSecondsLeft] = useState<number>(ROTATE_SECONDS);

  const rotateToken = useCallback(
    (targetSessionId: string, targetTipe: TipePresensi) => {
      const token = generateQrToken(targetSessionId, targetTipe, ROTATE_SECONDS);
      setActiveToken(token);
      setSecondsLeft(ROTATE_SECONDS);
    },
    [generateQrToken]
  );

  useEffect(() => {
    if (!session) return;
    rotateToken(session.id, tipe);
  }, [session, tipe, rotateToken]);

  useEffect(() => {
    if (!session) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          rotateToken(session.id, tipe);
          return ROTATE_SECONDS;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [session, tipe, rotateToken]);

  useEffect(() => {
    if (!activeToken || !session) return;
    const payload = JSON.stringify({
      app: "KOMBEL-DISKOMINFO-KUPANG",
      session_id: session.id,
      token: activeToken.token_unik,
      kode: activeToken.kode_cadangan,
      tipe: activeToken.tipe_presensi,
    });
    QRCode.toDataURL(payload, {
      width: 360,
      margin: 2,
      color: { dark: "#0f172a", light: "#ffffff" },
    }).then(setQrImageUrl);
  }, [activeToken, session]);

  useEffect(() => {
    if (!session) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [session, onClose]);

  if (!session) return null;

  const group = data.kombel_groups.find((g) => g.id === session.kombel_id);
  const hadirCount = data.kombel_presensi.filter(
    (p) => p.session_id === session.id && p.status_hadir === "HADIR"
  ).length;
  const pct = Math.round((secondsLeft / ROTATE_SECONDS) * 100);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Proyektor QR Code Presensi"
      className="fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto bg-gradient-to-br from-blue-900 via-blue-700 to-cyan-600 p-4 text-white sm:p-8"
    >
      {/* Top Bar */}
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <DiskominfoLogo size="md" framed />
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-sm">
            <ShieldCheck className="h-4 w-4 text-cyan-200" />
            <span>Dynamic QR Anti-Titip Absen</span>
          </span>
          <span className="hidden rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-100 ring-1 ring-emerald-300/40 sm:inline-flex">
            <Users className="mr-1.5 h-3.5 w-3.5" />
            {hadirCount} Hadir Tercatat
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl bg-white/15 p-1 text-xs font-semibold">
            {(["CHECK_IN", "CHECK_OUT"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTipe(t)}
                className={`cursor-pointer rounded-lg px-3 py-1.5 transition ${
                  tipe === t
                    ? "bg-white text-blue-800 shadow-xs"
                    : "text-white/80 hover:text-white"
                }`}
              >
                {t === "CHECK_IN" ? "Check-In" : "Check-Out"}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup mode proyektor"
            className="cursor-pointer rounded-xl bg-white/15 p-2.5 text-white transition hover:bg-white/25"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Main Projector Center Card */}
      <div className="mx-auto my-6 grid w-full max-w-5xl items-center gap-8 rounded-3xl border border-white/20 bg-white/10 p-6 backdrop-blur-md sm:p-10 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-6">
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-cyan-200">
            {group?.kode_kombel} • {group?.nama_kombel}
          </p>
          <h2 className="text-2xl font-bold leading-tight sm:text-3xl">
            {session.judul_topik}
          </h2>
          <div className="flex flex-wrap items-center gap-3 text-xs text-blue-100">
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Clock className="h-4 w-4 text-cyan-200" />
              {formatDateWita(session.waktu_mulai)} •{" "}
              {formatTimeRangeWita(session.waktu_mulai, session.waktu_selesai)}
            </span>
            <span className="rounded-lg bg-white/20 px-2.5 py-0.5 font-bold text-white tabular-nums">
              {formatJp(session.bobot_jp)} JP
            </span>
          </div>

          {/* 6-Digit Backup Code */}
          <div className="rounded-2xl border border-white/20 bg-slate-950/30 p-4">
            <p className="text-[11px] font-medium text-blue-100">
              Kode Token Cadangan 6-Digit (jika kamera bermasalah):
            </p>
            <div className="mt-1.5 flex items-center justify-between gap-3">
              <span className="font-mono text-3xl font-bold tracking-[0.2em] text-cyan-200 tabular-nums">
                {activeToken?.kode_cadangan ?? "------"}
              </span>
              <button
                type="button"
                onClick={() => rotateToken(session.id, tipe)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-white/15 px-3 py-2 text-xs font-semibold text-white hover:bg-white/25"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Rotasi QR</span>
              </button>
            </div>
          </div>

          {/* Countdown Bar */}
          <div>
            <div className="flex items-center justify-between text-xs text-blue-100 tabular-nums">
              <span>Rotasi QR otomatis setiap 60 detik</span>
              <span className="font-bold text-white">{secondsLeft} detik</span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/20">
              <div
                className="h-full rounded-full bg-cyan-300 transition-all duration-1000"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Large QR Code Box */}
        <div className="flex flex-col items-center justify-center lg:col-span-6">
          <div className="rounded-3xl bg-white p-5 shadow-2xl">
            {qrImageUrl ? (
              <img
                src={qrImageUrl}
                alt="QR Code Presensi Dinamis"
                className="h-64 w-64 sm:h-80 sm:w-80"
              />
            ) : (
              <div className="flex h-64 w-64 items-center justify-center text-xs text-slate-400">
                Membuat QR Code...
              </div>
            )}
          </div>
          <p className="mt-3 font-mono text-[11px] text-cyan-100">
            Token: {activeToken?.token_unik}
          </p>
        </div>
      </div>

      <p className="text-center text-xs text-blue-100">
        Peserta membuka menu <strong>Jadwal & Sesi Belajar</strong> → klik{" "}
        <strong>Scan QR Presensi</strong> lalu arahkan kamera ke layar ini.
      </p>
    </div>
  );
}
