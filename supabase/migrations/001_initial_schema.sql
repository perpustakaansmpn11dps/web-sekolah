-- ============================================================================
-- Migration 001: Sekolah Berprestasi — Schema, Indexes, RLS Policies & Storage
-- Security Principles:
--   - RLS enabled on EVERY table in public schema
--   - Use TO anon / TO authenticated (never deprecated auth.role())
--   - Wrap (select auth.uid()) for single-initPlan evaluation per statement
--   - private.is_admin() kept out of exposed public schema
-- ============================================================================

CREATE SCHEMA IF NOT EXISTS private;

-- ----------------------------------------------------------------------------
-- 1. Profiles & Role Helper
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  phone text DEFAULT '',
  role text NOT NULL DEFAULT 'applicant' CHECK (role IN ('applicant', 'admin')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Private admin check helper (not exposed via PostgREST)
CREATE OR REPLACE FUNCTION private.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = (SELECT auth.uid())
      AND role = 'admin'
  );
$$;

REVOKE ALL ON FUNCTION private.is_admin() FROM PUBLIC;
GRANT USAGE ON SCHEMA private TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION private.is_admin() TO anon, authenticated, service_role;

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;

-- Auto-create profile when user signs up via Supabase Auth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, phone, role)
  VALUES (
    NEW.id,
    COALESCE(NULLIF(trim(NEW.raw_user_meta_data->>'full_name'), ''), split_part(COALESCE(NEW.email, 'Pengguna'), '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'phone', ''),
    'applicant'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Profiles RLS
CREATE POLICY "profiles_select_own_or_admin"
  ON public.profiles FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = id OR private.is_admin());

CREATE POLICY "profiles_update_own_safe"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = id OR private.is_admin())
  WITH CHECK (
    private.is_admin()
    OR (
      (SELECT auth.uid()) = id
      AND role = (SELECT p.role FROM public.profiles p WHERE p.id = (SELECT auth.uid()))
    )
  );

-- ----------------------------------------------------------------------------
-- 2. School Global Settings (Single-row config id = 1)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.school_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  school_name text NOT NULL DEFAULT 'Sekolah Berprestasi',
  school_level text NOT NULL DEFAULT 'SMA' CHECK (school_level IN ('SD', 'SMP', 'SMA', 'SMK')),
  tagline text NOT NULL DEFAULT 'Cerdas, Berkarakter, dan Berprestasi',
  accreditation text NOT NULL DEFAULT 'Terakreditasi A',
  academic_year text NOT NULL DEFAULT '2026/2027',
  logo_url text DEFAULT '',
  principal_name text NOT NULL DEFAULT 'Drs. H. Ahmad Wijaya, M.Pd.',
  principal_title text NOT NULL DEFAULT 'Kepala Sekolah',
  principal_photo_url text DEFAULT '/images/principal.jpg',
  principal_message text NOT NULL DEFAULT '',
  vision text NOT NULL DEFAULT '',
  mission text[] NOT NULL DEFAULT ARRAY[]::text[],
  curriculum_summary text NOT NULL DEFAULT '',
  address text NOT NULL DEFAULT '',
  maps_embed_url text DEFAULT '',
  maps_link_url text DEFAULT '',
  email text NOT NULL DEFAULT 'info@sekolahberprestasi.sch.id',
  phone text NOT NULL DEFAULT '(021) 1234 5678',
  whatsapp_number text NOT NULL DEFAULT '6281234567890',
  service_hours text NOT NULL DEFAULT 'Senin - Jumat: 07.00 - 15.00 WIB',
  instagram_url text DEFAULT '',
  youtube_url text DEFAULT '',
  facebook_url text DEFAULT '',
  tiktok_url text DEFAULT '',
  elearning_url text DEFAULT '',
  elearning_label text NOT NULL DEFAULT 'Portal E-Learning & LMS',
  ppdb_brochure_url text DEFAULT '',
  ppdb_requirements text[] NOT NULL DEFAULT ARRAY[]::text[],
  ppdb_flow text[] NOT NULL DEFAULT ARRAY[]::text[],
  stats jsonb NOT NULL DEFAULT '{"years_experience":"25+","active_students":"1500+","achievements_count":"200+","professional_teachers":"50+"}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.school_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "school_settings_public_read"
  ON public.school_settings FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "school_settings_admin_insert"
  ON public.school_settings FOR INSERT
  TO authenticated
  WITH CHECK (private.is_admin());

CREATE POLICY "school_settings_admin_update"
  ON public.school_settings FOR UPDATE
  TO authenticated
  USING (private.is_admin())
  WITH CHECK (private.is_admin());

-- ----------------------------------------------------------------------------
-- 3. Hero Slides
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.hero_slides (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  badge_text text NOT NULL DEFAULT 'TERAKREDITASI A',
  title text NOT NULL,
  highlight_text text NOT NULL DEFAULT '',
  subtitle text NOT NULL DEFAULT '',
  image_url text NOT NULL DEFAULT '/images/hero-students.jpg',
  cta_primary_label text NOT NULL DEFAULT 'Daftar PPDB',
  cta_primary_href text NOT NULL DEFAULT '/ppdb',
  cta_secondary_label text NOT NULL DEFAULT 'Jadwal Kunjungan',
  cta_secondary_href text NOT NULL DEFAULT '/ppdb#kunjungan',
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_hero_slides_active_order ON public.hero_slides(is_active, sort_order);

ALTER TABLE public.hero_slides ENABLE ROW LEVEL SECURITY;

CREATE POLICY "hero_slides_public_read"
  ON public.hero_slides FOR SELECT
  TO anon, authenticated
  USING (is_active = true OR private.is_admin());

CREATE POLICY "hero_slides_admin_insert"
  ON public.hero_slides FOR INSERT
  TO authenticated
  WITH CHECK (private.is_admin());

CREATE POLICY "hero_slides_admin_update"
  ON public.hero_slides FOR UPDATE
  TO authenticated
  USING (private.is_admin())
  WITH CHECK (private.is_admin());

CREATE POLICY "hero_slides_admin_delete"
  ON public.hero_slides FOR DELETE
  TO authenticated
  USING (private.is_admin());

-- ----------------------------------------------------------------------------
-- 4. Facilities (Sarana & Prasarana)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.facilities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text NOT NULL DEFAULT 'Akademik',
  description text NOT NULL DEFAULT '',
  icon_name text NOT NULL DEFAULT 'BookOpen',
  image_url text NOT NULL DEFAULT '/images/campus-banner.jpg',
  is_featured boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_facilities_active_order ON public.facilities(is_active, sort_order);

ALTER TABLE public.facilities ENABLE ROW LEVEL SECURITY;

CREATE POLICY "facilities_public_read"
  ON public.facilities FOR SELECT
  TO anon, authenticated
  USING (is_active = true OR private.is_admin());

CREATE POLICY "facilities_admin_insert"
  ON public.facilities FOR INSERT
  TO authenticated
  WITH CHECK (private.is_admin());

CREATE POLICY "facilities_admin_update"
  ON public.facilities FOR UPDATE
  TO authenticated
  USING (private.is_admin())
  WITH CHECK (private.is_admin());

CREATE POLICY "facilities_admin_delete"
  ON public.facilities FOR DELETE
  TO authenticated
  USING (private.is_admin());

-- ----------------------------------------------------------------------------
-- 5. Programs (Kurikulum, Program Unggulan & Ekstrakurikuler)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.programs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL DEFAULT 'unggulan' CHECK (type IN ('unggulan', 'ekstrakurikuler', 'kurikulum')),
  title text NOT NULL,
  summary text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  icon_name text NOT NULL DEFAULT 'GraduationCap',
  badge_color text NOT NULL DEFAULT 'blue' CHECK (badge_color IN ('blue', 'gold', 'green', 'purple')),
  image_url text DEFAULT '/images/facility-lab.jpg',
  schedule text DEFAULT '',
  coach_name text DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_programs_type_order ON public.programs(type, is_active, sort_order);

ALTER TABLE public.programs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "programs_public_read"
  ON public.programs FOR SELECT
  TO anon, authenticated
  USING (is_active = true OR private.is_admin());

CREATE POLICY "programs_admin_insert"
  ON public.programs FOR INSERT
  TO authenticated
  WITH CHECK (private.is_admin());

CREATE POLICY "programs_admin_update"
  ON public.programs FOR UPDATE
  TO authenticated
  USING (private.is_admin())
  WITH CHECK (private.is_admin());

CREATE POLICY "programs_admin_delete"
  ON public.programs FOR DELETE
  TO authenticated
  USING (private.is_admin());

-- ----------------------------------------------------------------------------
-- 6. News, Announcements, Achievements & Academic Agenda
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.news_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL DEFAULT 'berita' CHECK (type IN ('berita', 'pengumuman', 'prestasi', 'agenda')),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  excerpt text NOT NULL DEFAULT '',
  content text NOT NULL DEFAULT '',
  image_url text DEFAULT '/images/hero-students.jpg',
  event_date timestamptz NOT NULL DEFAULT now(),
  location text DEFAULT '',
  is_published boolean NOT NULL DEFAULT true,
  published_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_news_events_published ON public.news_events(is_published, type, published_at DESC);

ALTER TABLE public.news_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "news_events_public_read"
  ON public.news_events FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR private.is_admin());

CREATE POLICY "news_events_admin_insert"
  ON public.news_events FOR INSERT
  TO authenticated
  WITH CHECK (private.is_admin());

CREATE POLICY "news_events_admin_update"
  ON public.news_events FOR UPDATE
  TO authenticated
  USING (private.is_admin())
  WITH CHECK (private.is_admin());

CREATE POLICY "news_events_admin_delete"
  ON public.news_events FOR DELETE
  TO authenticated
  USING (private.is_admin());

-- ----------------------------------------------------------------------------
-- 7. Gallery (Foto & Video)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.gallery_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  media_type text NOT NULL DEFAULT 'foto' CHECK (media_type IN ('foto', 'video')),
  title text NOT NULL,
  category text NOT NULL DEFAULT 'Kegiatan Belajar',
  caption text DEFAULT '',
  media_url text NOT NULL,
  thumbnail_url text DEFAULT '',
  activity_date date NOT NULL DEFAULT CURRENT_DATE,
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_gallery_active_order ON public.gallery_items(is_active, sort_order, activity_date DESC);

ALTER TABLE public.gallery_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "gallery_public_read"
  ON public.gallery_items FOR SELECT
  TO anon, authenticated
  USING (is_active = true OR private.is_admin());

CREATE POLICY "gallery_admin_insert"
  ON public.gallery_items FOR INSERT
  TO authenticated
  WITH CHECK (private.is_admin());

CREATE POLICY "gallery_admin_update"
  ON public.gallery_items FOR UPDATE
  TO authenticated
  USING (private.is_admin())
  WITH CHECK (private.is_admin());

CREATE POLICY "gallery_admin_delete"
  ON public.gallery_items FOR DELETE
  TO authenticated
  USING (private.is_admin());

-- ----------------------------------------------------------------------------
-- 8. Testimonials
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.testimonials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  author_name text NOT NULL,
  author_role text NOT NULL DEFAULT 'Orang Tua Siswa',
  quote text NOT NULL,
  avatar_url text DEFAULT '',
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_testimonials_active_order ON public.testimonials(is_active, sort_order);

ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;

CREATE POLICY "testimonials_public_read"
  ON public.testimonials FOR SELECT
  TO anon, authenticated
  USING (is_active = true OR private.is_admin());

CREATE POLICY "testimonials_admin_insert"
  ON public.testimonials FOR INSERT
  TO authenticated
  WITH CHECK (private.is_admin());

CREATE POLICY "testimonials_admin_update"
  ON public.testimonials FOR UPDATE
  TO authenticated
  USING (private.is_admin())
  WITH CHECK (private.is_admin());

CREATE POLICY "testimonials_admin_delete"
  ON public.testimonials FOR DELETE
  TO authenticated
  USING (private.is_admin());

-- ----------------------------------------------------------------------------
-- 9. PPDB Registrations & Documents (Authenticated Applicant + Admin)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.ppdb_registrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  registration_code text NOT NULL UNIQUE,
  academic_year text NOT NULL DEFAULT '2026/2027',
  entry_track text NOT NULL DEFAULT 'Reguler' CHECK (entry_track IN ('Reguler', 'Prestasi', 'Afirmasi')),
  student_name text NOT NULL,
  nisn text NOT NULL DEFAULT '',
  birth_place text NOT NULL DEFAULT '',
  birth_date date,
  gender text NOT NULL DEFAULT 'L' CHECK (gender IN ('L', 'P')),
  previous_school text NOT NULL DEFAULT '',
  address text NOT NULL DEFAULT '',
  parent_name text NOT NULL DEFAULT '',
  parent_phone text NOT NULL DEFAULT '',
  parent_email text NOT NULL DEFAULT '',
  visit_schedule timestamptz,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'verifying', 'accepted', 'rejected')),
  admin_notes text DEFAULT '',
  submitted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ppdb_registrations_user_id ON public.ppdb_registrations(user_id);
