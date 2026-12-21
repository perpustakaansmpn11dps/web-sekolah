-- ============================================================================
-- Migration 004: Custom Portal & External Links (Administrasi Guru, Guru Wali, dll.)
-- ============================================================================

ALTER TABLE public.school_settings
  ADD COLUMN IF NOT EXISTS portal_links jsonb NOT NULL DEFAULT '[
    {
      "id": "admin-guru",
      "label": "Administrasi Guru",
      "category": "Guru & Staf",
      "description": "Akses perangkat ajar, presensi, jurnal mengajar, dan administrasi pendidik.",
      "url": "https://guru.sekolahberprestasi.sch.id"
    },
    {
      "id": "guru-wali",
      "label": "Portal Guru Wali",
      "category": "Wali Kelas",
      "description": "Pemantauan perkembangan siswa, rekap kehadiran, dan komunikasi wali murid.",
      "url": "https://wali.sekolahberprestasi.sch.id"
    },
    {
      "id": "erapor",
      "label": "E-Rapor & Nilai",
      "category": "Akademik",
      "description": "Sistem pengisian nilai, deskripsi capaian kompetensi, dan cetak rapor.",
      "url": "https://erapor.sekolahberprestasi.sch.id"
    }
  ]'::jsonb;

NOTIFY pgrst, 'reload schema';
