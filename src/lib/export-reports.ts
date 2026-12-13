"use client";

import * as XLSX from "xlsx";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import {
  formatDateTimeWita,
  formatJp,
  ROLE_LABELS,
  STATUS_LAPORAN_LABELS,
  STATUS_SESI_LABELS,
} from "@/lib/format";
import type { KombelDatabaseState } from "@/types/database";

export function exportRekapExcel(data: KombelDatabaseState): void {
  const wb = XLSX.utils.book_new();

  // Sheet 1: Rekap JP Pegawai
  const pegawaiRows = data.users.map((u, idx) => {
    const certs = data.kombel_certificates.filter((c) => c.user_id === u.id);
    const totalJp = certs.reduce((sum, c) => sum + c.jumlah_jp, 0);
    const totalHadir = data.kombel_presensi.filter(
      (p) => p.user_id === u.id && p.status_hadir === "HADIR"
    ).length;
    const syncedCount = certs.filter((c) => c.simpeg_synced).length;

    return {
      No: idx + 1,
      "NIP / NIK": u.nip_atau_nik,
      "Nama Lengkap": u.nama_lengkap,
      Status: u.status_pegawai,
      Jabatan: u.jabatan,
      "Bidang / Unit Kerja": u.bidang_unit_kerja,
      "Peran Kombel": ROLE_LABELS[u.role],
      "Kehadiran Sesi": totalHadir,
      "Jumlah Sertifikat": certs.length,
      "Total JP": totalJp,
      "Target Tahunan (JP)": 20,
      "Tersinkron SIMPEG-NG": `${syncedCount}/${certs.length}`,
    };
  });
  const wsPegawai = XLSX.utils.json_to_sheet(pegawaiRows);
  XLSX.utils.book_append_sheet(wb, wsPegawai, "Rekap JP Pegawai");

  // Sheet 2: Rekap Sesi Belajar
  const sessionRows = data.kombel_sessions.map((s, idx) => {
    const group = data.kombel_groups.find((g) => g.id === s.kombel_id);
    const speaker = data.users.find((u) => u.id === s.narasumber_id);
    const hadirCount = data.kombel_presensi.filter(
      (p) => p.session_id === s.id && p.status_hadir === "HADIR"
    ).length;
    return {
      No: idx + 1,
      "Kelompok Kombel": group?.nama_kombel ?? "-",
      "Judul Topik": s.judul_topik,
      Narasumber: speaker?.nama_lengkap ?? "-",
      Metode: s.metode,
      "Waktu Mulai (WITA)": formatDateTimeWita(s.waktu_mulai),
      "Bobot JP": s.bobot_jp,
      "Jumlah Hadir": hadirCount,
      "Status Sesi": STATUS_SESI_LABELS[s.status_sesi],
      "Status Laporan": STATUS_LAPORAN_LABELS[s.status_laporan],
    };
  });
  const wsSessions = XLSX.utils.json_to_sheet(sessionRows);
  XLSX.utils.book_append_sheet(wb, wsSessions, "Rekap Sesi Kombel");

  // Sheet 3: Kelompok Kombel
  const groupRows = data.kombel_groups.map((g, idx) => {
    const anggota = data.kombel_members.filter(
      (m) => m.kombel_id === g.id
    ).length;
    const sesi = data.kombel_sessions.filter(
      (s) => s.kombel_id === g.id
    ).length;
    return {
      No: idx + 1,
      Kode: g.kode_kombel,
      "Nama Kelompok": g.nama_kombel,
      "Bidang Fokus": g.bidang_fokus,
      "Jumlah Anggota": anggota,
      "Kuota Maksimal": g.kuota_maksimal,
      "Jumlah Sesi": sesi,
      Status: g.status,
      Persetujuan: g.approval_status,
    };
  });
  const wsGroups = XLSX.utils.json_to_sheet(groupRows);
  XLSX.utils.book_append_sheet(wb, wsGroups, "Direktori Kelompok");

  XLSX.writeFile(wb, "Rekap-Kombel-Diskominfo-Kupang-2026.xlsx");
}

export function exportRekapPdf(data: KombelDatabaseState): void {
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  doc.setFillColor(29, 78, 216);
  doc.rect(0, 0, doc.internal.pageSize.getWidth(), 24, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text(
    "LAPORAN REKAPITULASI KEAKTIFAN & JAM PELAJARAN (JP) KOMUNITAS BELAJAR",
    14,
    11
  );
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.text(
    "Dinas Komunikasi dan Informatika Kabupaten Kupang  •  Zona Waktu WITA (UTC+8)",
    14,
    18
  );

  const tableRows = data.users.map((u, idx) => {
    const certs = data.kombel_certificates.filter((c) => c.user_id === u.id);
    const totalJp = certs.reduce((sum, c) => sum + c.jumlah_jp, 0);
    const hadir = data.kombel_presensi.filter(
      (p) => p.user_id === u.id && p.status_hadir === "HADIR"
    ).length;
    const pct = Math.min(100, Math.round((totalJp / 20) * 100));

    return [
      String(idx + 1),
      u.nip_atau_nik,
      u.nama_lengkap,
      u.bidang_unit_kerja,
      ROLE_LABELS[u.role],
      String(hadir),
      String(certs.length),
      `${formatJp(totalJp)} / 20 JP (${pct}%)`,
    ];
  });

  autoTable(doc, {
    startY: 30,
    head: [
      [
        "No",
        "NIP / NIK",
        "Nama Pegawai",
        "Bidang / Unit Kerja",
        "Peran Kombel",
        "Sesi Hadir",
        "Sertifikat",
        "Capaian JP Tahunan",
      ],
    ],
    body: tableRows,
    styles: {
      fontSize: 8.5,
      cellPadding: 3,
      textColor: [30, 41, 59],
    },
    headStyles: {
      fillColor: [37, 99, 235],
      textColor: [255, 255, 255],
      fontStyle: "bold",
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
  });

  doc.save("Laporan-Rekap-JP-Kombel-Diskominfo-Kupang.pdf");
}
