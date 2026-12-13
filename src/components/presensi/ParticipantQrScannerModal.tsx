"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Camera,
  CheckCircle2,
  KeyRound,
  MapPin,
  QrCode,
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

export function ParticipantQrScannerModal({
  open,
  initialSession,
  onClose,
}: ParticipantQrScannerModalProps) {
  const {
    data,
    checkInViaQrToken,
    savePresensiRefleksi,
    pushToast,
  } = useKombelStore();

  const [step, setStep] = useState<"SCAN" | "REFLEKSI">("SCAN");
  const [scanTab, setScanTab] = useState<"KAMERA" | "TOKEN">("KAMERA");
  const [selectedSessionId, setSelectedSessionId] = useState<string>("");
  const [tokenInput, setTokenInput] = useState("");
  const [gpsText, setGpsText] = useState<string>("");
  const [cameraError, setCameraError] = useState<string>("");
  const [refleksiText, setRefleksiText] = useState("");
  const scannerRef = useRef<{ stop: () => Promise<void>; clear: () => void } | null>(
    null
  );

  const liveOrScheduledSessions = data.kombel_sessions.filter(
    (s) => s.status_sesi === "BERLANGSUNG" || s.status_sesi === "TERJADWAL"
  );

  useEffect(() => {
    if (!open) return;
    setStep("SCAN");
    setCameraError("");
    setRefleksiText("");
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
  }, [open, initialSession?.id]);

  // Manage html5-qrcode camera lifecycle
  useEffect(() => {
    if (!open || step !== "SCAN" || scanTab !== "KAMERA") return;

    let cancelled = false;
    const regionId = "kombel-participant-qr-reader";

    async function startCamera() {
      try {
        const { Html5Qrcode } = await import("html5-qrcode");
        if (cancelled) return;
        const scanner = new Html5Qrcode(regionId);
        scannerRef.current = scanner;
        await scanner.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 220, height: 220 } },
          (decodedText) => {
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
            const res = checkInViaQrToken({
              session_id: sessionToUse,
              tokenOrCode: tokenToUse,
              koordinat_gps: gpsText || undefined,
            });
            if (res.ok) {
              setSelectedSessionId(sessionToUse);
              setStep("REFLEKSI");
            } else {
              pushToast({
                type: "error",
                title: "QR tidak valid",
                description: res.error,
              });
            }
          },
          () => {
            // Ignore frame decode misses
          }
        );
      } catch {
        if (!cancelled) {
          setCameraError(
            "Kamera tidak terdeteksi atau izin kamera ditolak. Gunakan tab Input Token 6-Digit atau tombol Simulasi Scan."
          );
        }
      }
    }

    startCamera();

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
  }, [open, step, scanTab, selectedSessionId, gpsText, checkInViaQrToken, pushToast]);

  const handleTokenSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = checkInViaQrToken({
      session_id: selectedSessionId,
      tokenOrCode: tokenInput,
      koordinat_gps: gpsText || undefined,
    });
    if (res.ok) {
      setStep("REFLEKSI");
    } else {
      pushToast({
        type: "error",
        title: "Validasi token gagal",
        description: res.error,
      });
    }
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
    const res = checkInViaQrToken({
      session_id: selectedSessionId,
      tokenOrCode,
      koordinat_gps: gpsText || "-10.0752, 123.8675 (Oelamasi)",
      perangkat_info: "Simulasi Scan QR Web",
    });
    if (res.ok) {
      setStep("REFLEKSI");
    } else {
      pushToast({
        type: "error",
        title: "Gagal melakukan scan",
        description: res.error,
      });
    }
  };

  const handleRefleksiSubmit = (e: React.FormEvent) => {
    e.preventDefault();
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
          ? "Arahkan kamera ke QR Code proyektor/Zoom atau masukkan token 6-digit."
          : "Syarat wajib pengakuan Jam Pelajaran (JP) dan penerbitan sertifikat."
      }
    >
      {step === "SCAN" ? (
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700">
              Pilih Sesi Berlangsung / Terjadwal
            </label>
            <select
              value={selectedSessionId}
              onChange={(e) => setSelectedSessionId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            >
              {liveOrScheduledSessions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.judul_topik}
                </option>
              ))}
            </select>
          </div>

          <div className="inline-flex w-full rounded-xl bg-slate-100 p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setScanTab("KAMERA")}
              className={`flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg py-1.5 transition ${
                scanTab === "KAMERA"
                  ? "bg-white text-blue-700 shadow-xs"
                  : "text-slate-600"
              }`}
            >
              <Camera className="h-3.5 w-3.5" />
              <span>Kamera QR</span>
            </button>
            <button
              type="button"
              onClick={() => setScanTab("TOKEN")}
              className={`flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg py-1.5 transition ${
                scanTab === "TOKEN"
                  ? "bg-white text-blue-700 shadow-xs"
                  : "text-slate-600"
              }`}
            >
              <KeyRound className="h-3.5 w-3.5" />
              <span>Input Token 6-Digit</span>
            </button>
          </div>

          {scanTab === "KAMERA" ? (
            <div className="space-y-3">
              <div
                id="kombel-participant-qr-reader"
                className="min-h-56 overflow-hidden rounded-2xl border border-slate-200 bg-slate-900/5"
              />
              {cameraError && (
                <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                  {cameraError}
                </p>
              )}
              <button
                type="button"
                onClick={handleSimulateScan}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs font-semibold text-blue-700 hover:bg-blue-100"
              >
                <Sparkles className="h-3.5 w-3.5" />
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
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 font-mono text-sm tracking-widest text-slate-900 focus:border-blue-600 focus:outline-none"
                />
                {activeTokenHint && (
                  <p className="mt-1 text-[11px] text-slate-500">
                    Token aktif saat ini:{" "}
                    <code className="font-mono font-bold text-blue-700">
                      {activeTokenHint.kode_cadangan}
                    </code>
                  </p>
                )}
              </div>
              <button
                type="submit"
                className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-600 px-4 py-2.5 text-xs font-semibold text-white"
              >
                <QrCode className="h-4 w-4" />
                <span>Validasi Token & Check-In</span>
              </button>
            </form>
          )}

          {gpsText && (
            <p className="flex items-center gap-1.5 text-[11px] text-slate-500">
              <MapPin className="h-3.5 w-3.5 text-blue-600" />
              <span>Koordinat perangkat: {gpsText}</span>
            </p>
          )}
        </div>
      ) : (
        <form onSubmit={handleRefleksiSubmit} className="space-y-4">
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>
              Kehadiran Anda via QR telah tercatat! Lengkapi refleksi belajar
              untuk syarat klaim sertifikat JP.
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
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="submit"
              className="cursor-pointer rounded-xl bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-600 px-4 py-2 text-xs font-semibold text-white"
            >
              Simpan Refleksi Belajar
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
