"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Camera,
  CheckCircle2,
  ScanBarcode,
  ShieldAlert,
  UserCheck,
} from "lucide-react";
import { useKombelStore } from "@/lib/store";
import { formatTimeWita } from "@/lib/format";
import { Modal } from "@/components/ui/Modal";
import type { KombelSession, UserProfile } from "@/types/database";

interface KioskScanEntry {
  id: string;
  user: UserProfile;
  statusText: string;
  timestamp: string;
}

export function KioskBarcodeScannerModal({
  session,
  onClose,
}: {
  session: KombelSession | null;
  onClose: () => void;
}) {
  const { data, checkInViaBarcodeKiosk } = useKombelStore();
  const [scanInput, setScanInput] = useState("");
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [lastFeedback, setLastFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [recentScans, setRecentScans] = useState<KioskScanEntry[]>([]);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const lastCodeTimeRef = useRef<{ code: string; at: number }>({
    code: "",
    at: 0,
  });
  const scannerRef = useRef<{ stop: () => Promise<void>; clear: () => void } | null>(
    null
  );

  const processScanPayload = useCallback(
    (payload: string) => {
      if (!session) return;
      const now = Date.now();
      if (
        lastCodeTimeRef.current.code === payload &&
        now - lastCodeTimeRef.current.at < 2500
      ) {
        return;
      }
      lastCodeTimeRef.current = { code: payload, at: now };

      const res = checkInViaBarcodeKiosk({
        session_id: session.id,
        nipOrPayload: payload,
      });

      if (res.ok && res.user) {
        const statusText = res.alreadyCheckedIn
          ? "Sudah tercatat hadir sebelumnya"
          : "Berhasil Check-In via Barcode ID";
        setLastFeedback({
          ok: true,
          message: `${res.user.nama_lengkap} (${res.user.nip_atau_nik}) — ${statusText}`,
        });
        setRecentScans((prev) => [
          {
            id: `${Date.now()}-${res.user!.id}`,
            user: res.user!,
            statusText,
            timestamp: new Date().toISOString(),
          },
          ...prev.slice(0, 9),
        ]);
      } else {
        setLastFeedback({
          ok: false,
          message: res.error ?? "Gagal memindai kartu pegawai.",
        });
      }
    },
    [checkInViaBarcodeKiosk, session]
  );

  useEffect(() => {
    if (!session) return;
    setLastFeedback(null);
    setRecentScans([]);
    setCameraActive(false);
    setCameraError("");
    setTimeout(() => inputRef.current?.focus(), 100);
  }, [session]);

  useEffect(() => {
    if (!session || !cameraActive) return;

    let cancelled = false;
    const regionId = "kombel-kiosk-barcode-reader";

    async function startKioskCamera() {
      try {
        const { Html5Qrcode } = await import("html5-qrcode");
        if (cancelled) return;
        const scanner = new Html5Qrcode(regionId);
        scannerRef.current = scanner;
        await scanner.start(
          { facingMode: "environment" },
          { fps: 12, qrbox: { width: 250, height: 160 } },
          (decoded) => {
            processScanPayload(decoded);
          },
          () => {}
        );
      } catch {
        if (!cancelled) {
          setCameraError(
            "Kamera kiosk tidak tersedia. Gunakan handheld barcode scanner atau input NIP cepat di bawah."
          );
          setCameraActive(false);
        }
      }
    }

    startKioskCamera();

    return () => {
      cancelled = true;
      const inst = scannerRef.current;
      scannerRef.current = null;
      if (inst) {
        inst
          .stop()
          .then(() => inst.clear())
          .catch(() => {});
      }
    };
  }, [cameraActive, processScanPayload, session]);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!scanInput.trim()) return;
    processScanPayload(scanInput);
    setScanInput("");
    inputRef.current?.focus();
  };

  if (!session) return null;

  return (
    <Modal
      open={Boolean(session)}
      onClose={onClose}
      title="Scanner Panitia (Kiosk Mode)"
      subtitle={`Pindai Barcode NIP / QR ID Card peserta untuk sesi: ${session.judul_topik}`}
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-4">
        {/* Handheld Barcode Input */}
        <form onSubmit={handleManualSubmit} className="space-y-2">
          <label className="block text-xs font-semibold text-slate-700">
            Input Handheld Barcode Scanner / Ketik NIP atau NIK
          </label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <ScanBarcode className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-blue-600" />
              <input
                ref={inputRef}
                type="text"
                value={scanInput}
                onChange={(e) => setScanInput(e.target.value)}
                placeholder="Arahkan barcode scanner ke ID Card atau ketik NIP..."
                className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pl-9 pr-3 font-mono text-xs text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="cursor-pointer rounded-xl bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-600 px-4 py-2 text-xs font-semibold text-white"
            >
              Catat Hadir
            </button>
          </div>
        </form>

        {/* Quick Demo Scan Chips */}
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
          <span>Simulasi scan kartu pegawai:</span>
          {data.users.slice(0, 4).map((u) => (
            <button
              key={u.id}
              type="button"
              onClick={() => processScanPayload(u.nip_atau_nik)}
              className="cursor-pointer rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-[10px] font-medium text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
            >
              {u.nama_lengkap.split(",")[0]} ({u.nip_atau_nik.slice(-4)})
            </button>
          ))}
        </div>

        {/* Camera Scanner Toggle */}
        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5">
          <span className="text-xs font-medium text-slate-700">
            Pemindai Kamera Webcam / HP (Barcode 1D & QR)
          </span>
          <button
            type="button"
            onClick={() => setCameraActive((v) => !v)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              cameraActive
                ? "bg-rose-50 text-rose-700 ring-1 ring-rose-200"
                : "bg-blue-600 text-white"
            }`}
          >
            <Camera className="h-3.5 w-3.5" />
            <span>{cameraActive ? "Matikan Kamera" : "Aktifkan Kamera"}</span>
          </button>
        </div>

        {cameraActive && (
          <div
            id="kombel-kiosk-barcode-reader"
            className="min-h-48 overflow-hidden rounded-2xl border border-slate-200 bg-slate-900/5"
          />
        )}
        {cameraError && (
          <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
            {cameraError}
          </p>
        )}

        {/* Instant Scan Result */}
        {lastFeedback && (
          <div
            className={`flex items-center gap-2.5 rounded-xl border p-3 text-xs font-semibold ${
              lastFeedback.ok
                ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                : "border-rose-200 bg-rose-50 text-rose-900"
            }`}
          >
            {lastFeedback.ok ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            ) : (
              <ShieldAlert className="h-4 w-4 shrink-0 text-rose-600" />
            )}
            <span>{lastFeedback.message}</span>
          </div>
        )}

        {/* Live Scan Log */}
        <div className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Log Pemindaian Kiosk Sesi Ini ({recentScans.length})
          </p>
          {recentScans.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-400">
              Belum ada pemindaian pada mode kiosk ini.
            </p>
          ) : (
            <div className="max-h-44 space-y-1.5 overflow-y-auto">
              {recentScans.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <UserCheck className="h-4 w-4 shrink-0 text-emerald-600" />
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-900">
                        {item.user.nama_lengkap}
                      </p>
                      <p className="text-[10px] text-slate-500">
                        {item.statusText}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 font-mono text-[10px] text-slate-500 tabular-nums">
                    {formatTimeWita(item.timestamp)} WITA
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
