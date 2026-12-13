-- ============================================================================
-- KOMBEL DISKOMINFO KUPANG - Initial PostgreSQL / Supabase Migration
-- Dinas Komunikasi dan Informatika Kabupaten Kupang
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ----------------------------------------------------------------------------
-- 1. ENUM TYPES
-- ----------------------------------------------------------------------------

CREATE TYPE user_role_enum AS ENUM (
  'SUPERADMIN_DISKOMINFO',
  'KOORDINATOR_KOMBEL',
  'NOTULIS_ADMINISTRATOR',
  'ANGGOTA_KOMBEL'
);

CREATE TYPE pegawai_status_enum AS ENUM (
  'ASN',
  'NON_ASN'
);

CREATE TYPE kombel_status_enum AS ENUM (
  'AKTIF',
  'ARSIP'
);

CREATE TYPE approval_status_enum AS ENUM (
  'MENUNGGU',
  'DISETUJUI',
  'DITOLAK'
);

CREATE TYPE peran_kombel_enum AS ENUM (
  'KOORDINATOR',
  'NOTULIS',
  'ANGGOTA'
);

CREATE TYPE metode_sesi_enum AS ENUM (
  'DARING',
  'LURING',
  'HYBRID'
);

CREATE TYPE status_sesi_enum AS ENUM (
  'TERJADWAL',
  'BERLANGSUNG',
  'SELESAI',
  'DIBATALKAN'
);

CREATE TYPE status_laporan_enum AS ENUM (
  'BELUM_DILAPORKAN',
  'MENUNGGU_VERIFIKASI',
  'TERVERIFIKASI',
  'DITOLAK'
);

CREATE TYPE status_hadir_enum AS ENUM (
  'HADIR',
  'IZIN',
  'TIDAK_HADIR'
);

CREATE TYPE status_kelulusan_enum AS ENUM (
  'BELUM_DINILAI',
  'LULUS',
  'TIDAK_LULUS'
);

CREATE TYPE kategori_dokumen_enum AS ENUM (
  'SLIDE_MATERI',
  'NOTULENSI_DISKUSI',
  'SOP_PANDUAN',
  'REKAMAN_VIDEO',
  'SOURCE_CODE_TEMPLATE'
);

CREATE TYPE peran_penerima_enum AS ENUM (
  'PESERTA',
  'NARASUMBER',
  'MODERATOR'
);

-- ----------------------------------------------------------------------------
-- 2. TABLES
-- ----------------------------------------------------------------------------

