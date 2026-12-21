-- ============================================================================
-- Migration 006: PPDB Registration Toggle & Internal vs External Regional Mode
-- ============================================================================

ALTER TABLE public.school_settings
  ADD COLUMN IF NOT EXISTS ppdb_registration_open boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS ppdb_closed_message text NOT NULL DEFAULT 'Pendaftaran akun PPDB Online saat ini sedang ditutup karena di luar jadwal penerimaan. Silakan hubungi panitia sekolah untuk informasi gelombang berikutnya.',
  ADD COLUMN IF NOT EXISTS ppdb_mode text NOT NULL DEFAULT 'internal' CHECK (ppdb_mode IN ('internal', 'external')),
  ADD COLUMN IF NOT EXISTS ppdb_external_url text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS ppdb_external_label text NOT NULL DEFAULT 'Daftar via Portal PPDB Daerah';

-- Perkuat kebijakan INSERT ppdb_registrations agar mengikuti status aktif & mode internal
DROP POLICY IF EXISTS "ppdb_registrations_insert_own" ON public.ppdb_registrations;

CREATE POLICY "ppdb_registrations_insert_own"
  ON public.ppdb_registrations FOR INSERT
  TO authenticated
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND (
      private.is_admin()
      OR EXISTS (
        SELECT 1
        FROM public.school_settings s
        WHERE s.id = 1
          AND s.ppdb_registration_open = true
          AND s.ppdb_mode = 'internal'
      )
    )
  );

NOTIFY pgrst, 'reload schema';