CREATE INDEX IF NOT EXISTS idx_ppdb_registrations_status_created ON public.ppdb_registrations(status, created_at DESC);

ALTER TABLE public.ppdb_registrations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "ppdb_registrations_select_own_or_admin"
  ON public.ppdb_registrations FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id OR private.is_admin());

CREATE POLICY "ppdb_registrations_insert_own"
  ON public.ppdb_registrations FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "ppdb_registrations_update_own_or_admin"
  ON public.ppdb_registrations FOR UPDATE
  TO authenticated
  USING (
    private.is_admin()
    OR ((SELECT auth.uid()) = user_id AND status IN ('draft', 'submitted'))
  )
  WITH CHECK (
    private.is_admin()
    OR ((SELECT auth.uid()) = user_id AND status IN ('draft', 'submitted'))
  );

CREATE POLICY "ppdb_registrations_delete_admin_only"
  ON public.ppdb_registrations FOR DELETE
  TO authenticated
  USING (private.is_admin());

CREATE TABLE IF NOT EXISTS public.ppdb_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  registration_id uuid NOT NULL REFERENCES public.ppdb_registrations(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  doc_type text NOT NULL CHECK (char_length(trim(doc_type)) >= 2 AND char_length(doc_type) <= 50),
  file_name text NOT NULL,
  storage_path text NOT NULL,
  mime_type text NOT NULL,
  file_size integer NOT NULL CHECK (file_size > 0 AND file_size <= 5242880),
  verification_status text NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending', 'valid', 'invalid')),
  notes text DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ppdb_documents_reg ON public.ppdb_documents(registration_id);
CREATE INDEX IF NOT EXISTS idx_ppdb_documents_user ON public.ppdb_documents(user_id);

ALTER TABLE public.ppdb_documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "ppdb_documents_select_own_or_admin"
  ON public.ppdb_documents FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id OR private.is_admin());

