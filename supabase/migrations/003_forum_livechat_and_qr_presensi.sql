-- ============================================================================
-- KOMBEL DISKOMINFO KUPANG - Migration 003
-- Bagian 1: Forum Diskusi Terstruktur & Live Chat Real-Time per Kelompok
-- Bagian 2: Presensi Dinamis QR Code, Barcode ID Pegawai & Kiosk Scanner
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. ENUM TYPES
-- ----------------------------------------------------------------------------

CREATE TYPE kategori_tag_forum_enum AS ENUM (
  'TEKNIS_SPBE',
  'INFRASTRUKTUR_JARINGAN',
  'KEAMANAN_SIBER',
  'KEHUMASAN_DIGITAL',
  'STATISTIK_DATA',
  'UMUM'
);

CREATE TYPE tipe_presensi_enum AS ENUM (
  'CHECK_IN',
  'CHECK_OUT'
);

CREATE TYPE metode_presensi_enum AS ENUM (
  'SCAN_QR_PESERTA',
  'SCAN_BARCODE_PANITIA',
  'INPUT_MANUAL_NOTULIS'
);

-- ----------------------------------------------------------------------------
-- 2. BAGIAN 1: FORUM THREADS, REPLIES & LIVE CHAT KELOMPOK
-- ----------------------------------------------------------------------------

CREATE TABLE forum_threads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kombel_id UUID REFERENCES kombel_groups(id) ON DELETE SET NULL,
  author_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  judul VARCHAR(240) NOT NULL,
  konten TEXT NOT NULL,
  kategori_tag kategori_tag_forum_enum NOT NULL DEFAULT 'UMUM',
  is_solved BOOLEAN NOT NULL DEFAULT FALSE,
  pinned BOOLEAN NOT NULL DEFAULT FALSE,
  views_count INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE forum_replies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  thread_id UUID NOT NULL REFERENCES forum_threads(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  konten TEXT NOT NULL,
  lampiran_url TEXT,
  is_accepted_answer BOOLEAN NOT NULL DEFAULT FALSE,
  upvotes_count INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE kombel_chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kombel_id UUID NOT NULL REFERENCES kombel_groups(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  pesan TEXT NOT NULL,
  file_attachment_url TEXT,
  file_attachment_name VARCHAR(200),
  reply_to_message_id UUID REFERENCES kombel_chat_messages(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_forum_threads_kombel ON forum_threads(kombel_id);
CREATE INDEX idx_forum_threads_kategori ON forum_threads(kategori_tag);
CREATE INDEX idx_forum_threads_solved_pinned ON forum_threads(pinned DESC, is_solved, created_at DESC);
CREATE INDEX idx_forum_replies_thread ON forum_replies(thread_id);
CREATE INDEX idx_kombel_chat_kombel_created ON kombel_chat_messages(kombel_id, created_at ASC);

-- ----------------------------------------------------------------------------
-- 3. BAGIAN 2: PRESENSI BERBASIS QR CODE & BARCODE NIP
-- ----------------------------------------------------------------------------

CREATE TABLE sesi_qr_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES kombel_sessions(id) ON DELETE CASCADE,
  token_unik VARCHAR(128) UNIQUE NOT NULL,
  kode_cadangan VARCHAR(12) NOT NULL,
  tipe_presensi tipe_presensi_enum NOT NULL DEFAULT 'CHECK_IN',
  expires_at TIMESTAMPTZ NOT NULL,
  created_by UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_sesi_qr_tokens_session ON sesi_qr_tokens(session_id, expires_at DESC);
CREATE INDEX idx_sesi_qr_tokens_unik ON sesi_qr_tokens(token_unik);

-- Perluasan tabel kombel_presensi
ALTER TABLE kombel_presensi
  ADD COLUMN IF NOT EXISTS metode_presensi metode_presensi_enum NOT NULL DEFAULT 'INPUT_MANUAL_NOTULIS',
  ADD COLUMN IF NOT EXISTS kode_token_terpakai VARCHAR(128),
  ADD COLUMN IF NOT EXISTS koordinat_gps VARCHAR(120),
  ADD COLUMN IF NOT EXISTS perangkat_info TEXT,
  ADD COLUMN IF NOT EXISTS waktu_check_out TIMESTAMPTZ;

-- ----------------------------------------------------------------------------
-- 4. ROW LEVEL SECURITY (RLS) POLICIES
-- ----------------------------------------------------------------------------

ALTER TABLE forum_threads ENABLE ROW LEVEL SECURITY;
ALTER TABLE forum_replies ENABLE ROW LEVEL SECURITY;
ALTER TABLE kombel_chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE sesi_qr_tokens ENABLE ROW LEVEL SECURITY;

-- Forum threads & replies
CREATE POLICY "Authenticated read forum_threads" ON forum_threads FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated create forum_threads" ON forum_threads FOR INSERT TO authenticated WITH CHECK (author_id = auth.uid());
CREATE POLICY "Author or Koordinator update forum_threads" ON forum_threads FOR UPDATE TO authenticated
  USING (author_id = auth.uid() OR public.get_my_role() IN ('SUPERADMIN_DISKOMINFO', 'KOORDINATOR_KOMBEL'));

CREATE POLICY "Authenticated read forum_replies" ON forum_replies FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated create forum_replies" ON forum_replies FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Authenticated update forum_replies" ON forum_replies FOR UPDATE TO authenticated USING (true);

-- Live Chat per Kelompok Kombel
CREATE POLICY "Authenticated read kombel_chat_messages" ON kombel_chat_messages FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated send kombel_chat_messages" ON kombel_chat_messages FOR INSERT TO authenticated WITH CHECK (sender_id = auth.uid());

-- Dynamic QR Tokens (hanya pengelola yang menerbitkan, semua anggota dapat validasi)
CREATE POLICY "Authenticated read sesi_qr_tokens" ON sesi_qr_tokens FOR SELECT TO authenticated USING (true);
CREATE POLICY "Managers create sesi_qr_tokens" ON sesi_qr_tokens FOR INSERT TO authenticated
  WITH CHECK (public.get_my_role() IN ('SUPERADMIN_DISKOMINFO', 'KOORDINATOR_KOMBEL', 'NOTULIS_ADMINISTRATOR'));

-- ----------------------------------------------------------------------------
-- 5. SUPABASE REALTIME PUBLICATION (Safe idempotent registration)
-- ----------------------------------------------------------------------------

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    IF NOT EXISTS (
      SELECT 1 FROM pg_publication_tables
      WHERE pubname = 'supabase_realtime' AND tablename = 'kombel_chat_messages'
    ) THEN
      ALTER PUBLICATION supabase_realtime ADD TABLE kombel_chat_messages;
    END IF;

    IF NOT EXISTS (
      SELECT 1 FROM pg_publication_tables
      WHERE pubname = 'supabase_realtime' AND tablename = 'kombel_presensi'
    ) THEN
      ALTER PUBLICATION supabase_realtime ADD TABLE kombel_presensi;
    END IF;

    IF NOT EXISTS (
      SELECT 1 FROM pg_publication_tables
      WHERE pubname = 'supabase_realtime' AND tablename = 'sesi_qr_tokens'
    ) THEN
      ALTER PUBLICATION supabase_realtime ADD TABLE sesi_qr_tokens;
    END IF;
  END IF;
END $$;
