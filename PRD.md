# Product Requirements Document (PRD): Aplikasi Web Sekolah & Admin Dashboard CMS

## Metadata

| Field | Value |
| :--- | :--- |
| **Product Name** | `Sekolah Berprestasi — Web App Landing Page & Admin CMS` |
| **Version** | `v1.0` |
| **Status** | `Ready for Implementation` |
| **Target Stack** | `GitHub + Vercel (Next.js App Router + TypeScript + Tailwind CSS) + Supabase` |
| **Google Apps Script (GAS)** | `Omitted — Not Applicable (100% Vercel + Supabase)` |
| **Last Updated** | `2026-12-18` |

---

## 1. Executive Summary & Product Vision

- **Problem Statement**: Banyak sekolah di tingkat SD/SMP/SMA/SMK masih memiliki situs web statis yang sulit diperbarui oleh staf tata usaha, lambat saat diakses melalui ponsel orang tua, dan memproses Penerimaan Peserta Didik Baru (PPDB) secara manual melalui formulir terpisah yang rawan kehilangan berkas.
- **Solution Overview**: Aplikasi web sekolah terpadu (*hybrid public portal + authenticated CMS & PPDB portal*) berbasis **Next.js App Router + Tailwind CSS + Supabase** di atas **Vercel**. Halaman depan dirancang responsif (*mobile-first* untuk ponsel dan *desktop-friendly* untuk laptop) mengikuti tata letak modern bernuansa *Navy Blue & Warm Gold*, dilengkapi pencarian cepat, modul PPDB daring dengan autentikasi akun pendaftar, serta **Admin Dashboard CMS** untuk mengelola seluruh konten landing page, agenda, galeri, fasilitas, program, dan verifikasi pendaftar PPDB secara real-time.
- **Success Metrics (KPIs)**:
  - **Product KPIs**: Waktu pembaruan berita/pengumuman oleh admin `< 2 menit`; tingkat penyelesaian registrasi PPDB lengkap (biodata + unggah berkas) `>= 85%`; pencarian informasi sekolah dapat ditemukan dalam `< 3` klik.
  - **Engineering KPIs**: `LCP <= 2.5s` (target `<= 1.8s` di jaringan 4G), `INP <= 200ms`, `CLS <= 0.1`, zero critical security findings (RLS aktif pada semua tabel publik), dan ketersediaan `99.9%` di Vercel Edge Network.

---

## 2. Target Users, Roles & Key Flows

### 2.1 User Personas & Roles (RBAC)

| Role | Description | Auth Required? | Key Capabilities |
| :--- | :--- | :--- | :--- |
| `anon` (Pengunjung / Orang Tua) | Masyarakat umum, calon wali murid | Tidak | Membaca landing page, hero slider, sambutan kepsek, program & ekstrakurikuler, fasilitas, berita/agenda, galeri foto/video, unduh brosur PPDB, pencarian cepat, peta lokasi & WhatsApp admin. |
| `authenticated` (`applicant` / Calon Siswa & Wali) | Pendaftar PPDB yang memiliki akun | Ya (Supabase Auth PKCE) | Mengisi & mengubah formulir biodata PPDB, memilih jadwal kunjungan sekolah, mengunggah berkas persyaratan ke private bucket, memantau status seleksi secara real-time. |
| `admin` (Operator / Kepala Sekolah / Panitia PPDB) | Pengelola konten & panitia PPDB | Ya (Supabase Auth + `profiles.role = 'admin'`) | Mengelola seluruh konten Landing Page (identitas sekolah, hero slides, sambutan kepsek, fasilitas, program, ekstrakurikuler, berita/agenda, galeri, testimoni, tautan sosmed & e-learning), serta memverifikasi pendaftar & berkas PPDB. |

### 2.2 Critical User Journeys

