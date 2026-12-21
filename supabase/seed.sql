-- ============================================================================
-- Seed Data Awal: Sekolah Berprestasi (dapat diubah sepenuhnya melalui Admin)
-- ============================================================================

INSERT INTO public.school_settings (
  id, school_name, school_level, tagline, accreditation, academic_year,
  principal_name, principal_title, principal_photo_url, principal_message,
  vision, mission, curriculum_summary,
  address, maps_embed_url, maps_link_url, email, phone, whatsapp_number, service_hours,
  instagram_url, youtube_url, facebook_url, elearning_url, elearning_label,
  ppdb_requirements, ppdb_flow, stats
) VALUES (
  1,
  'SMA Nusantara Berprestasi',
  'SMA',
  'Cerdas, Berkarakter, dan Berprestasi',
  'Terakreditasi A (Unggul)',
  '2026/2027',
  'Drs. H. Ahmad Wijaya, M.Pd.',
  'Kepala Sekolah',
  '/images/principal.jpg',
  'Selamat datang di portal resmi sekolah kami. Kami berkomitmen menghadirkan ekosistem belajar yang aman, adaptif terhadap teknologi, serta menumbuhkan karakter luhur dan daya saing global bagi setiap peserta didik.',
  'Menjadi lembaga pendidikan unggulan yang mencetak generasi cerdas intelektual, tangguh berkarakter, peduli lingkungan, dan berdaya saing global pada tahun 2030.',
  ARRAY[
    'Menyelenggarakan pembelajaran berbasis Kurikulum Merdeka yang terintegrasi teknologi digital dan riset.',
    'Membentuk karakter peserta didik berlandaskan integritas, disiplin, empati, dan akhlak mulia.',
    'Mengembangkan potensi akademik, seni, olahraga, dan kepemimpinan melalui pembinaan terarah.',
    'Membangun kolaborasi aktif antara sekolah, orang tua, alumni, dan perguruan tinggi.'
  ],
  'Mengimplementasikan Kurikulum Merdeka dengan penguatan Literasi Digital, STEM (Science, Technology, Engineering, Math), Bahasa Asing, serta Proyek Penguatan Profil Pelajar Pancasila.',
  'Jl. Pendidikan No. 123, Kebayoran Baru, Jakarta Selatan 12345',
  'https://www.google.com/maps?q=Jakarta+Selatan&output=embed',
  'https://maps.google.com/?q=Jakarta+Selatan',
  'info@sekolahberprestasi.sch.id',
  '(021) 1234 5678',
  '6281234567890',
  'Senin - Jumat: 07.00 - 15.00 WIB | Sabtu: 08.00 - 12.00 WIB',
  'https://instagram.com',
  'https://youtube.com',
  'https://facebook.com',
  'https://elearning.sekolahberprestasi.sch.id',
  'Portal E-Learning & LMS Siswa',
  ARRAY[
    'Scan / Foto Kartu Keluarga (KK) asli format PDF/JPG maks. 5 MB',
    'Scan / Foto Akta Kelahiran calon peserta didik',
    'Scan Rapor semester terakhir atau Surat Keterangan Lulus (SKL)',
    'Pas Foto berwarna terbaru ukuran 3x4 latar belakang biru/merah',
    'Sertifikat prestasi akademik/non-akademik (khusus jalur Prestasi)'
  ],
  ARRAY[
    'Buat akun PPDB & verifikasi email calon siswa/orang tua',
    'Lengkapi formulir biodata & pilih jalur pendaftaran (Reguler/Prestasi/Afirmasi)',
    'Unggah berkas persyaratan digital & jadwalkan kunjungan sekolah bila diperlukan',
    'Verifikasi berkas oleh panitia PPDB dan pengumuman hasil seleksi di Portal PPDB'
  ],
  '{"years_experience":"25+","active_students":"1500+","achievements_count":"200+","professional_teachers":"50+"}'::jsonb
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.hero_slides (badge_text, title, highlight_text, subtitle, image_url, cta_primary_label, cta_primary_href, cta_secondary_label, cta_secondary_href, sort_order, is_active)
VALUES
  (
    'TERAKREDITASI A • PPDB 2026/2027 DIBUKA',
    'Membentuk Generasi Cerdas,',
    'Berkarakter, dan Berprestasi',
    'Kami berkomitmen memberikan pendidikan berkualitas yang memadukan ilmu pengetahuan, nilai-nilai karakter, dan teknologi untuk masa depan yang lebih baik.',
    '/images/hero-students.jpg',
    'Daftar PPDB Sekarang',
    '/ppdb',
    'Jadwal Kunjungan',
    '/ppdb#kunjungan',
    1,
    true
  ),
  (
    'SEKOLAH DIGITAL & RAMAH ANAK',
    'Belajar Modern dengan',
    'Fasilitas Berstandar Unggul',
    'Lingkungan belajar nyaman ber-AC, laboratorium komputer dan sains lengkap, serta pembinaan olimpiade dan bakat siswa bersama guru profesional.',
    '/images/campus-banner.jpg',
    'Jelajahi Fasilitas',
    '/#fasilitas',
    'Daftar PPDB',
    '/ppdb',
    2,
    true
  );

INSERT INTO public.facilities (name, category, description, icon_name, image_url, is_featured, sort_order)
VALUES
  ('Ruang Kelas Nyaman', 'Ruang Belajar', 'Kelas ber-AC dengan smartboard interaktif, pencahayaan alami, dan kapasitas ideal.', 'BookOpen', '/images/campus-banner.jpg', true, 1),
  ('Laboratorium Lengkap', 'Sains & IT', 'Lab IPA (Fisika, Kimia, Biologi), Lab Komputer fiber-optik, dan Lab Bahasa multimedia.', 'FlaskConical', '/images/facility-lab.jpg', true, 2),
  ('Sarana Olahraga', 'Olahraga', 'Lapangan basket, futsal, lintasan lari, dan aula olahraga untuk gaya hidup sehat.', 'Trophy', '/images/campus-banner.jpg', true, 3),
  ('Perpustakaan Modern', 'Literasi', 'Koleksi ribuan buku cetak, ruang baca nyaman, dan akses perpustakaan digital (e-library).', 'Library', '/images/facility-lab.jpg', true, 4);

INSERT INTO public.programs (type, title, summary, description, icon_name, badge_color, image_url, schedule, coach_name, sort_order)
VALUES
  ('unggulan', 'Akademik Unggul', 'Kurikulum nasional diperkaya pembelajaran berbasis riset, literasi kritis, dan pembinaan olimpiade.', 'Program pengayaan akademik terstruktur untuk mempersiapkan siswa menembus PTN unggulan dan kompetisi sains tingkat nasional.', 'GraduationCap', 'blue', '/images/facility-lab.jpg', 'Senin - Jumat', 'Tim Kurikulum', 1),
  ('unggulan', 'Digital & Teknologi', 'Mempersiapkan siswa menghadapi era AI & industri digital melalui coding, robotik, dan desain UI.', 'Siswa belajar pemrograman web, IoT dasar, analisis data, dan etika digital di laboratorium komputer modern.', 'Code2', 'gold', '/images/facility-lab.jpg', 'Selasa & Kamis', 'Tim IT & Robotik', 2),
  ('unggulan', 'Olahraga & Kesehatan', 'Pengembangan potensi atletik, sportivitas, serta pembiasaan pola hidup sehat dan disiplin.', 'Pembinaan rutin tim basket, futsal, bulu tangkis, dan atletik untuk kompetisi antar-pelajar.', 'Activity', 'green', '/images/campus-banner.jpg', 'Rabu & Sabtu', 'Pelatih Bersertifikat', 3),
  ('unggulan', 'Seni & Budaya', 'Menyalurkan bakat musik, tari tradisional, teater, dan desain kreatif agar siswa percaya diri.', 'Wadah ekspresi seni melalui orkestra sekolah, paduan suara, seni rupa, dan pentas seni tahunan.', 'Music', 'purple', '/images/hero-students.jpg', 'Jumat & Sabtu', 'Pembina Seni', 4),
  ('ekstrakurikuler', 'Pramuka & Kepemimpinan', 'Melatih kemandirian, kerja sama tim, survival alam, dan jiwa kepemimpinan siswa.', 'Kegiatan kepramukaan aktif dengan perkemahan bakti dan lomba tingkat daerah.', 'Compass', 'gold', '/images/campus-banner.jpg', 'Jumat, 15.00 - 17.00', 'Kak Pembina Pramuka', 5),
  ('ekstrakurikuler', 'Palang Merah Remaja (PMR)', 'Membentuk kepedulian sosial, keterampilan pertolongan pertama, dan kesiapsiagaan bencana.', 'Aktif dalam layanan UKS, donor darah sekolah, dan pelatihan tanggap darurat.', 'HeartPulse', 'green', '/images/hero-students.jpg', 'Rabu, 15.15 - 16.45', 'Pembina UKS & PMI', 6),
  ('ekstrakurikuler', 'Klub Sains & Karya Ilmiah', 'Riset terapan, eksperimen laboratorium, dan persiapan Olimpiade Sains Nasional (OSN).', 'Pendampingan intensif bidang Matematika, Fisika, Biologi, Kimia, dan Informatika.', 'Atom', 'blue', '/images/facility-lab.jpg', 'Selasa, 15.15 - 17.00', 'Tim Pembina OSN', 7),
  ('ekstrakurikuler', 'Ansambel Musik & Paduan Suara', 'Olahraga vokal, alat musik modern-tradisional, dan penampilan resmi acara sekolah.', 'Berlatih bersama untuk upacara sekolah, festival seni pelajar, dan konser tahunan.', 'Music2', 'purple', '/images/hero-students.jpg', 'Sabtu, 09.00 - 11.30', 'Pelatih Vokal & Musik', 8);

INSERT INTO public.news_events (type, slug, title, excerpt, content, image_url, event_date, location, is_published, published_at)
VALUES
  (
    'prestasi',
    'siswa-raih-juara-1-olimpiade-sains-nasional',
    'Tim Siswa Raih Juara 1 Olimpiade Sains Nasional 2026',
    'Selamat kepada tim olimpiade sekolah yang berhasil mengharumkan nama almamater di tingkat nasional.',
    'Tim Olimpiade Sains berhasil meraih medali emas pada ajang Olimpiade Sains Nasional bidang Fisika dan Informatika setelah melalui seleksi ketat tingkat kota dan provinsi.',
    '/images/hero-students.jpg',
    '2026-05-12T09:00:00+07:00',
    'Jakarta Convention Center',
    true,
    '2026-05-12T09:00:00+07:00'
  ),
  (
    'berita',
    'kegiatan-penanaman-pohon-sekolah-peduli-lingkungan',
    'Kegiatan Penanaman Pohon & Aksi Sekolah Adiwiyata',
    'Siswa bersama guru menanam 200 bibit pohon produktif sebagai wujud kepedulian terhadap lingkungan.',
    'Dalam rangka memperingati Hari Lingkungan Hidup, seluruh warga sekolah berpartisipasi dalam gerakan penghijauan dan pemilahan sampah terpadu di lingkungan sekolah.',
    '/images/campus-banner.jpg',
    '2026-05-05T08:00:00+07:00',
    'Taman Hijau Sekolah',
    true,
    '2026-05-05T08:00:00+07:00'
  ),
  (
    'pengumuman',
    'pendaftaran-ppdb-gelombang-1-resmi-dibuka',
    'Pengumuman Pembukaan PPDB Tahun Ajaran 2026/2027',
    'Pendaftaran peserta didik baru jalur Reguler, Prestasi, dan Afirmasi kini dapat diakses secara daring.',
    'Calon siswa dan orang tua dipersilakan membuat akun PPDB melalui portal online sekolah, melengkapi formulir, serta mengunggah berkas persyaratan sebelum batas waktu gelombang 1.',
    '/images/facility-lab.jpg',
    '2026-04-28T08:00:00+07:00',
    'Portal PPDB Online',
    true,
    '2026-04-28T08:00:00+07:00'
  ),
  (
    'agenda',
    'open-house-dan-tur-sekolah-calon-orang-tua',
    'Open House & Tur Fasilitas Sekolah untuk Orang Tua',
    'Kesempatan melihat langsung ruang kelas, laboratorium, serta konsultasi kurikulum bersama guru.',
    'Acara Open House terbuka bagi calon orang tua dan siswa yang ingin mengenal lebih dekat program pendidikan, fasilitas, dan mekanisme PPDB.',
    '/images/campus-banner.jpg',
    '2027-01-16T09:00:00+07:00',
    'Aula Utama Sekolah',
    true,
    '2026-12-10T09:00:00+07:00'
  );

INSERT INTO public.gallery_items (media_type, title, category, caption, media_url, thumbnail_url, activity_date, sort_order)
VALUES
  ('foto', 'Praktikum Sains Terpadu di Lab IPA', 'Kegiatan Belajar', 'Siswa melakukan eksperimen kimia dasar dengan pendampingan guru pembimbing.', '/images/facility-lab.jpg', '/images/facility-lab.jpg', '2026-11-18', 1),
  ('foto', 'Suasana Kampus & Upacara Bendera', 'Aktivitas Luar Kelas', 'Kedisiplinan pagi di lapangan utama yang asri dan tertib.', '/images/campus-banner.jpg', '/images/campus-banner.jpg', '2026-11-10', 2),
  ('foto', 'Semangat Kolaborasi Siswa Berprestasi', 'Prestasi & Karakter', 'Siswa berdiskusi kelompok mempersiapkan lomba karya ilmiah remaja.', '/images/hero-students.jpg', '/images/hero-students.jpg', '2026-10-25', 3),
  ('video', 'Profil Sekolah & Tur Virtual Sekolah', 'Pentas & Profil', 'Video pengenalan lingkungan sekolah, laboratorium, dan aktivitas siswa.', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', '/images/campus-banner.jpg', '2026-10-12', 4);

INSERT INTO public.testimonials (author_name, author_role, quote, is_active, sort_order)
VALUES
  ('Ibu Ratna Kusuma', 'Orang Tua Siswa Kelas XI', 'Sekolah ini membantu anak saya berkembang tidak hanya dalam akademik, tetapi juga karakter, kemandirian, dan kepercayaan dirinya.', true, 1),
  ('Bapak Hendra Pratama', 'Orang Tua Siswa Kelas X', 'Komunikasi wali kelas sangat responsif, fasilitas belajar modern, dan pendaftaran PPDB online-nya sangat praktis diakses dari HP.', true, 2);
