-- ============================================================================
-- KOMBEL DISKOMINFO KUPANG - Seeder 003
-- Forum Threads, Live Chat Kelompok & Dynamic QR Presensi
-- ============================================================================

INSERT INTO forum_threads (id, kombel_id, author_id, judul, konten, kategori_tag, is_solved, pinned, views_count, created_at) VALUES
  ('91000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000006', 'Paket ICMP & HTTP Timeout ke Subdomain Dinas Kesehatan dari VLAN 20', 'Sejak pergantian switch distribusi Gedung B pagi ini, akses dari VLAN 20 menuju server Dinkes mengalami RTO berkala tiap 10 menit, namun dari VLAN Server normal. Apakah ada loop atau konflik gateway di MikroTik?', 'INFRASTRUKTUR_JARINGAN', TRUE, TRUE, 64, '2026-12-10T10:15:00+08:00'),
  ('91000000-0000-4000-8000-000000000002', '30000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000005', 'Error 422 Passphrase Expired saat Pengujian Callback e-Sign BSrE', 'Saat menguji endpoint /api/sign/pdf di environment staging, respons mengembalikan kode 422 padahal passphrase spesimen sudah benar. Adakah rekan yang pernah mengalami perbedaan encoding multipart file?', 'TEKNIS_SPBE', FALSE, FALSE, 39, '2026-12-12T14:20:00+08:00'),
  ('91000000-0000-4000-8000-000000000003', '30000000-0000-4000-8000-000000000003', '20000000-0000-4000-8000-000000000008', 'Optimasi Kecepatan Muat Galeri Foto Portal Berita kupangkab.go.id', 'Halaman utama portal berita terasa lambat di jaringan seluler kecamatan karena unggahan foto press release rata-rata 4 MB. Rekomendasi plugin kompresi WebP otomatis?', 'KEHUMASAN_DIGITAL', TRUE, FALSE, 51, '2026-12-09T11:30:00+08:00'),
  ('91000000-0000-4000-8000-000000000004', '30000000-0000-4000-8000-000000000004', '20000000-0000-4000-8000-000000000004', 'Format Kode Wilayah Kemendagri Terbaru pada Dataset Kemiskinan Ekstrem', 'Beberapa OPD masih mengirimkan tabel Excel dengan kode kecamatan lama sebelum pemekaran. Bagaimana konvensi kolom kode wilayah BPS vs Kemendagri yang kita pakai di portal Satu Data Kab. Kupang?', 'STATISTIK_DATA', FALSE, FALSE, 28, '2026-12-11T16:00:00+08:00'),
  ('91000000-0000-4000-8000-000000000005', '30000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000005', 'Rekomendasi Aturan WAF ModSecurity untuk Portal Layanan Kecamatan', 'Ditemukan lonjakan request SQL injection otomatis pada form pencarian portal kecamatan. Apakah template OWASP CRS v4 sudah aman diterapkan tanpa memblokir input tanda kutip pada nama warga?', 'KEAMANAN_SIBER', FALSE, TRUE, 45, '2026-12-13T09:15:00+08:00');

INSERT INTO forum_replies (id, thread_id, user_id, konten, lampiran_url, is_accepted_answer, upvotes_count, created_at) VALUES
  ('92000000-0000-4000-8000-000000000001', '91000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000005', 'Cek tabel ARP pada router inti. Kemungkinan ada IP gateway 10.20.1.1 yang terduplikasi oleh perangkat AP baru di Gedung B.', NULL, FALSE, 4, '2026-12-10T10:35:00+08:00'),
  ('92000000-0000-4000-8000-000000000002', '91000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000002', 'RSTP di switch Gedung B mengalami TCN flood karena ada loop di port 12. Aktifkan BPDU Guard pada semua access port VLAN 20, lalu bersihkan ARP cache.', '/docs/bpdu-guard-vlan20.txt', TRUE, 9, '2026-12-10T11:02:00+08:00'),
  ('92000000-0000-4000-8000-000000000003', '91000000-0000-4000-8000-000000000003', '20000000-0000-4000-8000-000000000002', 'Gunakan konversi otomatis ke WebP max-width 1400px di pipeline Nginx/ImageMagick dan aktifkan cache static assets 30 hari.', NULL, TRUE, 7, '2026-12-09T13:10:00+08:00');

INSERT INTO kombel_chat_messages (id, kombel_id, sender_id, pesan, file_attachment_url, file_attachment_name, reply_to_message_id, created_at) VALUES
  ('93000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000002', 'Selamat malam rekan-rekan Kombel SPBE. Sesi peta rencana SPLP malam ini menggunakan QR Code dinamis di layar Aula & Zoom ya.', NULL, NULL, NULL, '2026-12-13T18:10:00+08:00'),
  ('93000000-0000-4000-8000-000000000002', '30000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000004', 'Siap Pak Koordinator. Draft matrik domain data & aplikasi SPBE 2027 sudah saya lampirkan untuk bahan diskusi.', '/docs/matrik-spbe-2027.pdf', 'matrik-spbe-2027.pdf', '93000000-0000-4000-8000-000000000001', '2026-12-13T18:18:00+08:00'),
  ('93000000-0000-4000-8000-000000000003', '30000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000005', 'Baik, saya sudah masuk ruang Zoom dan siap membantu pengujian endpoint API Gateway.', NULL, NULL, NULL, '2026-12-13T18:24:00+08:00'),
  ('93000000-0000-4000-8000-000000000004', '30000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000005', 'Tim NOC mohon cek grafik trafik fiber optik Civic Center pasca pemeliharaan switch Gedung B.', NULL, NULL, NULL, '2026-12-13T17:40:00+08:00'),
  ('93000000-0000-4000-8000-000000000005', '30000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000006', 'Sudah termonitor stabil di bawah 45% utilisasi, redaman OTDR di jalur utama -16.2 dBm.', NULL, NULL, '93000000-0000-4000-8000-000000000004', '2026-12-13T17:46:00+08:00');

INSERT INTO sesi_qr_tokens (id, session_id, token_unik, kode_cadangan, tipe_presensi, expires_at, created_by) VALUES
  ('94000000-0000-4000-8000-000000000001', '40000000-0000-4000-8000-000000000001', 'KOMBEL-QR-4001-842190', '842190', 'CHECK_IN', '2026-12-13T23:59:00+08:00', '20000000-0000-4000-8000-000000000002');

UPDATE kombel_presensi
SET metode_presensi = 'SCAN_QR_PESERTA',
    kode_token_terpakai = '842190',
    koordinat_gps = '-10.0752, 123.8675 (Civic Center Oelamasi)',
    perangkat_info = 'Web Browser • Desktop Chrome'
WHERE session_id = '40000000-0000-4000-8000-000000000001';

UPDATE kombel_presensi
SET metode_presensi = 'SCAN_BARCODE_PANITIA',
    kode_token_terpakai = 'KIOSK-BARCODE-NIP',
    perangkat_info = 'Scanner Panitia (Kiosk Mode)'
WHERE session_id = '40000000-0000-4000-8000-000000000006';