1. **Pencarian Informasi & Konversi Pengunjung (`anon`)**:
   - Pengunjung membuka halaman utama (`/`) -> melihat Hero Slider dengan akreditasi, CTA **Daftar PPDB** & **Jadwal Kunjungan**, Sambutan Kepala Sekolah, Sarana & Prasarana, Program Pendidikan & Ekstrakurikuler, Berita & Agenda Akademik, Galeri Foto/Video, Statistik & Testimoni, serta Footer Kontak & Peta Lokasi.
   - Pengunjung mengetik kata kunci di **Pencarian Cepat** (navbar modal / search bar dengan debounce `250ms`) -> langsung melihat hasil terfilter (berita, program, fasilitas, pengumuman).
2. **Alur PPDB Online Berbasis Akun (`applicant`)**:
   - Calon siswa/orang tua klik **Daftar Sekarang / PPDB** -> diarahkan ke `/ppdb` (informasi syarat berkas, alur seleksi, dan unduh brosur PDF).
   - Klik **Masuk / Buat Akun PPDB** (`/auth/login` atau `/auth/register`) menggunakan Supabase Auth PKCE -> otomatis diarahkan ke portal pendaftar (`/ppdb/portal`).
   - Pendaftar melengkapi formulir biodata, menjadwalkan kunjungan (opsional), dan mengunggah berkas syarat (KK, Akta, Rapor/SKL, Pas Foto) ke Supabase Storage privat -> status berubah dari `draft` menjadi `submitted` dengan nomor registrasi unik `PPDB-YYYY-XXXX`.
3. **Alur Manajemen Konten & Verifikasi PPDB (`admin`)**:
   - Admin login via `/auth/login` -> diverifikasi server-side (`profiles.role = 'admin'`) -> masuk ke `/admin`.
   - Melalui navigasi responsif (sidebar di laptop, bottom/drawer navigation di HP), admin mengubah profil sekolah (nama, jenjang SD/SMP/SMA/SMK, visi-misi, sambutan kepsek, link e-learning & sosmed), menambah/mengedit fasilitas, program, berita, galeri, serta meninjau pendaftar PPDB, melihat berkas via Signed URL berbatas waktu, dan memperbarui status seleksi (`verifying`, `accepted`, `rejected`).

---

## 3. Scope Boundaries

### 3.1 In Scope (MVP / Phase 1)
- Landing Page sekolah lengkap sesuai tata letak referensi visual (Navy Blue `#133B6B`, Gold `#F5A623`, Soft Ice `#F4F7FC`), responsif untuk HP & Laptop:
  - Navbar dengan Quick Search & tombol CTA Daftar Sekarang.
  - Hero Section Slider + badge akreditasi + 4 pilar keunggulan + CTA Daftar PPDB & Jadwal Kunjungan.
  - Sambutan Kepala Sekolah + Visi & Misi.
  - Sarana & Prasarana (showcase ruang kelas, lab IPA/komputer, perpustakaan, sarana olahraga).
  - Profil Sekolah, Kurikulum, Program Pendidikan Unggulan & Daftar Ekstrakurikuler (PMR, Pramuka, Olahraga, Seni, dll.).
  - Berita, Pengumuman, Prestasi Siswa & Kalender/Agenda Akademik.
  - Galeri Foto & Video kegiatan sekolah.
  - Statistik & Testimoni Orang Tua/Siswa.
  - Kontak, Peta Lokasi (Google Maps embed), jam layanan, tombol WhatsApp Admin, tautan Media Sosial & E-Learning/LMS.
- Halaman khusus: `/ppdb` (info alur, syarat berkas, unduh brosur, jadwal kunjungan), `/ppdb/portal` (portal pendaftaran berautentikasi + upload berkas), `/berita` & `/berita/[slug]`, `/galeri`, `/cari`.
- Admin Dashboard CMS (`/admin`) untuk mengelola seluruh modul di atas dan manajemen data pendaftar PPDB.