CREATE POLICY "ppdb_documents_insert_own"
  ON public.ppdb_documents FOR INSERT
  TO authenticated
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND EXISTS (
      SELECT 1 FROM public.ppdb_registrations r
      WHERE r.id = registration_id AND r.user_id = (SELECT auth.uid())
    )
  );

CREATE POLICY "ppdb_documents_update_admin_only"
  ON public.ppdb_documents FOR UPDATE
  TO authenticated
  USING (private.is_admin())
  WITH CHECK (private.is_admin());

CREATE POLICY "ppdb_documents_delete_own_or_admin"
  ON public.ppdb_documents FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id OR private.is_admin());

-- ----------------------------------------------------------------------------
-- 10. School Visits (Jadwal Kunjungan Tamu / Orang Tua)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.school_visits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  visitor_name text NOT NULL,
  visitor_phone text NOT NULL,
  visitor_email text DEFAULT '',
  preferred_date date NOT NULL,
  preferred_time text NOT NULL DEFAULT '09:00 - 11:00 WIB',
  notes text DEFAULT '',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_school_visits_date ON public.school_visits(preferred_date DESC, status);

ALTER TABLE public.school_visits ENABLE ROW LEVEL SECURITY;

CREATE POLICY "school_visits_admin_select"
  ON public.school_visits FOR SELECT
  TO authenticated
  USING (private.is_admin());

