-- ============================================================================
-- Migration 005: Admin-Only Supabase Quota & Database Usage Telemetry RPC
-- Security:
--   - Checks private.is_admin() inside function body before reading system catalogs
--   - REVOKE ALL FROM PUBLIC; GRANT EXECUTE TO authenticated
-- ============================================================================

CREATE OR REPLACE FUNCTION public.get_supabase_usage_metrics()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_db_bytes bigint;
  v_public_bytes bigint;
  v_auth_users bigint;
  v_storage_public_bytes bigint;
  v_storage_public_files bigint;
  v_storage_ppdb_bytes bigint;
  v_storage_ppdb_files bigint;
  v_tables jsonb;
BEGIN
  IF NOT private.is_admin() THEN
    RAISE EXCEPTION 'Forbidden: admin access required';
  END IF;

  SELECT pg_database_size(current_database()) INTO v_db_bytes;

  SELECT COALESCE(SUM(pg_total_relation_size(c.oid)), 0)
  INTO v_public_bytes
  FROM pg_class c
  JOIN pg_namespace n ON n.oid = c.relnamespace
  WHERE n.nspname = 'public' AND c.relkind = 'r';

  SELECT COUNT(*) INTO v_auth_users FROM auth.users;

  SELECT
    COALESCE(SUM(COALESCE((metadata->>'size')::bigint, 0)), 0),
    COUNT(*)
  INTO v_storage_public_bytes, v_storage_public_files
  FROM storage.objects
  WHERE bucket_id = 'public-media';

  SELECT
    COALESCE(SUM(COALESCE((metadata->>'size')::bigint, 0)), 0),
    COUNT(*)
  INTO v_storage_ppdb_bytes, v_storage_ppdb_files
  FROM storage.objects
  WHERE bucket_id = 'ppdb-documents';

  SELECT COALESCE(
    jsonb_agg(
      jsonb_build_object(
        'table_name', t.table_name,
        'row_count', t.row_count,
        'total_bytes', t.total_bytes
      )
      ORDER BY t.total_bytes DESC, t.row_count DESC
    ),
    '[]'::jsonb
  )
  INTO v_tables
  FROM (
    SELECT
      c.relname AS table_name,
      GREATEST(COALESCE(s.n_live_tup, 0), 0)::bigint AS row_count,
      pg_total_relation_size(c.oid)::bigint AS total_bytes
    FROM pg_class c
    JOIN pg_namespace n ON n.oid = c.relnamespace
    LEFT JOIN pg_stat_user_tables s ON s.relid = c.oid
    WHERE n.nspname = 'public' AND c.relkind = 'r'
  ) t;

  RETURN jsonb_build_object(
    'db_size_bytes', v_db_bytes,
    'public_schema_bytes', v_public_bytes,
    'auth_users_count', v_auth_users,
    'storage_public_bytes', v_storage_public_bytes,
    'storage_public_files', v_storage_public_files,
    'storage_ppdb_bytes', v_storage_ppdb_bytes,
    'storage_ppdb_files', v_storage_ppdb_files,
    'tables', v_tables,
    'measured_at', now()
  );
END;
$$;

REVOKE ALL ON FUNCTION public.get_supabase_usage_metrics() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_supabase_usage_metrics() TO authenticated;

NOTIFY pgrst, 'reload schema';