### 3.2 Out of Scope (Explicitly Excluded)
- **Google Apps Script (GAS) / Google Workspace Integration**: Tidak diperlukan dalam versi ini; seluruh database, autentikasi, dan penyimpanan berkas berjalan 100% di Supabase.
- **Payment Gateway SPP / Uang Pangkal**: Pembayaran biaya pendidikan tidak diproses di dalam web app (hanya informasi biaya/brosur).
- **Full LMS / E-Learning Engine**: Web app hanya menyediakan tautan pintasan (*shortcut*) yang dapat dikonfigurasi menuju sistem LMS/Portal Siswa eksternal sekolah.

---

## 4. System Architecture & Tech Stack

### 4.1 Component Responsibilities
- **GitHub**: Source control, branch protection pada `main`, CI workflow (TypeScript `tsc --noEmit`, ESLint, build check, secret scanning).
- **Vercel (Frontend & BFF Route Handlers)**:
  - **Framework**: **Next.js (App Router) + TypeScript + Tailwind CSS** — dipilih karena Landing Page sekolah membutuhkan SEO optimal, Server-Side Rendering / ISR untuk kecepatan muat instan (`LCP`), sekaligus Route Handlers (`/api/*`) untuk operasi server yang aman (Signed URL, rate limiting, validasi Zod).
  - **Rendering Strategy**:
    - Landing Page (`/`), Berita (`/berita`), Galeri (`/galeri`), Info PPDB (`/ppdb`): Server Components dengan ISR (`revalidate = 60`) atau dynamic cache + on-demand `revalidatePath()` saat admin memperbarui konten.
    - Portal PPDB (`/ppdb/portal`) & Admin Dashboard (`/admin/**`): Dynamic SSR dengan proteksi session server-side dan `Suspense` streaming.
- **Supabase (Primary Backend & Data Layer)**:
  - **Supabase Auth**: Autentikasi PKCE (`flowType: 'pkce'`) untuk akun pendaftar PPDB dan Admin Sekolah via `@supabase/ssr`.
  - **PostgreSQL + Supavisor**: Penyimpanan relasional dengan **Row Level Security (RLS)** aktif di seluruh tabel publik.
  - **Supabase Storage**:
    - Bucket `public-media`: menyimpan gambar hero, fasilitas, berita, galeri, brosur PDF (akses baca publik, tulis hanya `admin`).
    - Bucket `ppdb-documents` (**private**): menyimpan berkas sensitif calon siswa (KK, Akta, Rapor, Foto), diakses hanya via Signed URL berdurasi singkat (`60 detik`) untuk pemilik akun dan `admin`.
- **Google Apps Script (Conditional Layer)**:
  - *Decision Gate Result*: **Omitted — Not Required**. Tidak ada fitur Google Workspace (Sheets/Drive/Docs/Gmail) yang dibutuhkan.

### 4.2 High-Level Data Flow

```text
Browser (HP / Laptop)
  ├── Static / ISR Pages (/, /berita, /galeri, /ppdb) ──► Vercel Edge CDN + Security Headers
  ├── Authenticated Session (PKCE Cookies) ─────────────► Next.js Middleware & Server Components ──► Supabase Auth + Postgres (RLS)
  ├── Public Search & Visit Booking ────────────────────► Next.js Route Handler (/api/search, /api/visits) [Zod + Rate Limit] ──► Supabase
  └── Private PPDB File Upload & Admin Verification ────► Next.js Route Handler (/api/ppdb/signed-url) ──► Supabase Storage (Private)
```

---

## 5. Functional Requirements

