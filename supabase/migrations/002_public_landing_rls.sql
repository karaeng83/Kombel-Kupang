-- ============================================================================
-- KOMBEL DISKOMINFO KUPANG - Public Landing Page RLS & Views
-- Allows unauthenticated (anon) read access for public showcase & statistics
-- ============================================================================

-- Safe public pegawai directory view (hides private email/role details if desired)
CREATE OR REPLACE VIEW v_public_pegawai_names AS
SELECT
  id,
  nama_lengkap,
  jabatan,
  bidang_unit_kerja,
  status_pegawai
FROM users;

GRANT SELECT ON v_public_pegawai_names TO anon, authenticated;

-- Public aggregate statistics view for Hero floating stats bar
CREATE OR REPLACE VIEW v_public_landing_stats AS
SELECT
  (SELECT COUNT(*) FROM kombel_groups WHERE status = 'AKTIF' AND approval_status = 'DISETUJUI')::INT AS total_kelompok_aktif,
  (SELECT COUNT(DISTINCT user_id) FROM kombel_members)::INT AS total_anggota_terdaftar,
  (SELECT COUNT(*) FROM kombel_sessions WHERE status_sesi IN ('SELESAI', 'BERLANGSUNG'))::INT AS total_sesi_terlaksana,
  (SELECT COUNT(*) FROM kombel_knowledge_repo WHERE kategori IN ('SLIDE_MATERI', 'NOTULENSI_DISKUSI', 'SOP_PANDUAN'))::INT AS total_dokumen_publik;

GRANT SELECT ON v_public_landing_stats TO anon, authenticated;

-- Public (anon) read policies on core tables for the Landing Page
CREATE POLICY "Public read active approved kombel_groups"
  ON kombel_groups FOR SELECT TO anon
  USING (status = 'AKTIF' AND approval_status = 'DISETUJUI');

CREATE POLICY "Public read kombel_members for counts"
  ON kombel_members FOR SELECT TO anon
  USING (true);

CREATE POLICY "Public read kombel_sessions"
  ON kombel_sessions FOR SELECT TO anon
  USING (status_sesi IN ('TERJADWAL', 'BERLANGSUNG', 'SELESAI'));

CREATE POLICY "Public read public knowledge_repo"
  ON kombel_knowledge_repo FOR SELECT TO anon
  USING (kategori IN ('SLIDE_MATERI', 'NOTULENSI_DISKUSI', 'SOP_PANDUAN'));

-- Also allow anon read on users for public certificate verification & coordinator/speaker names
CREATE POLICY "Public read basic user profiles"
  ON users FOR SELECT TO anon
  USING (true);
