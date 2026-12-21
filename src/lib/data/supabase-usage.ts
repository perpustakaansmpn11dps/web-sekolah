import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createServiceSupabaseClient } from "@/lib/supabase/service";

export interface TableUsageMetric {
  table_name: string;
  row_count: number;
  total_bytes: number | null;
}

export interface SupabaseQuotaMetrics {
  configured: boolean;
  exactDbSizeAvailable: boolean;
  dbSizeBytes: number | null;
  publicSchemaBytes: number | null;
  dbQuotaBytes: number; // Free plan: 500 MB
  storagePublicBytes: number;
  storagePublicFiles: number;
  storagePpdbBytes: number;
  storagePpdbFiles: number;
  storageQuotaBytes: number; // Free plan: 1 GB
  authUsersCount: number;
  authQuotaUsers: number; // Free plan: 50,000 MAU
  tables: TableUsageMetric[];
  measuredAt: string;
}

const FREE_DB_QUOTA = 500 * 1024 * 1024; // 500 MB
const FREE_STORAGE_QUOTA = 1024 * 1024 * 1024; // 1 GB
const FREE_AUTH_QUOTA = 50_000;

const PUBLIC_TABLES = [
  "ppdb_registrations",
  "ppdb_documents",
  "school_visits",
  "news_events",
  "programs",
  "facilities",
  "gallery_items",
  "hero_slides",
  "testimonials",
  "profiles",
  "school_settings",
];

async function sumBucketRecursive(
  bucket: string,
  prefix = "",
  depth = 0
): Promise<{ bytes: number; files: number }> {
  const service = createServiceSupabaseClient();
  if (!service || depth > 4) return { bytes: 0, files: 0 };

  const { data, error } = await service.storage
    .from(bucket)
    .list(prefix, { limit: 100 });

  if (error || !data) return { bytes: 0, files: 0 };

  let totalBytes = 0;
  let totalFiles = 0;

  for (const entry of data) {
    if (entry.id === null) {
      const subPath = prefix ? `${prefix}/${entry.name}` : entry.name;
      const sub = await sumBucketRecursive(bucket, subPath, depth + 1);
      totalBytes += sub.bytes;
      totalFiles += sub.files;
    } else {
      const size = Number(
        (entry.metadata as { size?: number } | null)?.size ?? 0
      );
      totalBytes += Number.isFinite(size) ? size : 0;
      totalFiles += 1;
    }
  }

  return { bytes: totalBytes, files: totalFiles };
}

export async function getSupabaseQuotaMetrics(): Promise<SupabaseQuotaMetrics> {
  const supabase = await createServerSupabaseClient();

  if (!supabase) {
    return {
      configured: false,
      exactDbSizeAvailable: false,
      dbSizeBytes: null,
      publicSchemaBytes: null,
      dbQuotaBytes: FREE_DB_QUOTA,
      storagePublicBytes: 0,
      storagePublicFiles: 0,
      storagePpdbBytes: 0,
      storagePpdbFiles: 0,
      storageQuotaBytes: FREE_STORAGE_QUOTA,
      authUsersCount: 0,
      authQuotaUsers: FREE_AUTH_QUOTA,
      tables: [],
      measuredAt: new Date().toISOString(),
    };
  }

  // 1. Prefer exact Postgres catalog RPC from migration 005
  try {
    const { data, error } = await supabase.rpc("get_supabase_usage_metrics");
    if (!error && data && typeof data === "object") {
      const payload = data as {
        db_size_bytes: number;
        public_schema_bytes: number;
        auth_users_count: number;
        storage_public_bytes: number;
        storage_public_files: number;
        storage_ppdb_bytes: number;
        storage_ppdb_files: number;
        tables: TableUsageMetric[];
        measured_at: string;
      };

      return {
        configured: true,
        exactDbSizeAvailable: true,
        dbSizeBytes: Number(payload.db_size_bytes ?? 0),
        publicSchemaBytes: Number(payload.public_schema_bytes ?? 0),
        dbQuotaBytes: FREE_DB_QUOTA,
        storagePublicBytes: Number(payload.storage_public_bytes ?? 0),
        storagePublicFiles: Number(payload.storage_public_files ?? 0),
        storagePpdbBytes: Number(payload.storage_ppdb_bytes ?? 0),
        storagePpdbFiles: Number(payload.storage_ppdb_files ?? 0),
        storageQuotaBytes: FREE_STORAGE_QUOTA,
        authUsersCount: Number(payload.auth_users_count ?? 0),
        authQuotaUsers: FREE_AUTH_QUOTA,
        tables: Array.isArray(payload.tables) ? payload.tables : [],
        measuredAt: payload.measured_at ?? new Date().toISOString(),
      };
    }
  } catch {
    // Fall through to service/authenticated fallback
  }

  // 2. Graceful fallback using count queries + storage API before migration 005 is run
  const service = createServiceSupabaseClient();
  const queryClient = service ?? supabase;

  const [tableCounts, publicStorage, ppdbStorage, usersCount] =
    await Promise.all([
      Promise.all(
        PUBLIC_TABLES.map(async (tableName) => {
          const { count } = await queryClient
            .from(tableName)
            .select("*", { count: "exact", head: true });
          return {
            table_name: tableName,
            row_count: count ?? 0,
            total_bytes: null,
          };
        })
      ),
      sumBucketRecursive("public-media"),
      sumBucketRecursive("ppdb-documents"),
      service
        ? service.auth.admin
            .listUsers({ page: 1, perPage: 1 })
            .then((r) => (r.data as { total?: number } | null)?.total ?? r.data?.users?.length ?? 0)
            .catch(() => 0)
        : Promise.resolve(0),
    ]);

  tableCounts.sort((a, b) => b.row_count - a.row_count);

  return {
    configured: true,
    exactDbSizeAvailable: false,
    dbSizeBytes: null,
    publicSchemaBytes: null,
    dbQuotaBytes: FREE_DB_QUOTA,
    storagePublicBytes: publicStorage.bytes,
    storagePublicFiles: publicStorage.files,
    storagePpdbBytes: ppdbStorage.bytes,
    storagePpdbFiles: ppdbStorage.files,
    storageQuotaBytes: FREE_STORAGE_QUOTA,
    authUsersCount: usersCount,
    authQuotaUsers: FREE_AUTH_QUOTA,
    tables: tableCounts,
    measuredAt: new Date().toISOString(),
  };
}