| ID | Priority | Feature / User Story | Acceptance Criteria (Testable) |
| :--- | :--- | :--- | :--- |
| `FR-01` | `P0` | Sebagai pengunjung, saya dapat melihat Hero Slider, akreditasi, keunggulan sekolah, serta CTA **Daftar PPDB** dan **Jadwal Kunjungan** dengan tata letak rapi di HP dan laptop. | - Given halaman `/` diakses pada viewport `375px` (HP) dan `1440px` (laptop), when halaman selesai dimuat, then tidak ada *horizontal overflow*, CTA utama terlihat di atas *fold*, dan slider dapat digeser/navigasi tanpa layout shift (`CLS <= 0.1`). |
| `FR-02` | `P0` | Sebagai pengunjung, saya dapat membaca Sambutan Kepala Sekolah, Visi-Misi, Profil Kurikulum, Program Unggulan, dan daftar Ekstrakurikuler (PMR, Pramuka, Olahraga, Seni). | - Given data tersimpan di tabel `school_settings` dan `programs`, when pengguna membuka `/` atau filter ekstrakurikuler, then seluruh item aktif tampil dengan gambar/ikon dan badge kategori yang sesuai. |
| `FR-03` | `P0` | Sebagai pengunjung, saya dapat melihat showcase Sarana & Prasarana, Berita & Prestasi, Kalender Agenda Akademik, serta Galeri Foto & Video. | - Given item berstatus `published`, when pengunjung membuka bagian Fasilitas, Berita, atau Galeri, then konten termuat dengan *aspect-ratio* terkunci; video YouTube/embed atau foto terbuka dalam lightbox/modal yang nyaman di HP. |
| `FR-04` | `P0` | Sebagai pengunjung, saya dapat menggunakan kotak **Pencarian Cepat** untuk menemukan berita, pengumuman, program, atau fasilitas. | - Given pengguna mengetik minimal 2 karakter pada search bar/modal, when jeda ketik `250ms` tercapai, then aplikasi memanggil endpoint/query pencarian dengan `AbortController` dan menampilkan hasil relevan dalam `< 300ms`. |
| `FR-05` | `P0` | Sebagai pengunjung, saya dapat melihat Kontak lengkap, Peta Lokasi Google Maps, jam layanan, tombol WhatsApp Admin, serta tautan Media Sosial & E-Learning/LMS. | - Given `school_settings` terisi, when pengguna klik tombol WhatsApp Admin atau ikon E-Learning/Sosmed, then tautan mengarah ke URL `wa.me` / LMS / sosmed yang dikonfigurasi admin dengan `rel="noopener noreferrer"`. |
| `FR-06` | `P0` | Sebagai calon siswa/orang tua, saya dapat mendaftar akun, login, mengisi formulir PPDB online, mengunggah berkas syarat, menjadwalkan kunjungan, dan memantau status seleksi. | - Given user login sebagai `applicant`, when mengisi formulir Zod-validated dan mengunggah file PDF/JPG (`<= 5 MB`) ke bucket privat `ppdb-documents`, then data tersimpan di `ppdb_registrations`, nomor registrasi `PPDB-YYYY-XXXX` dibuat, dan user lain tidak dapat mengakses data/berkas tersebut. |
| `FR-07` | `P0` | Sebagai Admin Sekolah, saya dapat mengelola profil sekolah (nama, jenjang SD/SMP/SMA/SMK, sambutan kepsek, kontak, link e-learning & brosur), konten landing page (hero, fasilitas, program, berita, galeri, testimoni), serta memverifikasi pendaftar PPDB. | - Given user login dengan `role = 'admin'`, when mengubah konten atau memperbarui status PPDB di `/admin`, then perubahan tersimpan di Supabase, memicu revalidasi halaman publik, dan perubahan langsung terlihat di landing page. |
| `FR-08` | `P1` | Sebagai pengunjung tanpa login, saya tetap dapat mengajukan permintaan **Jadwal Kunjungan Sekolah** atau mengunduh brosur PPDB PDF. | - Given form Jadwal Kunjungan diisi di `/ppdb#kunjungan`, when disubmit, then divalidasi dengan Zod + rate-limit dan masuk ke daftar kunjungan di Admin Dashboard. |

---

## 6. Data Model & Supabase Security (RLS)

### 6.1 Database Tables & Indexes

Semua tabel berada di schema `public`, menggunakan UUID primary key, serta index B-tree pada foreign key, kolom filter RLS (`user_id`, `role`), dan kolom pengurutan (`sort_order`, `published_at`, `created_at`).

