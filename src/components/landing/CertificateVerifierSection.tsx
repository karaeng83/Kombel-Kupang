"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Award,
  CheckCircle2,
  ExternalLink,
  Search,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { useKombelStore } from "@/lib/store";
import {
  verifyPublicCertificate,
  type VerifiedCertificateResult,
} from "@/lib/public-data";
import { generateCertificateQrDataUrl } from "@/lib/certificate-pdf";
import {
  formatDateLongWita,
  formatJp,
  PERAN_PENERIMA_LABELS,
} from "@/lib/format";

interface CertificateVerifierFormProps {
  variant?: "banner" | "modal";
}

export function CertificateVerifierForm({
  variant = "banner",
}: CertificateVerifierFormProps) {
  const { data } = useKombelStore();
  const [nomorInput, setNomorInput] = useState("893.3/KOMBEL-DKI/001/XI/2026");
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState<VerifiedCertificateResult | null>(null);
  const [qrPreviewUrl, setQrPreviewUrl] = useState<string>("");

  const handleCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nomorInput.trim()) return;
    setChecking(true);
    try {
      const verified = await verifyPublicCertificate(nomorInput, data);
      setResult(verified);
      if (verified.found && verified.certificate) {
        const qr = await generateCertificateQrDataUrl(
          verified.certificate.nomor_sertifikat
        );
        setQrPreviewUrl(qr);
      } else {
        setQrPreviewUrl("");
      }
    } finally {
      setChecking(false);
    }
  };

  const isBanner = variant === "banner";

  return (
    <div className="space-y-4">
      <form
        onSubmit={handleCheck}
        className="flex flex-col gap-2.5 sm:flex-row sm:items-center"
      >
        <div className="relative flex-1">
          <Search
            className={`pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 ${
              isBanner ? "text-blue-200" : "text-slate-400"
            }`}
          />
          <input
            type="text"
            value={nomorInput}
            onChange={(e) => setNomorInput(e.target.value)}
            placeholder="Masukkan Nomor Sertifikat (misal: 893.3/KOMBEL-DKI/001/XI/2026)"
            aria-label="Masukkan Nomor Sertifikat"
            className={`w-full rounded-xl py-2.5 pl-10 pr-3 font-mono text-xs focus:outline-none ${
              isBanner
                ? "border border-white/25 bg-white/10 text-white placeholder:text-blue-200 focus:border-white focus:bg-white/15"
                : "border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:border-blue-600"
            }`}
          />
        </div>
        <button
          type="submit"
          disabled={checking}
          className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-bold shadow-sm transition disabled:opacity-60 ${
            isBanner
              ? "bg-white text-blue-900 hover:bg-blue-50"
              : "bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-600 text-white hover:opacity-95"
          }`}
        >
          <ShieldCheck className="h-4 w-4" />
          <span>{checking ? "Memeriksa..." : "Cek Sertifikat"}</span>
        </button>
      </form>

      <div
        className={`flex flex-wrap items-center gap-2 text-[11px] ${
          isBanner ? "text-blue-100" : "text-slate-500"
        }`}
      >
        <span>Contoh nomor sah:</span>
        {[
          "893.3/KOMBEL-DKI/001/XI/2026",
          "893.3/KOMBEL-DKI/002/XI/2026",
        ].map((sample) => (
          <button
            key={sample}
            type="button"
            onClick={() => setNomorInput(sample)}
            className={`cursor-pointer rounded-md px-2 py-0.5 font-mono text-[10px] transition ${
              isBanner
                ? "bg-white/15 text-white hover:bg-white/25"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            {sample}
          </button>
        ))}
      </div>

      {/* Verification Result */}
      {result && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 text-slate-900 shadow-md">
          {result.found && result.certificate ? (
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Sertifikat Sah & Terdaftar (TTE BSrE)</span>
                  </span>
                  <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                    {PERAN_PENERIMA_LABELS[result.certificate.peran_penerima]}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md bg-cyan-50 px-2 py-0.5 text-[11px] font-bold text-cyan-800 tabular-nums">
                    <Award className="h-3 w-3" />
                    {formatJp(result.certificate.jumlah_jp)} JP
                  </span>
                </div>

                <div>
                  <p className="text-sm font-bold text-slate-900">
                    {result.recipient?.nama_lengkap ?? "Pegawai Terdaftar"}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    NIP/NIK: {result.recipient?.nip_atau_nik ?? "-"} •{" "}
                    {result.recipient?.bidang_unit_kerja ?? "-"}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-3 text-xs">
                  <p className="font-semibold text-slate-800">
                    {result.sessionTitle ?? "Kegiatan Komunitas Belajar"}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {result.groupName} • Terbit{" "}
                    {formatDateLongWita(result.certificate.issued_at)} (WITA)
                  </p>
                </div>

                <Link
                  href={`/verifikasi/${result.certificate.nomor_sertifikat}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-800"
                >
                  <span>Buka Halaman Verifikasi Resmi</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </div>

              {qrPreviewUrl && (
                <div className="shrink-0 self-start rounded-xl border border-slate-200 bg-white p-2 text-center">
                  <img
                    src={qrPreviewUrl}
                    alt={`QR ${result.certificate.nomor_sertifikat}`}
                    className="h-28 w-28"
                  />
                  <p className="mt-1 font-mono text-[9px] text-slate-500">
                    Scan QR
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-3 text-rose-800">
              <ShieldAlert className="h-6 w-6 shrink-0 text-rose-600" />
              <div>
                <p className="text-xs font-bold">
                  Nomor Sertifikat Tidak Ditemukan
                </p>
                <p className="text-[11px] text-rose-700">
                  Pastikan penulisan nomor sertifikat sesuai dokumen resmi
                  Diskominfo Kabupaten Kupang.
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function CertificateVerifierSection() {
  return (
    <section
      id="verifikasi"
      className="mx-auto w-full max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8"
    >
      <div className="w-full max-w-full overflow-hidden rounded-3xl bg-gradient-to-r from-blue-900 via-blue-800 to-sky-700 p-5 text-white shadow-xl sm:p-10">
        <div className="grid min-w-0 items-center gap-6 sm:gap-8 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold text-cyan-200">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Public QR & Nomor Verifier</span>
            </span>
            <h2 className="mt-3 text-xl font-bold leading-snug sm:text-2xl">
              Verifikasi Keaslian Sertifikat Kombel Diskominfo Kupang
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-blue-100">
              Setiap sertifikat Jam Pelajaran (JP) yang diterbitkan dilengkapi
              nomor register resmi dan QR Code terhubung dengan TTE BSrE.
            </p>
          </div>

          <div className="min-w-0 lg:col-span-7">
            <CertificateVerifierForm variant="banner" />
          </div>
        </div>
      </div>
    </section>
  );
}
