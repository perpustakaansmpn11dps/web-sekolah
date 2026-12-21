"use client";

import { useState } from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Database,
  FolderOpen,
  HardDrive,
  Lock,
  RefreshCw,
  Table2,
  Users,
} from "lucide-react";
import type { SupabaseQuotaMetrics } from "@/lib/data/supabase-usage";

function formatBytes(bytes: number | null): string {
  if (bytes === null || Number.isNaN(bytes)) return "—";
  if (bytes === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const idx = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1
  );
  const value = bytes / 1024 ** idx;
  return `${value >= 100 ? value.toFixed(0) : value.toFixed(value >= 10 ? 1 : 2)} ${
    units[idx]
  }`;
}

function getStatusMeta(pct: number) {
  if (pct >= 90) {
    return {
      label: "Kritis",
      ring: "#E11D48",
      bg: "bg-rose-50 text-rose-700 border-rose-200",
      bar: "from-rose-500 to-red-600",
    };
  }
  if (pct >= 70) {
    return {
      label: "Perlu Perhatian",
      ring: "#D97706",
      bg: "bg-amber-50 text-amber-800 border-amber-200",
      bar: "from-amber-400 to-orange-500",
    };
  }
  return {
    label: "Aman & Sehat",
    ring: "#10B981",
    bg: "bg-emerald-50 text-emerald-700 border-emerald-200",
    bar: "from-emerald-400 to-teal-500",
  };
}

function CircularGauge({
  percent,
  strokeColor,
  label,
}: {
  percent: number;
  strokeColor: string;
  label: string;
}) {
  const clamped = Math.max(0, Math.min(100, percent));
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative w-22 h-22 flex items-center justify-center shrink-0">
      <svg className="w-22 h-22 -rotate-90" viewBox="0 0 84 84">
        <circle
          cx="42"
          cy="42"
          r={radius}
          fill="none"
          stroke="#E2E8F0"
          strokeWidth="7"
        />
        <circle
          cx="42"
          cy="42"
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-sm font-extrabold text-[#133B6B]">
          {clamped < 1 && clamped > 0 ? "<1%" : `${clamped.toFixed(1)}%`}
        </span>
        <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
          {label}
        </span>
      </div>
    </div>
  );
}

const TABLE_LABELS: Record<string, string> = {
  ppdb_registrations: "Pendaftar PPDB",
  ppdb_documents: "Berkas PPDB",
  school_visits: "Jadwal Kunjungan",
  news_events: "Berita & Agenda",
  programs: "Program & Ekskul",
  facilities: "Sarana & Prasarana",
  gallery_items: "Galeri Foto/Video",
  hero_slides: "Hero Slider",
  testimonials: "Testimoni",
  profiles: "Profil Akun",
  school_settings: "Pengaturan Sekolah",
};