1. **`profiles`**
   - `id` (`uuid`, PK, FK -> `auth.users(id) ON DELETE CASCADE`)
   - `full_name` (`text`, NOT NULL)
   - `phone` (`text`)
   - `role` (`text`, NOT NULL, default `'applicant'`, CHECK IN `('applicant', 'admin')`)
   - `created_at` (`timestamptz`, default `now()`)
   - Index: `idx_profiles_role` (`role`)
2. **`school_settings`** (single-row config table, `id = 1` atau UUID tetap)
   - `id` (`int`, PK, default `1`, CHECK `id = 1`)
   - `school_name`, `school_level` (`'SD' | 'SMP' | 'SMA' | 'SMK'`), `tagline`, `accreditation`, `logo_url`, `academic_year`
   - `principal_name`, `principal_title`, `principal_photo_url`, `principal_message`, `vision`, `mission` (`text[]`)
   - `address`, `maps_embed_url`, `maps_link_url`, `email`, `phone`, `whatsapp_number`, `service_hours`
   - `instagram_url`, `youtube_url`, `facebook_url`, `tiktok_url`, `elearning_url`, `elearning_label`, `ppdb_brochure_url`
   - `stats` (`jsonb`: `years_experience`, `active_students`, `achievements_count`, `professional_teachers`)
   - `updated_at` (`timestamptz`, default `now()`)
3. **`hero_slides`**
   - `id` (`uuid` PK), `badge_text`, `title`, `highlight_text`, `subtitle`, `image_url`, `cta_primary_label`, `cta_primary_href`, `cta_secondary_label`, `cta_secondary_href`, `sort_order` (`int`), `is_active` (`boolean`), `created_at`
   - Index: `idx_hero_slides_active_order` (`is_active`, `sort_order`)
4. **`facilities`**
   - `id` (`uuid` PK), `name`, `category`, `description`, `icon_name`, `image_url`, `is_featured` (`boolean`), `sort_order` (`int`), `is_active` (`boolean`), `created_at`
   - Index: `idx_facilities_active_order` (`is_active`, `sort_order`)
5. **`programs`** (Profil Kurikulum, Program Unggulan & Ekstrakurikuler)
   - `id` (`uuid` PK), `type` (`'unggulan' | 'ekstrakurikuler' | 'kurikulum'`), `title`, `summary`, `description`, `icon_name`, `badge_color`, `image_url`, `schedule`, `coach_name`, `sort_order` (`int`), `is_active` (`boolean`), `created_at`
   - Index: `idx_programs_type_order` (`type`, `is_active`, `sort_order`)
6. **`news_events`** (Berita, Pengumuman, Prestasi & Kalender Agenda Akademik)
   - `id` (`uuid` PK), `type` (`'berita' | 'pengumuman' | 'prestasi' | 'agenda'`), `slug` (`text` UNIQUE), `title`, `excerpt`, `content`, `image_url`, `event_date` (`timestamptz`), `location`, `is_published` (`boolean`), `published_at` (`timestamptz`), `created_at`
   - Index: `idx_news_published` (`is_published`, `type`, `published_at DESC`), `GIN` atau `tsvector` index untuk pencarian cepat.
7. **`gallery_items`**
   - `id` (`uuid` PK), `media_type` (`'foto' | 'video'`), `title`, `category`, `caption`, `media_url`, `thumbnail_url`, `activity_date` (`date`), `is_active` (`boolean`), `sort_order` (`int`), `created_at`
   - Index: `idx_gallery_active_order` (`is_active`, `sort_order`)
8. **`testimonials`**
   - `id` (`uuid` PK), `author_name`, `author_role`, `quote`, `avatar_url`, `is_active` (`boolean`), `sort_order` (`int`), `created_at`
