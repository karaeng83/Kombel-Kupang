# Kombel Diskominfo Kupang

Aplikasi web manajemen dan kolaborasi **Komunitas Belajar (Community of Practice / CoP)** untuk **Dinas Komunikasi dan Informatika Kabupaten Kupang**.

## Fitur Utama
- **RBAC 4 Peran**: `SUPERADMIN_DISKOMINFO`, `KOORDINATOR_KOMBEL`, `NOTULIS_ADMINISTRATOR`, dan `ANGGOTA_KOMBEL` (dengan switcher peran demo pada sidebar).
- **Dashboard Kombel (`/`)**: KPI Strip keaktifan, grafik bulanan Sharing Session & JP, progres target tahunan 20 JP, peringkat kelompok paling aktif, serta agenda terdekat (WITA / UTC+8).
- **Direktori Kelompok Kombel (`/kelompok`)**: Daftar kelompok per bidang Diskominfo Kupang, gabung/keluar kelompok, usulan kelompok baru, dan manajemen anggota.
- **Jadwal & Sesi Belajar (`/sesi`)**: Tampilan daftar & kalender bulanan, **Check-In Presensi Mandiri** berbasis kode sesi + **Input Refleksi Belajar**, serta pelaporan sesi.
- **Forum Diskusi & Tanya Jawab (`/forum`)**: Diskusi teknis harian dengan tag bidang, lampiran, upvote, dan penanda **Terpecahkan (Solved)**.
- **Bank Pengetahuan (`/repositori`)**: Arsip slide materi, notulensi diskusi, SOP/panduan, template konfigurasi, dan rekaman video.
- **Sertifikat & Rekap JP Saya (`/sertifikat`)**: Gerbang **Survey Evaluasi** sebelum unduh PDF otomatis dengan **QR Code verifikasi** dan status sinkronisasi SIMPEG-NG.
- **Panel Pengelola & Verifikasi (`/admin`)**: Verifikasi laporan sesi, penerbitan sertifikat kolektif (TTE), approval usulan Kombel, rekap ASN + **Export Excel (.xlsx)** & **Export PDF**, serta Master Data Bidang.
- **Verifikasi Publik QR (`/verifikasi/[...nomor]`)**: Halaman verifikasi keaslian nomor sertifikat.

## Skema PostgreSQL / Supabase
- Migrasi tabel, enum, view analitik, dan kebijakan RLS: `supabase/migrations/001_initial_schema.sql`
- Data awal bertema Diskominfo Kabupaten Kupang: `supabase/seed.sql`

## Menjalankan Secara Lokal
```bash
npm install
npm run dev
```
Buka `http://localhost:3000`.
