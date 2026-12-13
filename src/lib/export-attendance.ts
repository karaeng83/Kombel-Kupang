"use client";

import * as XLSX from "xlsx";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import QRCode from "qrcode";
import {
  formatDateLongWita,
  formatJp,
  formatTimeRangeWita,
  formatTimeWita,
  METODE_PRESENSI_LABELS,
  STATUS_HADIR_LABELS,
} from "@/lib/format";
import type {
  KombelGroup,
  KombelPresensi,
  KombelSession,
  UserProfile,
} from "@/types/database";

interface ExportAttendanceParams {
  session: KombelSession;
  group?: KombelGroup;
  speaker?: UserProfile;
  attendees: KombelPresensi[];
  users: UserProfile[];
}

export async function exportSessionAttendancePdf({
  session,
  group,
  speaker,
  attendees,
  users,
}: ExportAttendanceParams): Promise<void> {
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  const width = doc.internal.pageSize.getWidth();

  // Official Blue Header
  doc.setFillColor(29, 78, 216);
  doc.rect(0, 0, width, 26, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text(
    "DAFTAR HADIR & VERIFIKASI KEGIATAN KOMUNITAS BELAJAR (KOMBEL)",
    14,
    11
  );
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.text(
    "Dinas Komunikasi dan Informatika Kabupaten Kupang  •  Lampiran Klaim Jam Pelajaran (JP) Bangkom",
    14,
    18.5
  );

  // Session Metadata Box
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.text(`Topik Sesi: ${session.judul_topik}`, 14, 34);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(
    `Kelompok: ${group?.nama_kombel ?? "-"}   |   Narasumber: ${speaker?.nama_lengkap ?? "-"}`,
    14,
    40
  );
  doc.text(
    `Tanggal: ${formatDateLongWita(session.waktu_mulai)}   |   Waktu: ${formatTimeRangeWita(
      session.waktu_mulai,
      session.waktu_selesai
    )}   |   Bobot: ${formatJp(session.bobot_jp)} JP`,
    14,
    45.5
  );

  const rows = attendees.map((p, idx) => {
    const user = users.find((u) => u.id === p.user_id);
    return [
      String(idx + 1),
      user?.nip_atau_nik ?? "-",
      user?.nama_lengkap ?? "Pegawai",
      user?.bidang_unit_kerja ?? "-",
      `${formatTimeWita(p.waktu_check_in)} WITA`,
      METODE_PRESENSI_LABELS[p.metode_presensi] ?? p.metode_presensi,
      STATUS_HADIR_LABELS[p.status_hadir],
      p.catatan_refleksi ? p.catatan_refleksi.slice(0, 75) : "-",
    ];
  });

  autoTable(doc, {
    startY: 51,
    head: [
      [
        "No",
        "NIP / NIK",
        "Nama Pegawai",
        "Bidang / Unit Kerja",
        "Jam Check-In",
        "Metode Presensi",
        "Status",
        "Ringkasan Refleksi",
      ],
    ],
    body: rows,
    styles: {
      fontSize: 8,
      cellPadding: 2.5,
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

  const finalY =
    (doc as unknown as { lastAutoTable?: { finalY?: number } }).lastAutoTable
      ?.finalY ?? 150;
  const sigY = Math.min(doc.internal.pageSize.getHeight() - 42, finalY + 10);

  // Digital Verification QR Stamp on bottom left
  const verifyPayload = `KOMBEL-ABSENSI|${session.id}|${attendees.length}-HADIR|WITA`;
  const qrUrl = await QRCode.toDataURL(verifyPayload, { width: 160, margin: 1 });
  doc.addImage(qrUrl, "PNG", 14, sigY, 24, 24);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(29, 78, 216);
  doc.text("STEMPEL VERIFIKASI DIGITAL", 41, sigY + 6);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(71, 85, 105);
  doc.text(`Total Tercatat Hadir: ${attendees.length} peserta`, 41, sigY + 11.5);
  doc.text(`Dicetak otomatis pada sistem Kombel Diskominfo Kupang`, 41, sigY + 17);

  // Signature Block on bottom right
  const sigX = width - 62;
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(8.5);
  doc.text("Oelamasi, Diskominfo Kab. Kupang", sigX, sigY + 4, {
    align: "center",
  });
  doc.setFont("helvetica", "bold");
  doc.text("Koordinator / Notulis Sesi", sigX, sigY + 9, { align: "center" });
  doc.setDrawColor(148, 163, 184);
  doc.line(sigX - 28, sigY + 23, sigX + 28, sigY + 23);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.text("Terverifikasi Sistem Presensi QR/Barcode", sigX, sigY + 27.5, {
    align: "center",
  });

  const safeCode = (group?.kode_kombel ?? "SESI").replace(/[/\\]/g, "-");
  doc.save(`Daftar-Hadir-${safeCode}.pdf`);
}

export function exportSessionAttendanceExcel({
  session,
  group,
  attendees,
  users,
}: Omit<ExportAttendanceParams, "speaker">): void {
  const wb = XLSX.utils.book_new();

  const rows = attendees.map((p, idx) => {
    const user = users.find((u) => u.id === p.user_id);
    return {
      No: idx + 1,
      "NIP / NIK": user?.nip_atau_nik ?? "-",
      "Nama Pegawai": user?.nama_lengkap ?? "-",
      "Bidang / Unit Kerja": user?.bidang_unit_kerja ?? "-",
      "Waktu Check-In (WITA)": `${formatTimeWita(p.waktu_check_in)} WITA`,
      "Metode Presensi": METODE_PRESENSI_LABELS[p.metode_presensi] ?? p.metode_presensi,
      "Token / Kode Terpakai": p.kode_token_terpakai ?? "-",
      "Koordinat GPS": p.koordinat_gps ?? "-",
      "Perangkat": p.perangkat_info ?? "-",
      "Status Hadir": STATUS_HADIR_LABELS[p.status_hadir],
      "Catatan Refleksi": p.catatan_refleksi || "-",
    };
  });

  const ws = XLSX.utils.json_to_sheet(rows);
  XLSX.utils.book_append_sheet(wb, ws, "Daftar Hadir Sesi");

  const metaSheet = XLSX.utils.json_to_sheet([
    {
      "Kelompok Kombel": group?.nama_kombel ?? "-",
      "Topik Sesi": session.judul_topik,
      "Waktu Pelaksanaan": `${formatDateLongWita(session.waktu_mulai)} (${formatTimeRangeWita(
        session.waktu_mulai,
        session.waktu_selesai
      )})`,
      "Bobot JP": session.bobot_jp,
      "Jumlah Tercatat": attendees.length,
    },
  ]);
  XLSX.utils.book_append_sheet(wb, metaSheet, "Info Sesi");

  const safeCode = (group?.kode_kombel ?? "SESI").replace(/[/\\]/g, "-");
  XLSX.writeFile(wb, `Daftar-Hadir-${safeCode}.xlsx`);
}