export function SupabaseQuotaPanel({
  initialMetrics,
  compact = false,
  onOpenFullTab,
}: {
  initialMetrics: SupabaseQuotaMetrics;
  compact?: boolean;
  onOpenFullTab?: () => void;
}) {
  const [metrics, setMetrics] = useState<SupabaseQuotaMetrics>(initialMetrics);
  const [refreshing, setRefreshing] = useState(false);

  async function refreshMetrics() {
    setRefreshing(true);
    try {
      const res = await fetch("/api/admin/supabase-usage", { cache: "no-store" });
      if (res.ok) {
        const fresh = (await res.json()) as SupabaseQuotaMetrics;
        setMetrics(fresh);
      }
    } finally {
      setRefreshing(false);
    }
  }

  const totalStorageBytes =
    metrics.storagePublicBytes + metrics.storagePpdbBytes;
  const totalStorageFiles =
    metrics.storagePublicFiles + metrics.storagePpdbFiles;
  const totalRows = metrics.tables.reduce((acc, t) => acc + t.row_count, 0);

  const dbPct =
    metrics.dbSizeBytes !== null
      ? (metrics.dbSizeBytes / metrics.dbQuotaBytes) * 100
      : 0;
  const storagePct = (totalStorageBytes / metrics.storageQuotaBytes) * 100;
  const authPct = (metrics.authUsersCount / metrics.authQuotaUsers) * 100;

  const dbStatus = getStatusMeta(dbPct);
  const storageStatus = getStatusMeta(storagePct);
  const authStatus = getStatusMeta(authPct);
  const overallPct = Math.max(dbPct, storagePct, authPct);
  const overallStatus = getStatusMeta(overallPct);

  const maxTableMetric = Math.max(
    1,
    ...metrics.tables.map((t) =>
      metrics.exactDbSizeAvailable && t.total_bytes !== null
        ? t.total_bytes
        : t.row_count
    )
  );

  return (
    <div className="space-y-6">
      {/* Elegant Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#133B6B] via-[#17467F] to-[#0B2240] text-white p-6 sm:p-7 shadow-card">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 -right-16 w-64 h-64 rounded-full bg-[#F5A623]/15 blur-3xl"
        />
        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-bold tracking-wider uppercase text-[#F5A623]">
              <Activity className="w-3.5 h-3.5" />
              <span>Telemetry Kuota Supabase</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              Pemantauan Kapasitas Database & Penyimpanan
            </h2>
            <p className="text-xs sm:text-sm text-white/75">
              Referensi batas Supabase Free Plan (500 MB DB • 1 GB Storage •
              50.000 Pengguna) • Diperbarui{" "}
              {new Date(metrics.measuredAt).toLocaleTimeString("id-ID", {
                hour: "2-digit",
                minute: "2-digit",
              })}{" "}
              WIB
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border ${overallStatus.bg}`}
            >
              {overallPct >= 70 ? (
                <AlertTriangle className="w-3.5 h-3.5" />
              ) : (
                <CheckCircle2 className="w-3.5 h-3.5" />
              )}
              <span>Status: {overallStatus.label}</span>
            </span>

            <button
              type="button"
              onClick={refreshMetrics}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white text-xs font-bold transition-colors cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-[#F5A623] ${
                  refreshing ? "animate-spin" : ""
                }`}
              />
              <span>{refreshing ? "Memuat..." : "Segarkan"}</span>
            </button>

            {compact && onOpenFullTab && (
              <button
                type="button"
                onClick={onOpenFullTab}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F5A623] hover:bg-[#e09112] text-[#0f294a] text-xs font-extrabold transition-colors cursor-pointer"
              >
                <span>Detail Tabel</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Notice if Migration 005 has not been applied yet */}
      {metrics.configured && !metrics.exactDbSizeAvailable && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs sm:text-sm text-amber-900 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">
              Aktifkan Metrik Ukuran Database Akurat (MB/KB per Tabel)
            </p>
            <p className="text-xs text-amber-800 mt-0.5">
              Saat ini jumlah baris & ukuran file Storage sudah tampil real-time.
              Untuk membaca ukuran byte PostgreSQL (<code>pg_database_size</code>
              ), jalankan file{" "}
              <code>supabase/migrations/005_supabase_quota_monitor.sql</code> di{" "}
              <strong>Supabase SQL Editor</strong>.
            </p>
          </div>
        </div>
      )}

      {/* 3 Primary Quota Cards with Circular Gauges */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Card 1: PostgreSQL Database */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-card flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider">
                <Database className="w-4 h-4 text-[#133B6B]" />
                <span>Database Postgres</span>
              </div>
              <div className="text-2xl font-extrabold text-[#133B6B]">
                {metrics.exactDbSizeAvailable
                  ? formatBytes(metrics.dbSizeBytes)
                  : `${totalRows} Baris`}
              </div>
              <p className="text-xs text-slate-500">
                {metrics.exactDbSizeAvailable
                  ? `dari kuota ${formatBytes(metrics.dbQuotaBytes)} • Schema publik: ${formatBytes(
                      metrics.publicSchemaBytes
                    )}`
                  : `Total ${totalRows} baris di ${metrics.tables.length} tabel`}
              </p>
            </div>
            <CircularGauge
              percent={metrics.exactDbSizeAvailable ? dbPct : Math.min(100, (totalRows / 50000) * 100)}
              strokeColor={dbStatus.ring}
              label="DB"
            />
          </div>

          <div className="space-y-1.5">
            <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
              <div
                className={`h-full rounded-full bg-gradient-to-r ${dbStatus.bar} transition-all duration-700`}
                style={{
                  width: `${Math.max(
                    metrics.exactDbSizeAvailable && (metrics.dbSizeBytes ?? 0) > 0
                      ? 3
                      : 0,
                    Math.min(100, dbPct)
                  )}%`,
                }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-500 font-medium">
              <span>{totalRows.toLocaleString("id-ID")} baris tersimpan</span>
              <span>Batas Free: 500 MB</span>
            </div>
          </div>
        </div>

        {/* Card 2: Supabase Storage */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-card flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider">
                <HardDrive className="w-4 h-4 text-[#E09112]" />
                <span>File Storage</span>
              </div>
              <div className="text-2xl font-extrabold text-[#133B6B]">
                {formatBytes(totalStorageBytes)}
              </div>
              <p className="text-xs text-slate-500">
                dari kuota 1 GB • {totalStorageFiles} file tersimpan
              </p>
            </div>
            <CircularGauge
              percent={storagePct}
              strokeColor={storageStatus.ring}
              label="Storage"
            />
          </div>

          <div className="space-y-2">
            <div className="h-2 rounded-full bg-slate-100 overflow-hidden flex">
              <div
                className="h-full bg-[#133B6B] transition-all duration-700"
                style={{
                  width: `${
                    totalStorageBytes > 0
                      ? Math.max(
                          2,
                          (metrics.storagePublicBytes / metrics.storageQuotaBytes) *
                            100
                        )
                      : 0
                  }%`,
                }}
                title="public-media"
              />
              <div
                className="h-full bg-[#F5A623] transition-all duration-700"
                style={{
                  width: `${
                    metrics.storagePpdbBytes > 0
                      ? Math.max(
                          2,
                          (metrics.storagePpdbBytes / metrics.storageQuotaBytes) *
                            100
                        )
                      : 0
                  }%`,
                }}
                title="ppdb-documents"
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-600 font-medium">
              <span className="inline-flex items-center gap-1">
                <FolderOpen className="w-3 h-3 text-[#133B6B]" />
                Publik: {formatBytes(metrics.storagePublicBytes)} (
                {metrics.storagePublicFiles})
              </span>
              <span className="inline-flex items-center gap-1">
                <Lock className="w-3 h-3 text-[#E09112]" />
                PPDB: {formatBytes(metrics.storagePpdbBytes)} (
                {metrics.storagePpdbFiles})
              </span>
            </div>
          </div>
        </div>

        {/* Card 3: Auth Users */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-card flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider">
                <Users className="w-4 h-4 text-emerald-600" />
                <span>Akun Terdaftar</span>
              </div>
              <div className="text-2xl font-extrabold text-[#133B6B]">
                {metrics.authUsersCount.toLocaleString("id-ID")} Akun
              </div>
              <p className="text-xs text-slate-500">
                Admin & Pendaftar PPDB (batas 50.000 MAU)
              </p>
            </div>
            <CircularGauge
              percent={authPct}
              strokeColor={authStatus.ring}
              label="Auth"
            />
          </div>

          <div className="space-y-1.5">
            <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
              <div
                className={`h-full rounded-full bg-gradient-to-r ${authStatus.bar} transition-all duration-700`}
                style={{
                  width: `${Math.max(
                    metrics.authUsersCount > 0 ? 3 : 0,
                    Math.min(100, authPct)
                  )}%`,
                }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-500 font-medium">
              <span>Autentikasi PKCE Aktif</span>
              <span>Sisa: {(metrics.authQuotaUsers - metrics.authUsersCount).toLocaleString("id-ID")}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Per-Table Breakdown (Full view) */}
      {!compact && (
        <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-card space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <Table2 className="w-5 h-5 text-[#133B6B]" />
                <h3 className="text-lg font-extrabold text-[#133B6B]">
                  Rincian Penggunaan per Tabel Database
                </h3>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Distribusi jumlah baris dan ukuran penyimpanan (termasuk index) pada schema <code>public</code>.
              </p>
            </div>
            <span className="self-start sm:self-auto px-3 py-1 rounded-full bg-[#EEF3FA] text-[#133B6B] text-xs font-bold">
              {metrics.tables.length} Tabel Aktif
            </span>
          </div>

          <div className="space-y-3">
            {metrics.tables.map((tbl) => {
              const metricVal =
                metrics.exactDbSizeAvailable && tbl.total_bytes !== null
                  ? tbl.total_bytes
                  : tbl.row_count;
              const widthPct = Math.max(
                metricVal > 0 ? 4 : 0,
                Math.round((metricVal / maxTableMetric) * 100)
              );

              return (
                <div
                  key={tbl.table_name}
                  className="p-3.5 rounded-2xl bg-[#F7F9FC] border border-slate-200/80 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-bold text-sm text-[#133B6B]">
                        {TABLE_LABELS[tbl.table_name] ?? tbl.table_name}
                      </span>
                      <code className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[11px] text-slate-500">
                        {tbl.table_name}
                      </code>
                    </div>
                    <div className="flex items-center gap-3 text-xs font-bold">
                      <span className="text-slate-600">
                        {tbl.row_count.toLocaleString("id-ID")} baris
                      </span>
                      {tbl.total_bytes !== null && (
                        <span className="px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-[#133B6B]">
                          {formatBytes(tbl.total_bytes)}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200/70 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#133B6B] to-[#3B82F6] transition-all duration-500"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
