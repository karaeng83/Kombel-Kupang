export type UserRole =
  | "SUPERADMIN_DISKOMINFO"
  | "KOORDINATOR_KOMBEL"
  | "NOTULIS_ADMINISTRATOR"
  | "ANGGOTA_KOMBEL";

export type PegawaiStatus = "ASN" | "NON_ASN";

export type KombelStatus = "AKTIF" | "ARSIP";

export type ApprovalStatus = "MENUNGGU" | "DISETUJUI" | "DITOLAK";

export type PeranKombel = "KOORDINATOR" | "NOTULIS" | "ANGGOTA";

export type MetodeSesi = "DARING" | "LURING" | "HYBRID";

export type StatusSesi = "TERJADWAL" | "BERLANGSUNG" | "SELESAI" | "DIBATALKAN";

export type StatusLaporan =
  | "BELUM_DILAPORKAN"
  | "MENUNGGU_VERIFIKASI"
  | "TERVERIFIKASI"
  | "DITOLAK";

export type StatusHadir = "HADIR" | "IZIN" | "TIDAK_HADIR";

export type StatusKelulusan = "BELUM_DINILAI" | "LULUS" | "TIDAK_LULUS";

export type KategoriDokumen =
  | "SLIDE_MATERI"
  | "NOTULENSI_DISKUSI"
  | "SOP_PANDUAN"
  | "REKAMAN_VIDEO"
  | "SOURCE_CODE_TEMPLATE";

export type PeranPenerima = "PESERTA" | "NARASUMBER" | "MODERATOR";

export type KategoriTagForum =
  | "TEKNIS_SPBE"
  | "INFRASTRUKTUR_JARINGAN"
  | "KEAMANAN_SIBER"
  | "KEHUMASAN_DIGITAL"
  | "STATISTIK_DATA"
  | "UMUM";

export type TipePresensi = "CHECK_IN" | "CHECK_OUT";

export type MetodePresensi =
  | "SCAN_QR_PESERTA"
  | "SCAN_BARCODE_PANITIA"
  | "INPUT_MANUAL_NOTULIS";

export interface MasterBidang {
  id: string;
  kode_bidang: string;
  nama_bidang: string;
  kepala_bidang: string;
  jumlah_pegawai: number;
  created_at: string;
}

export interface UserProfile {
  id: string;
  nip_atau_nik: string;
  nama_lengkap: string;
  jabatan: string;
  bidang_unit_kerja: string;
  role: UserRole;
  status_pegawai: PegawaiStatus;
  email: string;
  avatar: string;
  created_at: string;
}

export interface KombelGroup {
  id: string;
  kode_kombel: string;
  nama_kombel: string;
  deskripsi: string;
  bidang_fokus: string;
  kuota_maksimal: number;
  status: KombelStatus;
  approval_status: ApprovalStatus;
  banner_url: string;
  created_by: string;
  created_at: string;
}

export interface KombelMember {
  id: string;
  kombel_id: string;
  user_id: string;
  peran_kombel: PeranKombel;
  joined_at: string;
}

export interface KombelSession {
  id: string;
  kombel_id: string;
  judul_topik: string;
  deskripsi_materi: string;
  narasumber_id: string;
  metode: MetodeSesi;
  lokasi_atau_link_meeting: string;
  waktu_mulai: string;
  waktu_selesai: string;
  bobot_jp: number;
  status_sesi: StatusSesi;
  kode_presensi: string;
  status_laporan: StatusLaporan;
  catatan_verifikasi?: string;
  created_at: string;
}

export interface KombelPresensi {
  id: string;
  session_id: string;
  user_id: string;
  waktu_check_in: string;
  waktu_check_out?: string;
  status_hadir: StatusHadir;
  catatan_refleksi: string;
  status_kelulusan: StatusKelulusan;
  metode_presensi: MetodePresensi;
  kode_token_terpakai?: string;
  koordinat_gps?: string;
  perangkat_info?: string;
}

export interface SesiQrToken {
  id: string;
  session_id: string;
  token_unik: string;
  kode_cadangan: string;
  tipe_presensi: TipePresensi;
  expires_at: string;
  created_by: string;
  created_at: string;
}

export interface KombelKnowledgeDoc {
  id: string;
  kombel_id: string;
  session_id: string | null;
  judul_dokumen: string;
  kategori: KategoriDokumen;
  file_url: string;
  ringkasan_eksekutif: string;
  uploaded_by: string;
  download_count: number;
  created_at: string;
}

export interface KombelForumThread {
  id: string;
  kombel_id: string | null;
  author_id: string;
  judul: string;
  konten: string;
  tag_bidang: string;
  kategori_tag: KategoriTagForum;
  tags: string[];
  is_solved: boolean;
  pinned: boolean;
  solved_reply_id: string | null;
  attachment_url?: string;
  attachment_name?: string;
  views_count: number;
  created_at: string;
}

export interface KombelForumReply {
  id: string;
  forum_id: string;
  author_id: string;
  konten: string;
  lampiran_url?: string;
  attachment_url?: string;
  attachment_name?: string;
  is_accepted_solution: boolean;
  upvotes: number;
  created_at: string;
}

export interface KombelChatMessage {
  id: string;
  kombel_id: string;
  sender_id: string;
  pesan: string;
  file_attachment_url?: string;
  file_attachment_name?: string;
  reply_to_message_id?: string | null;
  created_at: string;
}

export interface KombelCertificate {
  id: string;
  session_id: string;
  user_id: string;
  nomor_sertifikat: string;
  peran_penerima: PeranPenerima;
  jumlah_jp: number;
  file_pdf_url: string;
  survey_completed: boolean;
  survey_rating?: number;
  survey_feedback?: string;
  simpeg_synced: boolean;
  issued_at: string;
}

export interface KombelDatabaseState {
  master_bidang: MasterBidang[];
  users: UserProfile[];
  kombel_groups: KombelGroup[];
  kombel_members: KombelMember[];
  kombel_sessions: KombelSession[];
  kombel_presensi: KombelPresensi[];
  sesi_qr_tokens: SesiQrToken[];
  kombel_knowledge_repo: KombelKnowledgeDoc[];
  kombel_forums: KombelForumThread[];
  kombel_forum_replies: KombelForumReply[];
  kombel_chat_messages: KombelChatMessage[];
  kombel_certificates: KombelCertificate[];
}
