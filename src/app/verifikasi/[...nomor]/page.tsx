"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  ShieldAlert,
} from "lucide-react";
import { useKombelStore } from "@/lib/store";
import {
  formatDateLongWita,
  formatJp,
  PERAN_PENERIMA_LABELS,
} from "@/lib/format";
import { DiskominfoLogo } from "@/components/ui/DiskominfoLogo";

export default function VerifikasiSertifikatPage() {
  const params = useParams<{ nomor: string[] }>();
  const { data } = useKombelStore();

  const nomorSertifikat = useMemo(() => {
    const raw = params?.nomor;
    if (!raw) return "";
    const joined = Array.isArray(raw) ? raw.join("/") : raw;
    return decodeURIComponent(joined);
  }, [params?.nomor]);

  const matchedCert = useMemo(
    () =>
      data.kombel_certificates.find(
        (c) => c.nomor_sertifikat.toLowerCase() === nomorSertifikat.toLowerCase()
      ) ?? null,
    [data.kombel_certificates, nomorSertifikat]
  );

  const recipient = matchedCert
    ? data.users.find((u) => u.id === matchedCert.user_id)
    : undefined;
  const session = matchedCert
    ? data.kombel_sessions.find((s) => s.id === matchedCert.session_id)
    : undefined;
  const group = session
    ? data.kombel_groups.find((g) => g.id === session.kombel_id)
    : undefined;

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-2xl">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg">
          <div className="bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-600 px-6 py-5 text-white">
            <div className="flex items-center gap-3">
              <DiskominfoLogo size="lg" framed />
              <div>
                <div className="flex items-center gap-2 text-xs font-medium text-blue-100">
                  <span>Dinas Komunikasi dan Informatika Kabupaten Kupang</span>
                </div>
                <h1 className="mt-0.5 text-lg font-bold">
                  Verifikasi Keaslian Sertifikat Kombel (TTE)
                </h1>
              </div>
            </div>
          </div>

          <div className="p-6">
            {matchedCert && recipient && session ? (
              <div className="space-y-5">
                <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  <div>
                    <p className="text-sm font-bold">
                      Sertifikat Terverifikasi & Sah
                    </p>
                    <p className="mt-0.5 text-xs text-emerald-800">
                      Dokumen terdaftar resmi dalam basis data Komunitas Belajar
                      Diskominfo Kabupaten Kupang dengan TTE BSrE.
                    </p>
                  </div>
                </div>

                <dl className="divide-y divide-slate-100 rounded-xl border border-slate-200 text-xs">
                  <div className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-3">
                    <dt className="font-medium text-slate-500">
                      Nomor Sertifikat
                    </dt>
                    <dd className="font-mono font-bold text-blue-700 sm:col-span-2">
                      {matchedCert.nomor_sertifikat}
                    </dd>
                  </div>
                  <div className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-3">
                    <dt className="font-medium text-slate-500">Nama Penerima</dt>
                    <dd className="font-semibold text-slate-900 sm:col-span-2">
                      {recipient.nama_lengkap}
                    </dd>
                  </div>
                  <div className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-3">
                    <dt className="font-medium text-slate-500">NIP / NIK</dt>
                    <dd className="font-mono text-slate-700 sm:col-span-2">
                      {recipient.nip_atau_nik}
                    </dd>
                  </div>
                  <div className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-3">
                    <dt className="font-medium text-slate-500">Unit Kerja</dt>
                    <dd className="text-slate-700 sm:col-span-2">
                      {recipient.bidang_unit_kerja}
                    </dd>
                  </div>
                  <div className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-3">
                    <dt className="font-medium text-slate-500">Kegiatan</dt>
                    <dd className="font-semibold text-slate-900 sm:col-span-2">
                      {session.judul_topik} ({group?.nama_kombel})
                    </dd>
                  </div>
                  <div className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-3">
                    <dt className="font-medium text-slate-500">
                      Peran & Bobot JP
                    </dt>
                    <dd className="flex items-center gap-2 sm:col-span-2">
                      <span className="rounded-md bg-blue-50 px-2 py-0.5 font-semibold text-blue-700">
                        {PERAN_PENERIMA_LABELS[matchedCert.peran_penerima]}
                      </span>
                      <span className="inline-flex items-center gap-1 font-bold text-slate-900 tabular-nums">
                        <Award className="h-3.5 w-3.5 text-blue-600" />
                        {formatJp(matchedCert.jumlah_jp)} JP
                      </span>
                    </dd>
                  </div>
                  <div className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-3">
                    <dt className="font-medium text-slate-500">
                      Tanggal Terbit
                    </dt>
                    <dd className="text-slate-700 sm:col-span-2">
                      {formatDateLongWita(matchedCert.issued_at)} (WITA)
                    </dd>
                  </div>
                </dl>
              </div>
            ) : (
              <div className="space-y-3 rounded-xl border border-rose-200 bg-rose-50 p-5 text-center text-rose-900">
                <ShieldAlert className="mx-auto h-8 w-8 text-rose-600" />
                <p className="text-sm font-bold">Sertifikat Tidak Ditemukan</p>
                <p className="text-xs text-rose-800">
                  Nomor{" "}
                  <code className="font-mono font-semibold">
                    {nomorSertifikat || "(kosong)"}
                  </code>{" "}
                  tidak terdaftar pada sistem Kombel Diskominfo Kupang.
                </p>
              </div>
            )}

            <div className="mt-6 flex justify-between border-t border-slate-100 pt-4">
              <Link
                href="/sertifikat"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Kembali ke Portal Kombel</span>
              </Link>
              <span className="text-[11px] text-slate-400">
                e-Sign BSrE • Pemkab Kupang
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