CREATE POLICY "school_visits_public_insert"
  ON public.school_visits FOR INSERT
  TO anon, authenticated
  WITH CHECK (status = 'pending');

CREATE POLICY "school_visits_admin_update"
  ON public.school_visits FOR UPDATE
  TO authenticated
  USING (private.is_admin())
  WITH CHECK (private.is_admin());

CREATE POLICY "school_visits_admin_delete"
  ON public.school_visits FOR DELETE
  TO authenticated
  USING (private.is_admin());

-- ----------------------------------------------------------------------------
-- 11. Storage Buckets & Policies
-- ----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('public-media', 'public-media', true, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']),
  ('ppdb-documents', 'ppdb-documents', false, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
ON CONFLICT (id) DO NOTHING;

-- public-media policies (public read, admin write/upsert/delete)
CREATE POLICY "public_media_read"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'public-media');

CREATE POLICY "public_media_admin_insert"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'public-media' AND private.is_admin());

CREATE POLICY "public_media_admin_update"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'public-media' AND private.is_admin())
  WITH CHECK (bucket_id = 'public-media' AND private.is_admin());

CREATE POLICY "public_media_admin_delete"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'public-media' AND private.is_admin());

-- ppdb-documents policies (private per user_id folder + admin; includes SELECT+INSERT+UPDATE for upsert)
CREATE POLICY "ppdb_docs_storage_select"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'ppdb-documents'
    AND (
      (storage.foldername(name))[1] = (SELECT auth.uid())::text
      OR private.is_admin()
    )
  );

CREATE POLICY "ppdb_docs_storage_insert"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'ppdb-documents'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  );

CREATE POLICY "ppdb_docs_storage_update"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'ppdb-documents'
    AND (
      (storage.foldername(name))[1] = (SELECT auth.uid())::text
      OR private.is_admin()
    )
  )
  WITH CHECK (
    bucket_id = 'ppdb-documents'
    AND (
      (storage.foldername(name))[1] = (SELECT auth.uid())::text
      OR private.is_admin()
    )
  );

CREATE POLICY "ppdb_docs_storage_delete"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'ppdb-documents'
    AND (
      (storage.foldername(name))[1] = (SELECT auth.uid())::text
      OR private.is_admin()
    )
  );