9. **`ppdb_registrations`**
   - `id` (`uuid` PK), `user_id` (`uuid`, FK -> `auth.users(id) ON DELETE CASCADE`, NOT NULL, default `auth.uid()`)
   - `registration_code` (`text` UNIQUE, NOT NULL), `academic_year` (`text`), `entry_track` (`'Reguler' | 'Prestasi' | 'Afirmasi'`)
   - `student_name`, `nisn`, `birth_place`, `birth_date`, `gender`, `previous_school`, `address`
   - `parent_name`, `parent_phone`, `parent_email`, `visit_schedule` (`timestamptz` nullable)
   - `status` (`text`, default `'draft'`, CHECK IN `('draft', 'submitted', 'verifying', 'accepted', 'rejected')`)
   - `admin_notes` (`text`), `submitted_at` (`timestamptz`), `created_at`, `updated_at`
   - Index: `idx_ppdb_user_id` (`user_id`), `idx_ppdb_status_created` (`status`, `created_at DESC`)
10. **`ppdb_documents`**
    - `id` (`uuid` PK), `registration_id` (`uuid`, FK -> `ppdb_registrations(id) ON DELETE CASCADE`), `user_id` (`uuid`, FK -> `auth.users(id) ON DELETE CASCADE`, default `auth.uid()`)
    - `doc_type` (`'kk' | 'akta' | 'rapor' | 'foto' | 'lainnya'`), `file_name`, `storage_path`, `mime_type`, `file_size` (`int`)
    - `verification_status` (`'pending' | 'valid' | 'invalid'`), `notes`, `created_at`
    - Index: `idx_ppdb_docs_reg` (`registration_id`), `idx_ppdb_docs_user` (`user_id`)
11. **`school_visits`** (Permintaan jadwal kunjungan tamu/orang tua non-PPDB)
    - `id` (`uuid` PK), `visitor_name`, `visitor_phone`, `visitor_email`, `preferred_date` (`date`), `preferred_time` (`text`), `notes`, `status` (`'pending' | 'confirmed' | 'completed' | 'cancelled'`), `created_at`

### 6.2 Row Level Security (RLS) Policy Matrix

> **Mandatory Rule**: `ALTER TABLE ... ENABLE ROW LEVEL SECURITY;` wajib aktif di **setiap** tabel. Gunakan helper function `public.is_admin()` (`SECURITY DEFINER`, membaca `profiles.role = 'admin'` untuk `(select auth.uid())`) agar evaluasi RLS cepat dan bebas rekursi.

| Table | `SELECT` | `INSERT` | `UPDATE` | `DELETE` |
| :--- | :--- | :--- | :--- | :--- |
| `profiles` | `(select auth.uid()) = id` OR `is_admin()` | Trigger `on_auth_user_created` / self | `(select auth.uid()) = id` (tanpa ubah `role`) OR `is_admin()` | `is_admin()` |
| `school_settings`, `hero_slides`, `facilities`, `programs`, `news_events`, `gallery_items`, `testimonials` | Publik (`is_active`/`is_published = true`) OR `is_admin()` | `is_admin()` | `is_admin()` | `is_admin()` |
| `ppdb_registrations` | `(select auth.uid()) = user_id` OR `is_admin()` | `(select auth.uid()) = user_id` | `(select auth.uid()) = user_id AND status IN ('draft','submitted')` OR `is_admin()` | `is_admin()` |
| `ppdb_documents` | `(select auth.uid()) = user_id` OR `is_admin()` | `(select auth.uid()) = user_id` | `is_admin()` (verifikasi) / owner saat draft | `(select auth.uid()) = user_id` (saat draft) OR `is_admin()` |
| `school_visits` | `is_admin()` | Via server Route Handler (Zod + rate limit) atau `anon` insert policy terbatas | `is_admin()` | `is_admin()` |

### 6.3 Supabase Storage Policies
- **`public-media` (Public Read)**:
  - MIME diizinkan: `image/jpeg`, `image/png`, `image/webp`, `application/pdf` (brosur).
  - Maksimal ukuran: `5 MB` (gambar), `10 MB` (brosur PDF).
  - Write (`INSERT`, `UPDATE`, `DELETE`): hanya `is_admin()`.
