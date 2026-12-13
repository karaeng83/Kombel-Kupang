"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Camera,
  CheckCircle2,
  CloudOff,
  KeyRound,
  MapPin,
  QrCode,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { useKombelStore } from "@/lib/store";
import { Modal } from "@/components/ui/Modal";
import type { KombelSession } from "@/types/database";

interface ParticipantQrScannerModalProps {
  open: boolean;
  initialSession?: KombelSession | null;
  onClose: () => void;
}

type CameraStatus = "IDLE" | "REQUESTING" | "ACTIVE" | "ERROR";

export function ParticipantQrScannerModal({
  open,
  initialSession,
  onClose,
}: ParticipantQrScannerModalProps) {
  const {
    data,
    isOnline,
    checkInViaQrToken,
    savePresensiRefleksi,
    queueOfflineQrCheckIn,
    updateOfflineQrRefleksi,
    pushToast,
  } = useKombelStore();

  const [step, setStep] = useState<"SCAN" | "REFLEKSI">("SCAN");
  const [scanTab, setScanTab] = useState<"KAMERA" | "TOKEN">("KAMERA");
  const [selectedSessionId, setSelectedSessionId] = useState<string>("");
  const [tokenInput, setTokenInput] = useState("");
  const [gpsText, setGpsText] = useState<string>("");
  const [cameraStatus, setCameraStatus] = useState<CameraStatus>("IDLE");
  const [cameraError, setCameraError] = useState<string>("");
  const [refleksiText, setRefleksiText] = useState("");
  const [pendingOfflineQueueId, setPendingOfflineQueueId] = useState<
    string | null
  >(null);

  const scannerRef = useRef<{ stop: () => Promise<void>; clear: () => void } | null>(
    null
  );
  const scanProcessedRef = useRef(false);

  const liveOrScheduledSessions = data.kombel_sessions.filter(
    (s) => s.status_sesi === "BERLANGSUNG" || s.status_sesi === "TERJADWAL"
  );

  const stopCamera = useCallback(async () => {
    const inst = scannerRef.current;
    scannerRef.current = null;
    if (inst) {
      try {
        await inst.stop();
        inst.clear();
      } catch {
        // Ignore scanner stop errors if already stopped
      }
    }
  }, []);

  const handleDecodedPayload = useCallback(
    (tokenOrCode: string, sessionIdOverride?: string, deviceHint?: string) => {
      const targetSessionId = sessionIdOverride || selectedSessionId;
      const useOfflineQueue =
        typeof navigator !== "undefined" ? !navigator.onLine : !isOnline;

      if (useOfflineQueue) {
        const queued = queueOfflineQrCheckIn({
          session_id: targetSessionId,
          tokenOrCode,
          koordinat_gps: gpsText || undefined,
          perangkat_info: deviceHint || "PWA Mobile Scanner (Offline)",
        });
        if (queued.ok && queued.queueId) {
          setSelectedSessionId(targetSessionId);
          setPendingOfflineQueueId(queued.queueId);
          setStep("REFLEKSI");
          return true;
        }
        pushToast({
          type: "error",
          title: "Gagal menyimpan antrean offline",
          description: queued.error,
        });
        return false;
      }

      const res = checkInViaQrToken({
        session_id: targetSessionId,
        tokenOrCode,
        koordinat_gps: gpsText || undefined,
        perangkat_info: deviceHint,
      });
      if (res.ok) {
        setSelectedSessionId(targetSessionId);
        setPendingOfflineQueueId(null);
        setStep("REFLEKSI");
        return true;
      }

      pushToast({
        type: "error",
        title: "QR tidak valid",
        description: res.error,
      });
      return false;
    },
    [
      checkInViaQrToken,
      gpsText,
      isOnline,
      pushToast,
      queueOfflineQrCheckIn,
      selectedSessionId,
    ]
  );

  const startCamera = useCallback(async () => {
    if (typeof window === "undefined") return;
    await stopCamera();
    scanProcessedRef.current = false;
    setCameraError("");
    setCameraStatus("REQUESTING");

    const regionId = "kombel-participant-qr-reader";

    try {
      const { Html5Qrcode } = await import("html5-qrcode");
      const regionEl = document.getElementById(regionId);
      if (!regionEl) return;

      const scanner = new Html5Qrcode(regionId);
      scannerRef.current = scanner;

      await scanner.start(
        { facingMode: "environment" },
        {
          fps: 10,
          aspectRatio: 1,
          qrbox: (viewfinderWidth: number, viewfinderHeight: number) => {
            const minDim = Math.min(viewfinderWidth, viewfinderHeight);
            const edge = Math.max(180, Math.min(Math.floor(minDim * 0.8), 320));
            return { width: edge, height: edge };
          },
        },
        (decodedText) => {
          if (scanProcessedRef.current) return;
          scanProcessedRef.current = true;

          let tokenToUse = decodedText;
          let sessionToUse = selectedSessionId;
          try {
            const parsed = JSON.parse(decodedText) as {
              token?: string;
              session_id?: string;
            };
            if (parsed.token) tokenToUse = parsed.token;
            if (parsed.session_id) sessionToUse = parsed.session_id;
          } catch {
            // Raw token text
          }

          const ok = handleDecodedPayload(
            tokenToUse,
            sessionToUse,
            "Kamera Belakang Mobile PWA"
          );
          if (ok) {
            stopCamera();
          } else {
            window.setTimeout(() => {
              scanProcessedRef.current = false;
            }, 1500);
          }
        },
        () => {
          // Ignore frame decode misses
        }
      );

      setCameraStatus("ACTIVE");
    } catch {
      setCameraStatus("ERROR");
      setCameraError(
        "Izin kamera belum aktif atau kamera belakang tidak terdeteksi. Anda dapat mencoba lagi atau gunakan tab Input Token 6-Digit."
      );
    }
  }, [handleDecodedPayload, selectedSessionId, stopCamera]);

  useEffect(() => {
    if (!open) {
      stopCamera();
      setCameraStatus("IDLE");
      return;
    }

    setStep("SCAN");
    setCameraError("");
    setRefleksiText("");
    setPendingOfflineQueueId(null);
    scanProcessedRef.current = false;

    const defaultSession =
      initialSession?.id ??
      liveOrScheduledSessions[0]?.id ??
      data.kombel_sessions[0]?.id ??
      "";
    setSelectedSessionId(defaultSession);

    // Optional non-blocking geolocation capture
    if (typeof navigator !== "undefined" && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setGpsText(
            `${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`
          );
        },
        () => {
          setGpsText("Lokasi browser tidak diaktifkan");
        },
        { timeout: 3000 }
      );
    }
  }, [open, initialSession?.id, stopCamera]);

  // Auto-start camera only if permission is already granted; otherwise show smooth request CTA
  useEffect(() => {
    if (!open || step !== "SCAN" || scanTab !== "KAMERA") {
      stopCamera();
      return;
    }

    let cancelled = false;
    async function checkPermissionAndMaybeStart() {
      try {
        if (
          typeof navigator !== "undefined" &&
          "permissions" in navigator &&
          typeof navigator.permissions.query === "function"
        ) {
          const status = await navigator.permissions.query({
            name: "camera" as PermissionName,
          });
          if (!cancelled && status.state === "granted") {
            await startCamera();
            return;
          }
        }
      } catch {
        // Safari/older browsers do not support permissions.query("camera")
      }
      if (!cancelled) {
        setCameraStatus((prev) => (prev === "ACTIVE" ? prev : "IDLE"));
      }
    }

    checkPermissionAndMaybeStart();

    return () => {
      cancelled = true;
      stopCamera();
    };
  }, [open, step, scanTab, startCamera, stopCamera]);

  const handleTokenSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleDecodedPayload(tokenInput, selectedSessionId, "Input Token Mobile PWA");
  };

  const handleSimulateScan = () => {
    const activeQr =
      data.sesi_qr_tokens.find((t) => t.session_id === selectedSessionId) ??
      data.sesi_qr_tokens[0];
    const targetSession = data.kombel_sessions.find(
      (s) => s.id === selectedSessionId
    );
    const tokenOrCode =
      activeQr?.token_unik ?? targetSession?.kode_presensi ?? "842190";

    handleDecodedPayload(
      tokenOrCode,
      selectedSessionId,
      "Simulasi Scan QR Web"
    );
  };

  const handleRefleksiSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pendingOfflineQueueId) {
      const ok = updateOfflineQrRefleksi(pendingOfflineQueueId, refleksiText);
      if (ok) onClose();
      return;
    }
    const ok = savePresensiRefleksi(selectedSessionId, refleksiText);
    if (ok) {
      onClose();
    }
  };

  const activeTokenHint = data.sesi_qr_tokens.find(
    (t) => t.session_id === selectedSessionId
  );

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={
        step === "SCAN"
          ? "Scan QR Presensi Sesi"
          : "Lengkapi Catatan Refleksi Belajar"
      }
      subtitle={
        step === "SCAN"
          ? "Prioritas kamera belakang ponsel atau masukkan token 6-digit."
          : "Syarat wajib pengakuan Jam Pelajaran (JP) dan penerbitan sertifikat."
      }
    >
      {step === "SCAN" ? (
        <div className="space-y-4">
          {!isOnline && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
              <CloudOff className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <div>
                <p className="font-semibold">Mode Antrean Offline Aktif</p>
                <p className="mt-0.5 text-[11px] text-amber-800">
                  Hasil scan QR tetap direkam secara lokal di HP Anda dan
                  otomatis tersinkronisasi saat sinyal kembali.
                </p>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Pilih Sesi Berlangsung / Terjadwal
            </label>
            <select
              value={selectedSessionId}
              onChange={(e) => setSelectedSessionId(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            >
              {liveOrScheduledSessions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.judul_topik}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setScanTab("KAMERA")}
              className={`flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-lg py-2 transition ${
                scanTab === "KAMERA"
                  ? "bg-white text-blue-700 shadow-xs"
                  : "text-slate-600"
              }`}
            >
              <Camera className="h-4 w-4" />
              <span>Kamera QR</span>
            </button>
            <button
              type="button"
              onClick={() => setScanTab("TOKEN")}
              className={`flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-lg py-2 transition ${
                scanTab === "TOKEN"
                  ? "bg-white text-blue-700 shadow-xs"
                  : "text-slate-600"
              }`}
            >
              <KeyRound className="h-4 w-4" />
              <span>Token 6-Digit</span>
            </button>
          </div>

          {scanTab === "KAMERA" ? (
            <div className="space-y-3">
              <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-950/5">
                <div
                  id="kombel-participant-qr-reader"
                  className="min-h-[280px] w-full sm:min-h-[300px]"
                />

                {cameraStatus !== "ACTIVE" && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-50/95 p-5 text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-700 via-blue-600 to-cyan-600 text-white shadow-md">
                      <Camera className="h-6 w-6" />
                    </div>
                    <p className="mt-3 text-xs font-bold text-slate-900">
                      {cameraStatus === "REQUESTING"
                        ? "Membuka Kamera Belakang..."
                        : cameraStatus === "ERROR"
                        ? "Kamera Memerlukan Izin"
                        : "Siap Memindai QR Presensi"}
                    </p>
                    <p className="mt-1 max-w-xs text-[11px] leading-relaxed text-slate-600">
                      {cameraStatus === "ERROR" && cameraError
                        ? cameraError
                        : "Izinkan akses kamera belakang ponsel untuk membidik QR Code proyektor atau layar Zoom secara otomatis."}
                    </p>

                    {cameraStatus !== "REQUESTING" && (
                      <button
                        type="button"
                        onClick={startCamera}
                        className="mt-3 inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:opacity-95"
                      >
                        {cameraStatus === "ERROR" ? (
                          <>
                            <RefreshCw className="h-4 w-4" />
                            <span>Coba Aktifkan Kamera Lagi</span>
                          </>
                        ) : (
                          <>
                            <Camera className="h-4 w-4" />
                            <span>Aktifkan Kamera Belakang</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleSimulateScan}
                className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs font-semibold text-blue-700 hover:bg-blue-100"
              >
                <Sparkles className="h-4 w-4" />
                <span>Simulasi Scan QR Sesi Aktif (Demo Tanpa Kamera)</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleTokenSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Kode Token 6-Digit atau Kode Sesi
                </label>
                <input
                  type="text"
                  required
                  value={tokenInput}
                  onChange={(e) => setTokenInput(e.target.value)}
                  placeholder="Contoh: 842190"
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3 py-2.5 font-mono text-sm tracking-widest text-slate-900 focus:border-blue-600 focus:outline-none"
                />
                {activeTokenHint && (
                  <p className="mt-1.5 text-[11px] text-slate-500">
                    Token aktif saat ini:{" "}
                    <code className="font-mono font-bold text-blue-700">
                      {activeTokenHint.kode_cadangan}
                    </code>
                  </p>
                )}
              </div>
              <button
                type="submit"
                className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-600 px-4 py-2.5 text-xs font-semibold text-white"
              >
                <QrCode className="h-4 w-4" />
                <span>Validasi Token & Check-In</span>
              </button>
            </form>
          )}

          {gpsText && (
            <p className="flex items-center gap-1.5 text-[11px] text-slate-500">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-blue-600" />
              <span className="truncate">Koordinat perangkat: {gpsText}</span>
            </p>
          )}
        </div>
      ) : (
        <form onSubmit={handleRefleksiSubmit} className="space-y-4">
          <div
            className={`flex items-center gap-2 rounded-xl border p-3 text-xs ${
              pendingOfflineQueueId
                ? "border-amber-200 bg-amber-50 text-amber-900"
                : "border-emerald-200 bg-emerald-50 text-emerald-900"
            }`}
          >
            {pendingOfflineQueueId ? (
              <CloudOff className="h-4 w-4 shrink-0 text-amber-600" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            )}
            <span>
              {pendingOfflineQueueId
                ? "Scan QR tersimpan di antrean offline! Lengkapi refleksi belajar agar ikut tersinkronisasi saat sinyal kembali."
                : "Kehadiran Anda via QR telah tercatat! Lengkapi refleksi belajar untuk syarat klaim sertifikat JP."}
            </span>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Catatan Refleksi Singkat (Hal baru yang dipelajari)
            </label>
            <textarea
              required
              rows={4}
              value={refleksiText}
              onChange={(e) => setRefleksiText(e.target.value)}
              placeholder="Tuliskan pengetahuan baru dan rencana implementasinya di bidang Anda..."
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="submit"
              className="min-h-[44px] w-full cursor-pointer rounded-xl bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-600 px-4 py-2.5 text-xs font-semibold text-white sm:w-auto"
            >
              Simpan Refleksi Belajar
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
