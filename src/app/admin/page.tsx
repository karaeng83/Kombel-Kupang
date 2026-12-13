"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Archive,
  Award,
  Building2,
  Check,
  FileSpreadsheet,
  FileText,
  Plus,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  X,
} from "lucide-react";
import { useKombelStore } from "@/lib/store";
import {
  APPROVAL_CLASSES,
  APPROVAL_LABELS,
  formatDateWita,
  formatJp,
  ROLE_SHORT_LABELS,
  STATUS_LAPORAN_CLASSES,
  STATUS_LAPORAN_LABELS,
} from "@/lib/format";
import { exportRekapExcel, exportRekapPdf } from "@/lib/export-reports";
import {
  exportSessionAttendanceExcel,
  exportSessionAttendancePdf,
} from "@/lib/export-attendance";
import { Modal } from "@/components/ui/Modal";

type AdminTab = "VERIFIKASI" | "APPROVAL" | "REKAP" | "MASTER_BIDANG";

export default function AdminPage() {
  const {
    data,
    canAccessAdmin,
    isSuperadmin,
    verifySessionReport,
    issueCollectiveCertificates,
    approveGroup,
    rejectGroup,
    toggleArchiveGroup,
    syncAllSimpegForUser,
    addMasterBidang,
  } = useKombelStore();

  const [activeTab, setActiveTab] = useState<AdminTab>("VERIFIKASI");
  const [bidangOpen, setBidangOpen] = useState(false);
  const [kodeBidang, setKodeBidang] = useState("");
  const [namaBidang, setNamaBidang] = useState("");
  const [kepalaBidang, setKepalaBidang] = useState("");
  const [jumlahPegawai, setJumlahPegawai] = useState(10);

  const rekapPegawai = useMemo(() => {
    return data.users.map((u) => {
      const certs = data.kombel_certificates.filter((c) => c.user_id === u.id);
      const totalJp = certs.reduce((sum, c) => sum + c.jumlah_jp, 0);
      const hadirCount = data.kombel_presensi.filter(
        (p) => p.user_id === u.id && p.status_hadir === "HADIR"
      ).length;
      const unsyncedCount = certs.filter((c) => !c.simpeg_synced).length;
      return {
        user: u,
        certsCount: certs.length,
        totalJp,
        hadirCount,
        unsyncedCount,
      };
    });
  }, [data.kombel_certificates, data.kombel_presensi, data.users]);

  if (!canAccessAdmin) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-xs">
        <ShieldAlert className="mx-auto h-10 w-10 text-rose-500" />
        <h1 className="mt-3 text-lg font-bold text-slate-900">
          Akses Terbatas
        </h1>
        <p className="mt-1 text-xs text-slate-600">
          Panel Pengelola & Verifikasi hanya dapat diakses oleh{" "}
          <strong>SUPERADMIN_DISKOMINFO</strong> atau{" "}
          <strong>KOORDINATOR_KOMBEL</strong>.
        </p>
        <Link
          href="/"
          className="mt-4 inline-flex rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
        >
          Kembali ke Dashboard
        </Link>
      </div>
    );
  }

  const handleAddBidang = (e: React.FormEvent) => {
    e.preventDefault();
    if (!kodeBidang.trim() || !namaBidang.trim()) return;
    addMasterBidang({
      kode_bidang: kodeBidang,
      nama_bidang: namaBidang,
      kepala_bidang: kepalaBidang,
      jumlah_pegawai: jumlahPegawai,
    });
    setKodeBidang("");
    setNamaBidang("");
    setKepalaBidang("");
    setBidangOpen(false);
  };

  return (
    <div className="w-full max-w-full min-w-0 space-y-5 overflow-x-hidden">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-blue-700">
            <ShieldCheck className="h-4 w-4" />
            <span>Tata Kelola & Verifikasi TTE</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            Panel Pengelola & Verifikasi
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => exportRekapExcel(data)}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 sm:min-h-0"
          >
            <FileSpreadsheet className="h-4 w-4" />
            <span>Export Excel (.xlsx)</span>
          </button>
          <button
            type="button"
            onClick={() => exportRekapPdf(data)}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:opacity-95 sm:min-h-0"
          >
            <FileText className="h-4 w-4" />
            <span>Export Laporan PDF</span>
          </button>
        </div>
      </header>

      {/* Segmented Tabs */}
      <nav
        aria-label="Tab Panel Admin"
        className="grid grid-cols-2 gap-1.5 rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-xs sm:inline-flex"
      >
        {(
          [
            { key: "VERIFIKASI", label: "Verifikasi & Sertifikat" },
            { key: "APPROVAL", label: "Approval Kombel" },
            { key: "REKAP", label: "Rekap Keaktifan ASN" },
            { key: "MASTER_BIDANG", label: "Master Bidang" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`min-h-[44px] cursor-pointer truncate rounded-xl px-3.5 py-2 text-xs font-semibold transition sm:min-h-0 ${
              activeTab === tab.key
                ? "bg-blue-600 text-white shadow-xs"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {/* TAB 1: Verifikasi Laporan & Penerbitan Sertifikat Kolektif */}
      {activeTab === "VERIFIKASI" && (
        <section className="space-y-3">
          {data.kombel_sessions
            .filter((s) => s.status_sesi === "SELESAI" || s.status_sesi === "BERLANGSUNG")
            .map((sesi) => {
              const group = data.kombel_groups.find(
                (g) => g.id === sesi.kombel_id
              );
              const hadirList = data.kombel_presensi.filter(
                (p) => p.session_id === sesi.id && p.status_hadir === "HADIR"
              );
              const issuedCount = data.kombel_certificates.filter(
                (c) => c.session_id === sesi.id
              ).length;

              return (
                <article
                  key={sesi.id}
                  className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs"
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex rounded-md px-2 py-0.5 text-[10px] font-semibold ${STATUS_LAPORAN_CLASSES[sesi.status_laporan]}`}
                        >
                          {STATUS_LAPORAN_LABELS[sesi.status_laporan]}
                        </span>
                        <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700 tabular-nums">
                          {formatJp(sesi.bobot_jp)} JP
                        </span>
                        <span className="text-[11px] text-slate-500">
                          {group?.nama_kombel} • {formatDateWita(sesi.waktu_mulai)}
                        </span>
                      </div>

                      <h2 className="mt-2 text-sm font-bold text-slate-900">
                        {sesi.judul_topik}
                      </h2>
                      <p className="mt-1 text-xs text-slate-600 tabular-nums">
                        Peserta hadir & refleksi: <strong>{hadirList.length}</strong>{" "}
                        ({hadirList.filter((p) => p.metode_presensi === "SCAN_QR_PESERTA").length} via QR •{" "}
                        {hadirList.filter((p) => p.metode_presensi === "SCAN_BARCODE_PANITIA").length} via Barcode ID) •{" "}
                        Sertifikat terbit: <strong>{issuedCount}</strong>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {hadirList.length > 0 && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              exportSessionAttendanceExcel({
                                session: sesi,
                                group,
                                attendees: hadirList,
                                users: data.users,
                              })
                            }
                            className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-2.5 py-2 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-100"
                          >
                            <FileSpreadsheet className="h-3.5 w-3.5" />
                            <span>Absen Excel</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              exportSessionAttendancePdf({
                                session: sesi,
                                group,
                                speaker: data.users.find(
                                  (u) => u.id === sesi.narasumber_id
                                ),
                                attendees: hadirList,
                                users: data.users,
                              })
                            }
                            className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            <FileText className="h-3.5 w-3.5 text-blue-600" />
                            <span>Absen PDF</span>
                          </button>
                        </>
                      )}
                      {sesi.status_laporan === "MENUNGGU_VERIFIKASI" &&
                        isSuperadmin && (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                verifySessionReport(
                                  sesi.id,
                                  false,
                                  "Lengkapi notulensi dan daftar hadir."
                                )
                              }
                              className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                            >
                              <X className="h-3.5 w-3.5" />
                              <span>Tolak</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                verifySessionReport(
                                  sesi.id,
                                  true,
                                  "Laporan & refleksi terverifikasi lengkap."
                                )
                              }
                              className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                            >
                              <Check className="h-3.5 w-3.5" />
                              <span>Verifikasi Laporan</span>
                            </button>
                          </>
                        )}

                      {(sesi.status_laporan === "TERVERIFIKASI" ||
                        sesi.status_laporan === "MENUNGGU_VERIFIKASI") && (
                        <button
                          type="button"
                          onClick={() => issueCollectiveCertificates(sesi.id)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:opacity-95"
                        >
                          <Award className="h-3.5 w-3.5" />
                          <span>Terbitkan Sertifikat Kolektif (TTE)</span>
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
        </section>
      )}

      {/* TAB 2: Approval Usulan Kelompok Kombel */}
      {activeTab === "APPROVAL" && (
        <section className="space-y-3">
          {data.kombel_groups.map((group) => {
            const creator = data.users.find((u) => u.id === group.created_by);
            const membersCount = data.kombel_members.filter(
              (m) => m.kombel_id === group.id
            ).length;

            return (
              <article
                key={group.id}
                className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-700">
                      {group.kode_kombel}
                    </span>
                    <span
                      className={`inline-flex rounded-md px-2 py-0.5 text-[10px] font-semibold ${APPROVAL_CLASSES[group.approval_status]}`}
                    >
                      {APPROVAL_LABELS[group.approval_status]}
                    </span>
                    <span className="text-[11px] font-medium text-blue-700">
                      {group.bidang_fokus}
                    </span>
                  </div>
                  <h2 className="mt-2 text-sm font-bold text-slate-900">
                    {group.nama_kombel}
                  </h2>
                  <p className="mt-1 text-xs text-slate-600">
                    Pengusul: {creator?.nama_lengkap ?? "-"} • {membersCount}{" "}
                    anggota (kuota {group.kuota_maksimal})
                  </p>
                </div>

                {isSuperadmin && (
                  <div className="flex flex-wrap items-center gap-2">
                    {group.approval_status === "MENUNGGU" && (
                      <>
                        <button
                          type="button"
                          onClick={() => rejectGroup(group.id)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                        >
                          <X className="h-3.5 w-3.5" />
                          <span>Tolak</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => approveGroup(group.id)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                          <Check className="h-3.5 w-3.5" />
                          <span>Setujui & Aktifkan</span>
                        </button>
                      </>
                    )}
                    {group.approval_status === "DISETUJUI" && (
                      <button
                        type="button"
                        onClick={() => toggleArchiveGroup(group.id)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        <Archive className="h-3.5 w-3.5" />
                        <span>
                          {group.status === "AKTIF"
                            ? "Arsipkan"
                            : "Aktifkan Kembali"}
                        </span>
                      </button>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </section>
      )}

      {/* TAB 3: Rekap Keaktifan ASN */}
      {activeTab === "REKAP" && (
        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
          {/* Mobile Stacked Cards (< md) */}
          <div className="space-y-3 p-3 md:hidden">
            {rekapPegawai.map(
              ({ user, certsCount, totalJp, hadirCount, unsyncedCount }) => (
                <article
                  key={user.id}
                  className="rounded-xl border border-slate-200/90 bg-slate-50/50 p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="truncate text-xs font-bold text-slate-900">
                        {user.nama_lengkap}
                      </h2>
                      <p className="mt-0.5 font-mono text-[10px] text-slate-500">
                        {user.nip_atau_nik} • {user.status_pegawai}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
                      {ROLE_SHORT_LABELS[user.role]}
                    </span>
                  </div>

                  <p className="mt-1.5 text-[11px] font-medium text-slate-600">
                    {user.bidang_unit_kerja}
                  </p>

                  <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl border border-slate-200/70 bg-white p-2.5 text-center tabular-nums">
                    <div>
                      <p className="text-[10px] text-slate-500">Hadir</p>
                      <p className="text-xs font-bold text-slate-900">
                        {hadirCount}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-500">Sertifikat</p>
                      <p className="text-xs font-bold text-slate-900">
                        {certsCount}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-500">Total JP</p>
                      <p className="text-xs font-bold text-blue-700">
                        {formatJp(totalJp)} / 20
                      </p>
                    </div>
                  </div>

                  <div className="mt-3">
                    {unsyncedCount > 0 ? (
                      <button
                        type="button"
                        onClick={() => syncAllSimpegForUser(user.id)}
                        className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        <span>Sync SIMPEG-NG ({unsyncedCount})</span>
                      </button>
                    ) : (
                      <div className="flex min-h-[36px] items-center justify-center rounded-xl bg-emerald-50 px-3 py-1.5 text-[11px] font-semibold text-emerald-700">
                        {certsCount > 0
                          ? "Seluruh JP Tersinkron SIMPEG-NG"
                          : "Belum ada sertifikat"}
                      </div>
                    )}
                  </div>
                </article>
              )
            )}
          </div>

          {/* Desktop Table (>= md) */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold text-slate-600">
                  <th className="px-4 py-3">Pegawai & NIP/NIK</th>
                  <th className="px-4 py-3">Bidang / Unit Kerja</th>
                  <th className="px-4 py-3">Peran</th>
                  <th className="px-4 py-3 text-right">Hadir</th>
                  <th className="px-4 py-3 text-right">Sertifikat</th>
                  <th className="px-4 py-3 text-right">Total JP</th>
                  <th className="px-4 py-3 text-right">SIMPEG-NG</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rekapPegawai.map(
                  ({ user, certsCount, totalJp, hadirCount, unsyncedCount }) => (
                    <tr key={user.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-900">
                          {user.nama_lengkap}
                        </p>
                        <p className="font-mono text-[10px] text-slate-500">
                          {user.nip_atau_nik} • {user.status_pegawai}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {user.bidang_unit_kerja}
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                          {ROLE_SHORT_LABELS[user.role]}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-medium tabular-nums">
                        {hadirCount}
                      </td>
                      <td className="px-4 py-3 text-right font-medium tabular-nums">
                        {certsCount}
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-blue-700 tabular-nums">
                        {formatJp(totalJp)} / 20 JP
                      </td>
                      <td className="px-4 py-3 text-right">
                        {unsyncedCount > 0 ? (
                          <button
                            type="button"
                            onClick={() => syncAllSimpegForUser(user.id)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1 text-[10px] font-semibold text-blue-700 hover:bg-blue-100"
                          >
                            <RefreshCw className="h-3 w-3" />
                            <span>Sync ({unsyncedCount})</span>
                          </button>
                        ) : (
                          <span className="text-[11px] font-medium text-emerald-700">
                            {certsCount > 0 ? "Tersinkron" : "—"}
                          </span>
                        )}
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB 4: Master Data Bidang */}
      {activeTab === "MASTER_BIDANG" && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-slate-600">
              Struktur organisasi unit kerja Diskominfo Kabupaten Kupang.
            </p>
            {isSuperadmin && (
              <button
                type="button"
                onClick={() => setBidangOpen(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Tambah Bidang</span>
              </button>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {data.master_bidang.map((bidang) => (
              <div
                key={bidang.id}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-blue-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-blue-700">
                    <Building2 className="h-3.5 w-3.5" />
                    {bidang.kode_bidang}
                  </span>
                  <span className="text-xs font-semibold text-slate-600 tabular-nums">
                    {bidang.jumlah_pegawai} pegawai
                  </span>
                </div>
                <h2 className="mt-2.5 text-sm font-bold text-slate-900">
                  {bidang.nama_bidang}
                </h2>
                <p className="mt-1 text-xs text-slate-600">
                  Kepala Bidang / Unit: {bidang.kepala_bidang}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Modal Add Master Bidang */}
      <Modal
        open={bidangOpen}
        onClose={() => setBidangOpen(false)}
        title="Tambah Master Bidang / Sub-Bagian"
        subtitle="Diskominfo Kabupaten Kupang"
      >
        <form onSubmit={handleAddBidang} className="space-y-3.5">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Kode Bidang
              </label>
              <input
                type="text"
                required
                value={kodeBidang}
                onChange={(e) => setKodeBidang(e.target.value)}
                placeholder="CSIRT"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-xs uppercase text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Jumlah Pegawai
              </label>
              <input
                type="number"
                min={1}
                value={jumlahPegawai}
                onChange={(e) => setJumlahPegawai(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Nama Bidang / Sub-Bagian
            </label>
            <input
              type="text"
              required
              value={namaBidang}
              onChange={(e) => setNamaBidang(e.target.value)}
              placeholder="Tim Tanggap Insiden Siber (CSIRT)"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Penanggung Jawab / Kepala Bidang
            </label>
            <input
              type="text"
              required
              value={kepalaBidang}
              onChange={(e) => setKepalaBidang(e.target.value)}
              placeholder="Nama lengkap beserta gelar"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={() => setBidangOpen(false)}
              className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
            >
              Batal
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white"
            >
              Simpan Bidang
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