- **`ppdb-documents` (Private Bucket)**:
  - MIME diizinkan: `image/jpeg`, `image/png`, `image/webp`, `application/pdf`.
  - Maksimal ukuran: `5 MB` per berkas.
  - Path convention: `{user_id}/{registration_id}/{doc_type}-{uuid}.{ext}`.
  - RLS `storage.objects`: hanya pemilik `(storage.foldername(name))[1] = (select auth.uid())::text` atau `is_admin()` yang dapat membaca/mengunggah/menghapus; pratinjau di UI wajib menggunakan Signed URL berdurasi `60s`.

---

## 7. Conditional Google Apps Script (GAS) Integration

`Not Applicable — Omitted. Proyek ini tidak memerlukan fitur Google Workspace/ecosystem; seluruh alur data, autentikasi, dan penyimpanan berkas berjalan sepenuhnya di Vercel + Supabase.`

---

## 8. Performance & "Super Smooth" UX Engineering

### 8.1 Performance Budgets
- **LCP (Largest Contentful Paint)**: `<= 2.5s` (target `<= 1.8s` di perangkat seluler 4G).
- **INP (Interaction to Next Paint)**: `<= 200ms` (target `<= 100ms`).
- **CLS (Cumulative Layout Shift)**: `<= 0.1` (target `<= 0.05` dengan `aspect-ratio` terkunci pada kartu berita, galeri, dan hero).
- **Initial JS Bundle**: `< 150 KB` gzipped untuk rute `/` (komponen modal galeri, rich editor admin, dan formulir kompleks di-split via dynamic `import()`).
- **API / DB P95 Latency**: `< 150ms` untuk query publik & pencarian terindeks via Supavisor pooling.

### 8.2 Frontend Smoothness Tactics
- **Rendering & Caching**: Landing page & sub-halaman publik memakai Server Components + ISR (`revalidate = 60`) serta on-demand revalidation saat admin melakukan penyimpanan.
- **Perceived Performance**: Skeleton loading sesuai dimensi akhir komponen, optimistic feedback pada aksi admin (toggle aktif/arsip, ubah status PPDB), debounced quick search (`250ms`) dengan `AbortController`.
- **Responsive Mobile & Laptop Ergonomics**:
  - **Mobile (`< 768px`)**: Target sentuh tombol minimal `44x44px`, bottom drawer/sheet menu & quick-action bar untuk akses Daftar PPDB / WhatsApp Admin / Pencarian cepat, layout tabel Admin berubah menjadi *card list* agar mudah dikelola dari HP.
  - **Laptop/Desktop (`>= 1024px`)**: Sticky top navigation elegan, grid multi-kolom (2/3/4 kolom sesuai desain referensi), Admin Dashboard dengan sidebar persisten & split-pane preview.
- **Assets & Database Efficiency**: `next/image` dengan ukuran responsif, font Google `Plus Jakarta Sans` via `next/font/google` (`display: swap`), selalu proyeksi kolom eksplisit (tidak menggunakan `select('*')` di query produksi) dan paginasi `limit <= 24`.

---

## 9. Security & Hardening Specifications

### 9.1 Authentication, Session & Access Control
- Supabase Auth **PKCE** (`@supabase/ssr`) dengan cookie `httpOnly`, `Secure`, `SameSite=Lax`.
- Semua route `/admin/**` dan API route mutasi memverifikasi identitas melalui `supabase.auth.getUser()` (bukan `getSession()`) dan memeriksa `profiles.role === 'admin'` di sisi server.

### 9.2 HTTP Security Headers & CSP (`next.config.ts`)
- `Content-Security-Policy`: `default-src 'self'`, `script-src 'self' 'unsafe-inline'` (atau nonce), `style-src 'self' 'unsafe-inline'`, `img-src 'self' data: blob: https://*.supabase.co https://images.unsplash.com`, `frame-src 'self' https://www.google.com https://maps.google.com https://www.youtube.com https://www.youtube-nocookie.com`, `connect-src 'self' https://*.supabase.co wss://*.supabase.co`, `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'`.
- `Strict-Transport-Security`: `max-age=63072000; includeSubDomains; preload`
- `X-Content-Type-Options`: `nosniff`
- `Referrer-Policy`: `strict-origin-when-cross-origin`
- `Permissions-Policy`: `camera=(), microphone=(), geolocation=()`