-- Master Data Bidang / Sub-Bagian Diskominfo Kabupaten Kupang
CREATE TABLE master_bidang (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kode_bidang VARCHAR(32) UNIQUE NOT NULL,
  nama_bidang VARCHAR(160) NOT NULL,
  kepala_bidang VARCHAR(160) NOT NULL,
  jumlah_pegawai INT NOT NULL DEFAULT 0 CHECK (jumlah_pegawai >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Profil Pengguna & RBAC Khusus Kombel
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nip_atau_nik VARCHAR(32) UNIQUE NOT NULL,
  nama_lengkap VARCHAR(160) NOT NULL,
  jabatan VARCHAR(160) NOT NULL,
  bidang_unit_kerja VARCHAR(160) NOT NULL,
  role user_role_enum NOT NULL DEFAULT 'ANGGOTA_KOMBEL',
  status_pegawai pegawai_status_enum NOT NULL DEFAULT 'ASN',
  email VARCHAR(160) UNIQUE NOT NULL,
  avatar TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabel Kelompok Belajar (kombel_groups)
CREATE TABLE kombel_groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kode_kombel VARCHAR(32) UNIQUE NOT NULL,
  nama_kombel VARCHAR(200) NOT NULL,
  deskripsi TEXT NOT NULL,
  bidang_fokus VARCHAR(160) NOT NULL,
  kuota_maksimal INT NOT NULL DEFAULT 40 CHECK (kuota_maksimal > 0),
  status kombel_status_enum NOT NULL DEFAULT 'AKTIF',
  approval_status approval_status_enum NOT NULL DEFAULT 'MENUNGGU',
  banner_url TEXT,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabel Keanggotaan (kombel_members)
CREATE TABLE kombel_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kombel_id UUID NOT NULL REFERENCES kombel_groups(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  peran_kombel peran_kombel_enum NOT NULL DEFAULT 'ANGGOTA',
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (kombel_id, user_id)
);

-- Tabel Agenda Sharing Session / Belajar Bersama (kombel_sessions)
CREATE TABLE kombel_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kombel_id UUID NOT NULL REFERENCES kombel_groups(id) ON DELETE CASCADE,
  judul_topik VARCHAR(240) NOT NULL,
  deskripsi_materi TEXT NOT NULL,
  narasumber_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  metode metode_sesi_enum NOT NULL DEFAULT 'HYBRID',
  lokasi_atau_link_meeting TEXT NOT NULL,
  waktu_mulai TIMESTAMPTZ NOT NULL,
  waktu_selesai TIMESTAMPTZ NOT NULL,
  bobot_jp NUMERIC(4,1) NOT NULL DEFAULT 2.0 CHECK (bobot_jp > 0),
  status_sesi status_sesi_enum NOT NULL DEFAULT 'TERJADWAL',
  kode_presensi VARCHAR(24) NOT NULL,
  status_laporan status_laporan_enum NOT NULL DEFAULT 'BELUM_DILAPORKAN',
  catatan_verifikasi TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (waktu_selesai > waktu_mulai)
);

-- Tabel Daftar Hadir & Evaluasi Singkat (kombel_presensi)
CREATE TABLE kombel_presensi (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES kombel_sessions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  waktu_check_in TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  status_hadir status_hadir_enum NOT NULL DEFAULT 'HADIR',
  catatan_refleksi TEXT NOT NULL DEFAULT '',
  status_kelulusan status_kelulusan_enum NOT NULL DEFAULT 'BELUM_DINILAI',
  UNIQUE (session_id, user_id)
);

-- Tabel Repositori Pengetahuan & Notulensi (kombel_knowledge_repo)
CREATE TABLE kombel_knowledge_repo (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kombel_id UUID NOT NULL REFERENCES kombel_groups(id) ON DELETE CASCADE,
  session_id UUID REFERENCES kombel_sessions(id) ON DELETE SET NULL,
  judul_dokumen VARCHAR(240) NOT NULL,
  kategori kategori_dokumen_enum NOT NULL,
  file_url TEXT NOT NULL,
  ringkasan_eksekutif TEXT NOT NULL,
  uploaded_by UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  download_count INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabel Forum Diskusi Asinkronus (kombel_forums & kombel_forum_replies)
CREATE TABLE kombel_forums (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kombel_id UUID REFERENCES kombel_groups(id) ON DELETE SET NULL,
  author_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  judul VARCHAR(240) NOT NULL,
  konten TEXT NOT NULL,
  tag_bidang VARCHAR(160) NOT NULL,
  tags TEXT[] NOT NULL DEFAULT '{}',
  is_solved BOOLEAN NOT NULL DEFAULT FALSE,
  solved_reply_id UUID,
  attachment_url TEXT,
  attachment_name VARCHAR(200),
  views_count INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE kombel_forum_replies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  forum_id UUID NOT NULL REFERENCES kombel_forums(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  konten TEXT NOT NULL,
  attachment_url TEXT,
  is_accepted_solution BOOLEAN NOT NULL DEFAULT FALSE,
  upvotes INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE kombel_forums
  ADD CONSTRAINT fk_forums_solved_reply
  FOREIGN KEY (solved_reply_id) REFERENCES kombel_forum_replies(id) ON DELETE SET NULL;

-- Tabel Sertifikat & Rekap JP (kombel_certificates)
CREATE TABLE kombel_certificates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES kombel_sessions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  nomor_sertifikat VARCHAR(100) UNIQUE NOT NULL,
  peran_penerima peran_penerima_enum NOT NULL DEFAULT 'PESERTA',
  jumlah_jp NUMERIC(4,1) NOT NULL CHECK (jumlah_jp > 0),
  file_pdf_url TEXT NOT NULL,
  survey_completed BOOLEAN NOT NULL DEFAULT FALSE,
  survey_rating INT CHECK (survey_rating BETWEEN 1 AND 5),
  survey_feedback TEXT,
  simpeg_synced BOOLEAN NOT NULL DEFAULT FALSE,
  issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (session_id, user_id)
);

-- ----------------------------------------------------------------------------
-- 3. INDEXES
-- ----------------------------------------------------------------------------

CREATE INDEX idx_kombel_groups_bidang ON kombel_groups(bidang_fokus);
CREATE INDEX idx_kombel_groups_status ON kombel_groups(status, approval_status);
CREATE INDEX idx_kombel_members_kombel ON kombel_members(kombel_id);
CREATE INDEX idx_kombel_members_user ON kombel_members(user_id);
CREATE INDEX idx_kombel_sessions_kombel ON kombel_sessions(kombel_id);
CREATE INDEX idx_kombel_sessions_waktu_mulai ON kombel_sessions(waktu_mulai DESC);
CREATE INDEX idx_kombel_sessions_status ON kombel_sessions(status_sesi, status_laporan);
CREATE INDEX idx_kombel_presensi_session ON kombel_presensi(session_id);
CREATE INDEX idx_kombel_presensi_user ON kombel_presensi(user_id);
CREATE INDEX idx_knowledge_repo_kombel ON kombel_knowledge_repo(kombel_id);
CREATE INDEX idx_knowledge_repo_kategori ON kombel_knowledge_repo(kategori);
CREATE INDEX idx_forums_tag_bidang ON kombel_forums(tag_bidang);
CREATE INDEX idx_forums_is_solved ON kombel_forums(is_solved);
CREATE INDEX idx_forum_replies_forum ON kombel_forum_replies(forum_id);
CREATE INDEX idx_certificates_user ON kombel_certificates(user_id);
CREATE INDEX idx_certificates_nomor ON kombel_certificates(nomor_sertifikat);

-- ----------------------------------------------------------------------------
-- 4. ANALYTICAL VIEWS
-- ----------------------------------------------------------------------------

CREATE OR REPLACE VIEW v_rekap_jp_pegawai AS
SELECT
  u.id AS user_id,
  u.nip_atau_nik,
  u.nama_lengkap,
  u.jabatan,
  u.bidang_unit_kerja,
  u.role,
  u.status_pegawai,
  COUNT(DISTINCT c.id) AS total_sertifikat,
  COALESCE(SUM(c.jumlah_jp), 0)::NUMERIC(6,1) AS total_jp,
  COUNT(DISTINCT p.id) FILTER (WHERE p.status_hadir = 'HADIR') AS total_kehadiran
FROM users u
LEFT JOIN kombel_certificates c ON c.user_id = u.id
LEFT JOIN kombel_presensi p ON p.user_id = u.id
GROUP BY u.id;

CREATE OR REPLACE VIEW v_peringkat_kombel AS
SELECT
  g.id AS kombel_id,
  g.kode_kombel,
  g.nama_kombel,
  g.bidang_fokus,
  g.status,
  g.approval_status,
  COUNT(DISTINCT m.user_id) AS jumlah_anggota,
  COUNT(DISTINCT s.id) FILTER (WHERE s.status_sesi IN ('SELESAI', 'BERLANGSUNG')) AS jumlah_sesi_terlaksana,
  COALESCE(SUM(DISTINCT s.bobot_jp) FILTER (WHERE s.status_sesi = 'SELESAI'), 0)::NUMERIC(6,1) AS total_jp_terselenggara,
  COUNT(DISTINCT k.id) AS jumlah_dokumen
FROM kombel_groups g
LEFT JOIN kombel_members m ON m.kombel_id = g.id
LEFT JOIN kombel_sessions s ON s.kombel_id = g.id
LEFT JOIN kombel_knowledge_repo k ON k.kombel_id = g.id
GROUP BY g.id;

-- ----------------------------------------------------------------------------
-- 5. ROW LEVEL SECURITY (RLS) POLICIES
-- ----------------------------------------------------------------------------

ALTER TABLE master_bidang ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE kombel_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE kombel_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE kombel_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE kombel_presensi ENABLE ROW LEVEL SECURITY;
ALTER TABLE kombel_knowledge_repo ENABLE ROW LEVEL SECURITY;
ALTER TABLE kombel_forums ENABLE ROW LEVEL SECURITY;
ALTER TABLE kombel_forum_replies ENABLE ROW LEVEL SECURITY;
ALTER TABLE kombel_certificates ENABLE ROW LEVEL SECURITY;

-- Helper function for current user's role
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS user_role_enum
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT role FROM public.users WHERE id = auth.uid();
$$;

-- Read policies for authenticated Diskominfo users
CREATE POLICY "Authenticated read master_bidang" ON master_bidang FOR SELECT TO authenticated USING (true);
CREATE POLICY "Superadmin manage master_bidang" ON master_bidang FOR ALL TO authenticated
  USING (public.get_my_role() = 'SUPERADMIN_DISKOMINFO')
  WITH CHECK (public.get_my_role() = 'SUPERADMIN_DISKOMINFO');

CREATE POLICY "Authenticated read users" ON users FOR SELECT TO authenticated USING (true);
CREATE POLICY "Self or Superadmin update users" ON users FOR UPDATE TO authenticated
  USING (id = auth.uid() OR public.get_my_role() = 'SUPERADMIN_DISKOMINFO');

CREATE POLICY "Authenticated read kombel_groups" ON kombel_groups FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated propose kombel_groups" ON kombel_groups FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Superadmin or Koordinator manage kombel_groups" ON kombel_groups FOR UPDATE TO authenticated
  USING (
    public.get_my_role() = 'SUPERADMIN_DISKOMINFO'
    OR EXISTS (
      SELECT 1 FROM kombel_members km
      WHERE km.kombel_id = kombel_groups.id AND km.user_id = auth.uid() AND km.peran_kombel = 'KOORDINATOR'
    )
  );

CREATE POLICY "Authenticated read kombel_members" ON kombel_members FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users join/leave kombel_members" ON kombel_members FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid() OR public.get_my_role() IN ('SUPERADMIN_DISKOMINFO', 'KOORDINATOR_KOMBEL'));
CREATE POLICY "Users or Koordinator remove kombel_members" ON kombel_members FOR DELETE TO authenticated
  USING (user_id = auth.uid() OR public.get_my_role() IN ('SUPERADMIN_DISKOMINFO', 'KOORDINATOR_KOMBEL'));

CREATE POLICY "Authenticated read kombel_sessions" ON kombel_sessions FOR SELECT TO authenticated USING (true);
CREATE POLICY "Managers write kombel_sessions" ON kombel_sessions FOR ALL TO authenticated
  USING (public.get_my_role() IN ('SUPERADMIN_DISKOMINFO', 'KOORDINATOR_KOMBEL', 'NOTULIS_ADMINISTRATOR'))
  WITH CHECK (public.get_my_role() IN ('SUPERADMIN_DISKOMINFO', 'KOORDINATOR_KOMBEL', 'NOTULIS_ADMINISTRATOR'));

CREATE POLICY "Authenticated read kombel_presensi" ON kombel_presensi FOR SELECT TO authenticated USING (true);
CREATE POLICY "Self check-in or manager write kombel_presensi" ON kombel_presensi FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() OR public.get_my_role() IN ('SUPERADMIN_DISKOMINFO', 'KOORDINATOR_KOMBEL', 'NOTULIS_ADMINISTRATOR'));
CREATE POLICY "Manager or self update kombel_presensi" ON kombel_presensi FOR UPDATE TO authenticated
  USING (user_id = auth.uid() OR public.get_my_role() IN ('SUPERADMIN_DISKOMINFO', 'KOORDINATOR_KOMBEL', 'NOTULIS_ADMINISTRATOR'));

CREATE POLICY "Authenticated read knowledge_repo" ON kombel_knowledge_repo FOR SELECT TO authenticated USING (true);
CREATE POLICY "Managers upload knowledge_repo" ON kombel_knowledge_repo FOR INSERT TO authenticated
  WITH CHECK (public.get_my_role() IN ('SUPERADMIN_DISKOMINFO', 'KOORDINATOR_KOMBEL', 'NOTULIS_ADMINISTRATOR'));

CREATE POLICY "Authenticated read forums" ON kombel_forums FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated create forums" ON kombel_forums FOR INSERT TO authenticated WITH CHECK (author_id = auth.uid());
CREATE POLICY "Author or manager update forums" ON kombel_forums FOR UPDATE TO authenticated
  USING (author_id = auth.uid() OR public.get_my_role() IN ('SUPERADMIN_DISKOMINFO', 'KOORDINATOR_KOMBEL'));

CREATE POLICY "Authenticated read forum_replies" ON kombel_forum_replies FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated create forum_replies" ON kombel_forum_replies FOR INSERT TO authenticated WITH CHECK (author_id = auth.uid());
CREATE POLICY "Authenticated update forum_replies" ON kombel_forum_replies FOR UPDATE TO authenticated USING (true);

-- Public verification read for QR verification route + authenticated owner/superadmin read
CREATE POLICY "Public verify certificates by number" ON kombel_certificates FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Superadmin issue certificates" ON kombel_certificates FOR INSERT TO authenticated
  WITH CHECK (public.get_my_role() IN ('SUPERADMIN_DISKOMINFO', 'KOORDINATOR_KOMBEL'));
CREATE POLICY "Owner complete survey or Superadmin sync" ON kombel_certificates FOR UPDATE TO authenticated
  USING (user_id = auth.uid() OR public.get_my_role() = 'SUPERADMIN_DISKOMINFO');
