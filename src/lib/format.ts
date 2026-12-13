import type {
  ApprovalStatus,
  KategoriDokumen,
  KategoriTagForum,
  MetodePresensi,
  MetodeSesi,
  PeranKombel,
  PeranPenerima,
  StatusHadir,
  StatusKelulusan,
  StatusLaporan,
  StatusSesi,
  UserRole,
} from "@/types/database";

const WITA_TZ = "Asia/Makassar";

export function formatDateWita(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: WITA_TZ,
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatDateLongWita(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: WITA_TZ,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function formatTimeWita(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: WITA_TZ,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  })
    .format(date)
    .replace(".", ":");
}

export function formatTimeRangeWita(startIso: string, endIso: string): string {
  return `${formatTimeWita(startIso)} – ${formatTimeWita(endIso)} WITA`;
}

export function formatDateTimeWita(iso: string): string {
  return `${formatDateWita(iso)}, ${formatTimeWita(iso)} WITA`;
}

export function formatJp(jp: number): string {
  if (!Number.isFinite(jp)) return "0";
  return Number.isInteger(jp) ? `${jp}` : jp.toFixed(1).replace(".", ",");
}

export function getInitials(name: string): string {
  const cleaned = name
    .replace(/^(Ir\.|Dra\.|Drs\.|Dr\.)\s+/i, "")
    .split(",")[0]
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "DK";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export const ROLE_LABELS: Record<UserRole, string> = {
  SUPERADMIN_DISKOMINFO: "Superadmin Diskominfo",
  KOORDINATOR_KOMBEL: "Koordinator Kombel",
  NOTULIS_ADMINISTRATOR: "Notulis / Admin Sesi",
  ANGGOTA_KOMBEL: "Anggota Kombel",
};

export const ROLE_SHORT_LABELS: Record<UserRole, string> = {
  SUPERADMIN_DISKOMINFO: "Superadmin",
  KOORDINATOR_KOMBEL: "Koordinator",
  NOTULIS_ADMINISTRATOR: "Notulis",
  ANGGOTA_KOMBEL: "Anggota",
};

export const ROLE_BADGE_CLASSES: Record<UserRole, string> = {
  SUPERADMIN_DISKOMINFO: "bg-blue-50 text-blue-700 ring-1 ring-blue-200",
  KOORDINATOR_KOMBEL: "bg-cyan-50 text-cyan-700 ring-1 ring-cyan-200",
  NOTULIS_ADMINISTRATOR: "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200",
  ANGGOTA_KOMBEL: "bg-slate-100 text-slate-700 ring-1 ring-slate-200",
};

export const STATUS_SESI_LABELS: Record<StatusSesi, string> = {
  TERJADWAL: "Terjadwal",
  BERLANGSUNG: "Sedang Berlangsung",
  SELESAI: "Selesai",
  DIBATALKAN: "Dibatalkan",
};

export const STATUS_SESI_CLASSES: Record<StatusSesi, string> = {
  TERJADWAL: "bg-blue-50 text-blue-700 ring-1 ring-blue-200",
  BERLANGSUNG: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
  SELESAI: "bg-slate-100 text-slate-700 ring-1 ring-slate-200",
  DIBATALKAN: "bg-rose-50 text-rose-700 ring-1 ring-rose-200",
};

export const METODE_SESI_LABELS: Record<MetodeSesi, string> = {
  DARING: "Daring (Online)",
  LURING: "Luring (Tatap Muka)",
  HYBRID: "Hybrid",
};

export const STATUS_LAPORAN_LABELS: Record<StatusLaporan, string> = {
  BELUM_DILAPORKAN: "Belum Dilaporkan",
  MENUNGGU_VERIFIKASI: "Menunggu Verifikasi",
  TERVERIFIKASI: "Terverifikasi",
  DITOLAK: "Perlu Perbaikan",
};

export const STATUS_LAPORAN_CLASSES: Record<StatusLaporan, string> = {
  BELUM_DILAPORKAN: "bg-slate-100 text-slate-600 ring-1 ring-slate-200",
  MENUNGGU_VERIFIKASI: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
  TERVERIFIKASI: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
  DITOLAK: "bg-rose-50 text-rose-700 ring-1 ring-rose-200",
};

export const APPROVAL_LABELS: Record<ApprovalStatus, string> = {
  MENUNGGU: "Menunggu Persetujuan",
  DISETUJUI: "Disetujui",
  DITOLAK: "Ditolak",
};

export const APPROVAL_CLASSES: Record<ApprovalStatus, string> = {
  MENUNGGU: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
  DISETUJUI: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
  DITOLAK: "bg-rose-50 text-rose-700 ring-1 ring-rose-200",
};

export const KATEGORI_DOC_LABELS: Record<KategoriDokumen, string> = {
  SLIDE_MATERI: "Slide Materi",
  NOTULENSI_DISKUSI: "Notulensi Diskusi",
  SOP_PANDUAN: "SOP & Panduan",
  REKAMAN_VIDEO: "Rekaman Video",
  SOURCE_CODE_TEMPLATE: "Template & Skrip",
};

export const KATEGORI_DOC_CLASSES: Record<KategoriDokumen, string> = {
  SLIDE_MATERI: "bg-blue-50 text-blue-700 ring-1 ring-blue-200",
  NOTULENSI_DISKUSI: "bg-cyan-50 text-cyan-700 ring-1 ring-cyan-200",
  SOP_PANDUAN: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
  REKAMAN_VIDEO: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
  SOURCE_CODE_TEMPLATE: "bg-slate-100 text-slate-700 ring-1 ring-slate-200",
};

export const PERAN_KOMBEL_LABELS: Record<PeranKombel, string> = {
  KOORDINATOR: "Koordinator",
  NOTULIS: "Notulis",
  ANGGOTA: "Anggota",
};

export const PERAN_PENERIMA_LABELS: Record<PeranPenerima, string> = {
  PESERTA: "Peserta",
  NARASUMBER: "Narasumber",
  MODERATOR: "Moderator",
};

export const STATUS_HADIR_LABELS: Record<StatusHadir, string> = {
  HADIR: "Hadir",
  IZIN: "Izin",
  TIDAK_HADIR: "Tidak Hadir",
};

export const STATUS_KELULUSAN_LABELS: Record<StatusKelulusan, string> = {
  BELUM_DINILAI: "Belum Dinilai",
  LULUS: "Lulus",
  TIDAK_LULUS: "Tidak Lulus",
};

export const KATEGORI_TAG_LABELS: Record<KategoriTagForum, string> = {
  TEKNIS_SPBE: "Teknis SPBE",
  INFRASTRUKTUR_JARINGAN: "Infrastruktur Jaringan",
  KEAMANAN_SIBER: "Keamanan Siber",
  KEHUMASAN_DIGITAL: "Kehumasan Digital",
  STATISTIK_DATA: "Statistik & Satu Data",
  UMUM: "Umum",
};

export const KATEGORI_TAG_CLASSES: Record<KategoriTagForum, string> = {
  TEKNIS_SPBE: "bg-blue-50 text-blue-700 ring-1 ring-blue-200",
  INFRASTRUKTUR_JARINGAN: "bg-cyan-50 text-cyan-800 ring-1 ring-cyan-200",
  KEAMANAN_SIBER: "bg-rose-50 text-rose-700 ring-1 ring-rose-200",
  KEHUMASAN_DIGITAL: "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200",
  STATISTIK_DATA: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
  UMUM: "bg-slate-100 text-slate-700 ring-1 ring-slate-200",
};

export const METODE_PRESENSI_LABELS: Record<MetodePresensi, string> = {
  SCAN_QR_PESERTA: "Hadir via QR",
  SCAN_BARCODE_PANITIA: "Hadir via Barcode ID",
  INPUT_MANUAL_NOTULIS: "Input Notulis",
};

export const METODE_PRESENSI_CLASSES: Record<MetodePresensi, string> = {
  SCAN_QR_PESERTA: "bg-blue-50 text-blue-700 ring-1 ring-blue-200",
  SCAN_BARCODE_PANITIA: "bg-cyan-50 text-cyan-800 ring-1 ring-cyan-200",
  INPUT_MANUAL_NOTULIS: "bg-slate-100 text-slate-700 ring-1 ring-slate-200",
};