### 9.3 Input Validation, Rate Limiting & Secrets
- **Schema Validation**: Validasi ketat menggunakan **Zod** pada form klien sekaligus API Route Handler / Server Actions; tolak field tak dikenal.
- **XSS Prevention**: Sanitasi input teks; hindari `dangerouslySetInnerHTML` untuk input bebas; URL video/peta divalidasi hanya menerima domain aman (`https://`).
- **Rate Limiting**: Pembatasan request per IP pada endpoint publik `/api/visits` dan `/api/search`.
- **Secrets Hygiene**:
  - Client-safe (`NEXT_PUBLIC_*`): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` saja.
  - Server-only (Vercel Encrypted Env Vars): `SUPABASE_SERVICE_ROLE_KEY` (tidak pernah diimpor di komponen klien).

---

## 10. CI/CD, Environments & Operations

- **Environments**: `Local` (`.env.local` gitignored) -> `Preview` (Vercel Preview + Supabase staging) -> `Production` (`main` branch protected -> Vercel Production).
- **GitHub PR Gates**: `tsc --noEmit`, `eslint`, `next build`, audit dependensi, serta GitHub Secret Scanning aktif.
- **Supabase Operations**: Skema database & kebijakan RLS tersimpan terstruktur di `supabase/migrations/*.sql` yang version-controlled.

---

## 11. Failure Modes, Observability & Fallbacks

| Failure Scenario | Expected System Behavior | User Experience |
| :--- | :--- | :--- |
| Env Supabase belum dikonfigurasi saat preview lokal | Fallback aman ke data contoh/demo terstruktur untuk halaman publik (read-only) & tampilkan banner instruksi setup Supabase di Admin | Pengunjung tetap dapat melihat preview landing page utuh; admin mendapat panduan koneksi jelas. |
| Kegagalan unggah berkas PPDB / koneksi lambat | Validasi ukuran & MIME sebelum upload; batalkan record orphan jika upload gagal | Pesan error spesifik per berkas + tombol coba lagi tanpa menghapus isian form biodata. |
| Percobaan akses `/admin` oleh user `applicant` atau `anon` | Middleware + Server Component memblokir akses (`403` / redirect ke `/auth/login` atau `/ppdb/portal`) | Redirect bersih tanpa membocorkan struktur dashboard admin. |

---

## 12. Milestones & Verification Plan

- **Milestone 1 — Foundation, Design System & Supabase Schema**: Proyek Next.js + Tailwind CSS dengan palet Navy/Gold sesuai gambar referensi, migrasi SQL Supabase + RLS policies + `next.config.ts` security headers.
- **Milestone 2 — Public Landing Page, Pencarian & Sub-halaman**: Hero slider, sambutan kepsek, fasilitas, program & ekstrakurikuler, berita & agenda, galeri foto/video, statistik & testimoni, kontak & Google Maps, pencarian cepat.
- **Milestone 3 — PPDB Portal Berautentikasi & Admin Dashboard CMS**: Auth PKCE, form PPDB + upload berkas privat, form jadwal kunjungan, dan Admin Dashboard CMS lengkap (mobile & desktop friendly).
- **Verification Checklist**:
  - [ ] TypeScript (`npx tsc --noEmit`) & production build (`npm run build`) lolos tanpa error.
  - [ ] Tidak ada secret server-side di bundle klien (`NEXT_PUBLIC_` hanya URL & Anon Key).
  - [ ] Semua tabel SQL memiliki `ENABLE ROW LEVEL SECURITY` dan policy terindeks.
  - [ ] Tata letak responsif teruji pada viewport HP (`375px`) dan Laptop (`1280px+`) menyerupai desain referensi.
