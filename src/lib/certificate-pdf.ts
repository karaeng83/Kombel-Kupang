"use client";

import { jsPDF } from "jspdf";
import QRCode from "qrcode";
import { formatDateLongWita, formatJp, PERAN_PENERIMA_LABELS } from "@/lib/format";
import type {
  KombelCertificate,
  KombelGroup,
  KombelSession,
  UserProfile,
} from "@/types/database";

interface CertificatePdfParams {
  certificate: KombelCertificate;
  recipient: UserProfile;
  session: KombelSession;
  group?: KombelGroup;
}

export async function generateCertificateQrDataUrl(
  nomorSertifikat: string
): Promise<string> {
  const origin =
    typeof window !== "undefined"
      ? window.location.origin
      : "https://kombel.kupangkab.go.id";
  const verifyUrl = `${origin}/verifikasi/${nomorSertifikat}`;
  return QRCode.toDataURL(verifyUrl, {
    width: 240,
    margin: 1,
    color: {
      dark: "#0f172a",
      light: "#ffffff",
    },
  });
}

async function loadLogoDataUrl(): Promise<string | null> {
  if (typeof window === "undefined") return null;
  try {
    const res = await fetch("/images/logo-diskominfo-kupang.png");
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () =>
        typeof reader.result === "string"
          ? resolve(reader.result)
          : reject(new Error("Invalid reader result"));
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export async function downloadCertificatePdf({
  certificate,
  recipient,
  session,
  group,
}: CertificatePdfParams): Promise<void> {
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  const width = doc.internal.pageSize.getWidth();
  const height = doc.internal.pageSize.getHeight();

  // Clean light canvas
  doc.setFillColor(248, 250, 252);
  doc.rect(0, 0, width, height, "F");

  // White inner card
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.5);
  doc.roundedRect(10, 10, width - 20, height - 20, 4, 4, "FD");

  // Outer blue accent frame
  doc.setDrawColor(37, 99, 235);
  doc.setLineWidth(1.2);
  doc.roundedRect(13, 13, width - 26, height - 26, 3, 3, "S");

  // Top gradient-like layered header bar (blue-700 -> cyan-600 simulation)
  doc.setFillColor(29, 78, 216);
  doc.rect(13, 13, (width - 26) * 0.55, 22, "F");
  doc.setFillColor(37, 99, 235);
  doc.rect(13 + (width - 26) * 0.5, 13, (width - 26) * 0.3, 22, "F");
  doc.setFillColor(8, 145, 178);
  doc.rect(13 + (width - 26) * 0.78, 13, (width - 26) * 0.22, 22, "F");

  // Embed official logo on top-left header bar
  const logoDataUrl = await loadLogoDataUrl();
  if (logoDataUrl) {
    doc.setFillColor(255, 255, 255);
    doc.roundedRect(18, 15.5, 17, 17, 2, 2, "F");
    doc.addImage(logoDataUrl, "PNG", 19.5, 16.5, 14, 15);
  }

  // Header typography
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("PEMERINTAH KABUPATEN KUPANG", width / 2, 21, { align: "center" });
  doc.setFontSize(13.5);
  doc.text(
    "DINAS KOMUNIKASI DAN INFORMATIKA — KOMUNITAS BELAJAR (KOMBEL)",
    width / 2,
    29,
    { align: "center" }
  );

  // Title & Certificate Number
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(26);
  doc.text("SERTIFIKAT PENGHARGAAN", width / 2, 52, { align: "center" });

  doc.setTextColor(37, 99, 235);
  doc.setFont("courier", "bold");
  doc.setFontSize(11.5);
  doc.text(`Nomor: ${certificate.nomor_sertifikat}`, width / 2, 60, {
    align: "center",
  });

  // Divider line
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.6);
  doc.line(60, 65, width - 60, 65);

  // Recipient section
  doc.setTextColor(71, 85, 105);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.text("Diberikan kepada:", width / 2, 74, { align: "center" });

  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text(recipient.nama_lengkap, width / 2, 85, { align: "center" });

  doc.setTextColor(51, 65, 85);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10.5);
  doc.text(
    `NIP / NIK: ${recipient.nip_atau_nik}   •   ${recipient.jabatan}   •   ${recipient.bidang_unit_kerja}`,
    width / 2,
    93,
    { align: "center" }
  );

  // Participation statement
  const roleLabel =
    PERAN_PENERIMA_LABELS[certificate.peran_penerima] || certificate.peran_penerima;
  doc.setTextColor(51, 65, 85);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.text(
    `Atas partisipasi aktif sebagai ${roleLabel.toUpperCase()} dalam kegiatan Sharing Session Komunitas Belajar:`,
    width / 2,
    105,
    { align: "center" }
  );

  // Topic highlight box
  doc.setFillColor(239, 246, 255);
  doc.setDrawColor(191, 219, 254);
  doc.roundedRect(32, 110, width - 64, 24, 3, 3, "FD");

  doc.setTextColor(30, 58, 138);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13.5);
  const topicLines = doc.splitTextToSize(session.judul_topik, width - 78);
  doc.text(topicLines[0] ?? session.judul_topik, width / 2, 119, {
    align: "center",
  });

  doc.setTextColor(37, 99, 235);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(
    `${group?.nama_kombel ?? "Komunitas Belajar Diskominfo Kupang"}  •  ${formatDateLongWita(session.waktu_mulai)}`,
    width / 2,
    128,
    { align: "center" }
  );

  // JP Credit Badge
  doc.setFillColor(29, 78, 216);
  doc.roundedRect(width / 2 - 34, 139, 68, 11, 2, 2, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text(
    `BOBOT: ${formatJp(certificate.jumlah_jp)} JAM PELAJARAN (JP)`,
    width / 2,
    146.3,
    { align: "center" }
  );

  // Bottom Left: QR Verification Code
  const qrDataUrl = await generateCertificateQrDataUrl(
    certificate.nomor_sertifikat
  );
  doc.setDrawColor(226, 232, 240);
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(24, 155, 32, 32, 2, 2, "FD");
  doc.addImage(qrDataUrl, "PNG", 25.5, 156.5, 29, 29);

  doc.setTextColor(71, 85, 105);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.text("VERIFIKASI KEASLIAN (TTE BSrE)", 60, 163);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.text(
    "Pindai QR Code atau kunjungi portal Kombel Diskominfo Kupang",
    60,
    168.5
  );
  doc.setFont("courier", "normal");
  doc.text(`/verifikasi/${certificate.nomor_sertifikat}`, 60, 174);
  doc.setFont("helvetica", "normal");
  doc.text(
    `Diterbitkan: ${formatDateLongWita(certificate.issued_at)} (WITA)`,
    60,
    180
  );

  // Bottom Right: Signature Block
  const sigX = width - 75;
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.text(
    `Oelamasi, ${formatDateLongWita(certificate.issued_at)}`,
    sigX,
    159,
    { align: "center" }
  );
  doc.setFont("helvetica", "bold");
  doc.text("Kepala Dinas Komunikasi dan Informatika", sigX, 164, {
    align: "center",
  });
  doc.text("Kabupaten Kupang", sigX, 168.5, { align: "center" });

  doc.setDrawColor(37, 99, 235);
  doc.setFillColor(239, 246, 255);
  doc.roundedRect(sigX - 28, 171, 56, 10, 1.5, 1.5, "FD");
  doc.setTextColor(29, 78, 216);
  doc.setFontSize(7.5);
  doc.text("Ditandatangani secara elektronik (e-Sign BSrE)", sigX, 177.2, {
    align: "center",
  });

  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("Ir. Melkianus Taneo, M.T", sigX, 187.5, { align: "center" });

  const safeFilename = certificate.nomor_sertifikat.replace(/[/\\]/g, "-");
  doc.save(`Sertifikat-${safeFilename}.pdf`);
}
