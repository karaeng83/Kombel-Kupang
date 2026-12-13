"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Award,
  CheckCircle2,
  ClipboardList,
  Download,
  ExternalLink,
  IdCard,
  QrCode,
  RefreshCw,
  Star,
} from "lucide-react";
import { DigitalIdCardModal } from "@/components/presensi/DigitalIdCardModal";
import { useKombelStore } from "@/lib/store";
import {
  formatDateWita,
  formatJp,
  PERAN_PENERIMA_LABELS,
} from "@/lib/format";
import {
  downloadCertificatePdf,
  generateCertificateQrDataUrl,
} from "@/lib/certificate-pdf";
import { JpTargetTile } from "@/components/dashboard/JpTargetTile";
import { Modal } from "@/components/ui/Modal";
import type { KombelCertificate } from "@/types/database";

export default function SertifikatPage() {
  const {
    data,
    currentUser,
    submitEvaluationSurvey,
    syncSimpegCertificate,
    pushToast,
  } = useKombelStore();

  // Survey Modal
  const [surveyCert, setSurveyCert] = useState<KombelCertificate | null>(null);
  const [rating, setRating] = useState(5);
  const [feedback, setFeedback] = useState("");

  // QR Modal
  const [qrCert, setQrCert] = useState<KombelCertificate | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [idCardOpen, setIdCardOpen] = useState(false);

  const myCerts = useMemo(() => {
    if (!currentUser) return [];
    return data.kombel_certificates
      .filter((c) => c.user_id === currentUser.id)
      .sort((a, b) => b.issued_at.localeCompare(a.issued_at));
  }, [currentUser, data.kombel_certificates]);

  const totalJp = useMemo(
    () => myCerts.reduce((sum, c) => sum + c.jumlah_jp, 0),
    [myCerts]
  );

  const jpByRole = useMemo(() => {
    return {
      PESERTA: myCerts
        .filter((c) => c.peran_penerima === "PESERTA")
        .reduce((s, c) => s + c.jumlah_jp, 0),
      NARASUMBER: myCerts
        .filter((c) => c.peran_penerima === "NARASUMBER")
        .reduce((s, c) => s + c.jumlah_jp, 0),
      MODERATOR: myCerts
        .filter((c) => c.peran_penerima === "MODERATOR")
        .reduce((s, c) => s + c.jumlah_jp, 0),
    };
  }, [myCerts]);

  const syncedCount = myCerts.filter((c) => c.simpeg_synced).length;

  const handleOpenQr = async (cert: KombelCertificate) => {
    setQrCert(cert);
    const url = await generateCertificateQrDataUrl(cert.nomor_sertifikat);
    setQrDataUrl(url);
  };

  const handleDownloadPdf = async (cert: KombelCertificate) => {
    if (!currentUser) return;
    const session = data.kombel_sessions.find((s) => s.id === cert.session_id);
    if (!session) return;
    const group = data.kombel_groups.find((g) => g.id === session.kombel_id);
    setDownloadingId(cert.id);
    try {
      await downloadCertificatePdf({
        certificate: cert,
        recipient: currentUser,
        session,
        group,
      });
      pushToast({
        type: "success",
        title: "Sertifikat PDF berhasil diunduh",
        description: cert.nomor_sertifikat,
      });
    } finally {
      setDownloadingId(null);
    }
  };

  const handleSurveySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!surveyCert) return;
    submitEvaluationSurvey(surveyCert.id, rating, feedback);
    setSurveyCert(null);
    setFeedback("");
    setRating(5);
  };

  return (
    <div className="w-full max-w-full min-w-0 space-y-5 overflow-x-hidden">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            Sertifikat & Rekap JP Saya
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Lengkapi survey evaluasi penyelenggaraan untuk mengunduh sertifikat
            TTE ber-QR Code dan sinkronisasi SIMPEG-NG.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIdCardOpen(true)}
          className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100 sm:min-h-0"
        >
          <IdCard className="h-4 w-4" />
          <span>Kartu ID Digital (Barcode NIP)</span>
        </button>
      </header>

      {/* Summary Row */}
      <div className="grid w-full max-w-full grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="w-full max-w-full min-w-0 lg:col-span-5">
          <JpTargetTile currentJp={totalJp} targetJp={20} />
        </div>

        <div className="grid w-full max-w-full min-w-0 grid-cols-1 divide-y divide-slate-200/80 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs sm:grid-cols-3 sm:divide-x sm:divide-y-0 lg:col-span-7">
          <div className="flex flex-col justify-between p-5">
            <span className="text-xs font-medium text-slate-500">
              JP sebagai Peserta
            </span>
            <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
              {formatJp(jpByRole.PESERTA)} JP
            </p>
            <span className="mt-1 text-[11px] text-slate-500">
              Sharing Session reguler
            </span>
          </div>
          <div className="flex flex-col justify-between p-5">
            <span className="text-xs font-medium text-slate-500">
              JP Narasumber / Moderator
            </span>
            <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
              {formatJp(jpByRole.NARASUMBER + jpByRole.MODERATOR)} JP
            </p>
            <span className="mt-1 text-[11px] text-slate-500">
              Kontribusi pemateri internal
            </span>
          </div>
          <div className="flex flex-col justify-between p-5">
            <span className="text-xs font-medium text-slate-500">
              Sinkronisasi SIMPEG-NG
            </span>
            <p className="mt-2 text-2xl font-bold text-blue-700 tabular-nums">
              {syncedCount} / {myCerts.length}
            </p>
            <span className="mt-1 text-[11px] text-slate-500">
              Riwayat kursus tercatat
            </span>
          </div>
        </div>
      </div>

      {/* Certificates List */}
      <section className="rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div className="border-b border-slate-200/80 px-5 py-4">
          <h2 className="text-sm font-semibold text-slate-900">
            Daftar Sertifikat Kegiatan Kombel ({myCerts.length})
          </h2>
        </div>

        {myCerts.length === 0 ? (
          <div className="p-10 text-center">
            <Award className="mx-auto h-8 w-8 text-slate-300" />
            <p className="mt-2 text-sm font-semibold text-slate-800">
              Belum ada sertifikat diterbitkan
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Ikuti Sharing Session, lakukan Check-In Presensi, dan tunggu
              penerbitan sertifikat kolektif oleh Pengelola.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {myCerts.map((cert) => {
              const session = data.kombel_sessions.find(
                (s) => s.id === cert.session_id
              );
              const group = session
                ? data.kombel_groups.find((g) => g.id === session.kombel_id)
                : undefined;

              return (
                <div
                  key={cert.id}
                  className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-800">
                        {cert.nomor_sertifikat}
                      </span>
                      <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
                        {PERAN_PENERIMA_LABELS[cert.peran_penerima]}
                      </span>
                      <span className="rounded-md bg-cyan-50 px-2 py-0.5 text-[10px] font-bold text-cyan-800 tabular-nums">
                        {formatJp(cert.jumlah_jp)} JP
                      </span>
                      {cert.simpeg_synced ? (
                        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                          <CheckCircle2 className="h-3 w-3" />
                          Tersinkron SIMPEG-NG
                        </span>
                      ) : (
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                          Belum Sinkron SIMPEG
                        </span>
                      )}
                    </div>

                    <h3 className="mt-2 text-sm font-bold text-slate-900">
                      {session?.judul_topik ?? "Sesi Komunitas Belajar"}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {group?.nama_kombel} • Diterbitkan{" "}
                      {formatDateWita(cert.issued_at)}
                    </p>
                  </div>

                  {/* Action Buttons (Flowchart Survey Gate) */}
                  <div className="flex flex-wrap items-center gap-2">
                    {!cert.survey_completed ? (
                      <button
                        type="button"
                        onClick={() => {
                          setSurveyCert(cert);
                          setRating(5);
                          setFeedback("");
                        }}
                        className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-amber-600 sm:min-h-0"
                      >
                        <ClipboardList className="h-3.5 w-3.5" />
                        <span>Isi Survey Evaluasi</span>
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => handleOpenQr(cert)}
                          className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 sm:min-h-0"
                        >
                          <QrCode className="h-3.5 w-3.5 text-blue-600" />
                          <span>QR Verifikasi</span>
                        </button>
                        <button
                          type="button"
                          disabled={downloadingId === cert.id}
                          onClick={() => handleDownloadPdf(cert)}
                          className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:opacity-95 disabled:opacity-60 sm:min-h-0"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>
                            {downloadingId === cert.id
                              ? "Menyiapkan PDF..."
                              : "Unduh PDF"}
                          </span>
                        </button>
                      </>
                    )}

                    {!cert.simpeg_synced && (
                      <button
                        type="button"
                        onClick={() => syncSimpegCertificate(cert.id)}
                        title="Kirim riwayat ke SIMPEG-NG"
                        className="inline-flex min-h-[44px] cursor-pointer items-center gap-1 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100 sm:min-h-0"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        <span>Sync SIMPEG</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Evaluation Survey Modal */}
      <Modal
        open={Boolean(surveyCert)}
        onClose={() => setSurveyCert(null)}
        title="Survey Evaluasi Penyelenggaraan"
        subtitle="Wajib diisi sebelum mengunduh sertifikat TTE (sesuai alur Bangkom)."
      >
        {surveyCert && (
          <form onSubmit={handleSurveySubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Penilaian Kualitas Materi & Narasumber
              </label>
              <div className="mt-2 flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className={`flex cursor-pointer items-center gap-1 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                      rating >= star
                        ? "border-amber-300 bg-amber-50 text-amber-700"
                        : "border-slate-200 bg-white text-slate-400"
                    }`}
                  >
                    <Star
                      className={`h-4 w-4 ${
                        rating >= star ? "fill-amber-400 text-amber-500" : ""
                      }`}
                    />
                    <span>{star}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                Masukan & Rencana Tindak Lanjut di Unit Kerja
              </label>
              <textarea
                required
                rows={3}
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="Bagaimana materi sesi ini membantu tugas Anda di Diskominfo Kupang?"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => setSurveyCert(null)}
                className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
              >
                Batal
              </button>
              <button
                type="submit"
                className="cursor-pointer rounded-xl bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-600 px-4 py-2 text-xs font-semibold text-white"
              >
                Kirim Survey & Buka Unduhan
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* QR Verification Modal */}
      <Modal
        open={Boolean(qrCert)}
        onClose={() => setQrCert(null)}
        title="Verifikasi Keaslian Sertifikat (TTE)"
        subtitle={qrCert?.nomor_sertifikat}
      >
        {qrCert && (
          <div className="flex flex-col items-center space-y-4 text-center">
            {qrDataUrl && (
              <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-xs">
                <img
                  src={qrDataUrl}
                  alt={`QR Code verifikasi ${qrCert.nomor_sertifikat}`}
                  className="h-44 w-44"
                />
              </div>
            )}
            <div className="space-y-1 text-xs">
              <p className="font-semibold text-slate-900">
                Penerima: {currentUser?.nama_lengkap}
              </p>
              <p className="font-mono text-[11px] text-blue-700">
                {qrCert.nomor_sertifikat}
              </p>
              <p className="text-slate-500">
                Bobot {formatJp(qrCert.jumlah_jp)} JP • Terbit{" "}
                {formatDateWita(qrCert.issued_at)}
              </p>
            </div>
            <Link
              href={`/verifikasi/${qrCert.nomor_sertifikat}`}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <span>Buka Halaman Verifikasi Publik</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}
      </Modal>

      <DigitalIdCardModal
        open={idCardOpen}
        onClose={() => setIdCardOpen(false)}
      />
    </div>
  );
}
