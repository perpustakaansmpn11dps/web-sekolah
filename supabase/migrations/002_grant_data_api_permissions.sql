-- ============================================================================
-- Migration 002: Grant Data API & Schema Permissions + Backfill Admin Profile
-- Diperlukan jika proyek Supabase baru menonaktifkan auto-grant pada schema public
-- ============================================================================

-- 1. Pastikan role Supabase dapat mengakses schema public & private helper
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT USAGE ON SCHEMA private TO anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION private.is_admin() TO anon, authenticated, service_role;

-- 2. Hak akses penuh untuk service_role (server-side / admin SDK)
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;

-- 3. Hak akses tabel konten publik (RLS tetap membatasi INSERT/UPDATE/DELETE ke admin)
GRANT SELECT ON
  public.school_settings,
  public.hero_slides,
  public.facilities,
  public.programs,
  public.news_events,
  public.gallery_items,
  public.testimonials
TO anon, authenticated;

GRANT INSERT, UPDATE, DELETE ON
  public.school_settings,
  public.hero_slides,
  public.facilities,
  public.programs,
  public.news_events,
  public.gallery_items,
  public.testimonials
TO authenticated;

-- 4. Hak akses tabel user & PPDB (RLS membatasi ke pemilik data atau admin)
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ppdb_registrations, public.ppdb_documents TO authenticated;

-- 5. Hak akses tabel jadwal kunjungan tamu
GRANT INSERT ON public.school_visits TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.school_visits TO authenticated;

-- 6. Backfill profile untuk user yang sudah terlanjur terdaftar sebelum trigger aktif
INSERT INTO public.profiles (id, full_name, phone, role)
SELECT
  u.id,
  COALESCE(NULLIF(trim(u.raw_user_meta_data->>'full_name'), ''), split_part(COALESCE(u.email, 'Admin'), '@', 1)),
  COALESCE(u.raw_user_meta_data->>'phone', ''),
  'applicant'
FROM auth.users u
ON CONFLICT (id) DO NOTHING;

-- 7. Pastikan akun admin@sekolah.com berstatus admin
UPDATE public.profiles
SET role = 'admin'
WHERE id IN (
  SELECT id FROM auth.users WHERE email = 'admin@sekolah.com'
);

-- 8. Reload schema cache PostgREST
NOTIFY pgrst, 'reload schema';
