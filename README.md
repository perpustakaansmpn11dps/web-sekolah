# Web App Landing Page Sekolah & Admin Dashboard CMS

Aplikasi web sekolah modern (*mobile-first* untuk HP & *desktop-friendly* untuk laptop) dibangun dengan **Next.js App Router + TypeScript + Tailwind CSS** dan **Supabase** (Auth PKCE, PostgreSQL + RLS, Storage).

## Fitur Utama

1. **Halaman Depan (Landing Page)**:
   - Navbar responsif, **Pencarian Cepat** (`Ctrl+K`), pintasan E-Learning, serta bar aksi bawah khusus HP (Beranda, Cari, PPDB, WhatsApp).
   - **Hero Section Slider** dengan badge akreditasi, 4 pilar keunggulan, serta CTA **Daftar PPDB** & **Jadwal Kunjungan**.
   - **Sambutan Kepala Sekolah**, Visi & Misi.
   - **Sarana & Prasarana** interaktif dengan modal tur foto fasilitas.
   - **Profil Kurikulum, Program Unggulan & Ekstrakurikuler** (PMR, Pramuka, Olahraga, Seni).
   - **Berita, Pengumuman, Prestasi Siswa & Kalender Agenda Akademik** (`/berita`, `/berita/[slug]`).
   - **Galeri Foto & Video** dengan lightbox & YouTube embed (`/galeri`).
   - **Statistik Sekolah & Testimoni Orang Tua**.
   - **Kontak, Pin & Embed Google Maps, Jam Layanan, WhatsApp Admin, Media Sosial & E-Learning**.
2. **Modul PPDB Online Berbasis Akun (`/ppdb`, `/ppdb/portal`)**:
   - Registrasi & login calon siswa/orang tua (`/auth/register`, `/auth/login`).
   - Formulir biodata lengkap, jadwal kunjungan, nomor registrasi unik `PPDB-YYYY-XXXX`, dan unggah berkas persyaratan ke private bucket `ppdb-documents` (pratinjau via Signed URL 60 detik).
   - Form Jadwal Kunjungan Sekolah untuk tamu tanpa login (`/ppdb#kunjungan`).
3. **Admin Dashboard CMS (`/admin`)**:
   - Responsif untuk HP (tab cepat horizontal + drawer) maupun laptop (sidebar penuh).
   - Pengaturan Identitas Sekolah (nama, jenjang SD/SMP/SMA/SMK, sambutan kepsek, visi-misi, kontak, Maps, link E-Learning, brosur PPDB PDF).
   - Manajemen CRUD Hero Slides, Fasilitas, Program & Ekstrakurikuler, Berita & Agenda, serta Galeri Foto/Video.
   - Verifikasi pendaftar PPDB, tinjau berkas aman, ubah status seleksi, dan kelola jadwal kunjungan tamu.

## Setup Lokal & Supabase

1. Salin `.env.example` menjadi `.env.local` dan isi kredensial project Supabase Anda.
2. Jalankan SQL migrasi di Supabase SQL Editor secara berurutan:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/seed.sql`
3. Untuk menjadikan satu akun sebagai Admin Sekolah, jalankan di SQL Editor:
   ```sql
   UPDATE public.profiles SET role = 'admin' WHERE id = '<UUID_USER_ADMIN>';
   ```
4. Jalankan server pengembangan:
   ```bash
   npm install
   npm run dev
   ```
