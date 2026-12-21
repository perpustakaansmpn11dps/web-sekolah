-- ============================================================================
-- Migration 003: Custom PPDB Required Upload Documents Config
-- ============================================================================

ALTER TABLE public.school_settings
  ADD COLUMN IF NOT EXISTS ppdb_required_docs jsonb NOT NULL DEFAULT '[
    {"key":"kk","label":"Kartu Keluarga (KK)","required":true},
    {"key":"akta","label":"Akta Kelahiran","required":true},
    {"key":"rapor","label":"Rapor / SKL","required":true},
    {"key":"foto","label":"Pas Foto 3x4","required":true},
    {"key":"lainnya","label":"Sertifikat Prestasi / Lainnya","required":false}
  ]'::jsonb;

-- Izinkan doc_type dinamis sesuai konfigurasi admin (2 - 50 karakter)
ALTER TABLE public.ppdb_documents
  DROP CONSTRAINT IF EXISTS ppdb_documents_doc_type_check;

ALTER TABLE public.ppdb_documents
  ADD CONSTRAINT ppdb_documents_doc_type_check
  CHECK (char_length(trim(doc_type)) >= 2 AND char_length(doc_type) <= 50);

NOTIFY pgrst, 'reload schema';
