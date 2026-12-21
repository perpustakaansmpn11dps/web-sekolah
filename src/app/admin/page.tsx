import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUserAndProfile } from "@/lib/auth/require-auth";
import { getLandingPageData } from "@/lib/data/school-queries";
import { getSupabaseQuotaMetrics } from "@/lib/data/supabase-usage";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/AdminShell";
import type { RegistrationWithDocs } from "@/components/admin/AdminPpdbManager";
import type { PpdbDocument, PpdbRegistration, SchoolVisit } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const [auth, landingData, quotaMetrics] = await Promise.all([
    getCurrentUserAndProfile(),
    getLandingPageData(),
    getSupabaseQuotaMetrics(),
  ]);

  if (auth.configured) {
    if (!auth.user) {
      redirect("/auth/login?redirect=/admin");
    }
    if (auth.profileError || !auth.profile) {
      return (
        <div className="min-h-screen bg-[#F4F7FC] flex items-center justify-center p-6">
          <div className="max-w-xl w-full bg-white rounded-3xl p-7 border border-slate-200 shadow-card space-y-4">
            <span className="inline-block px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
              Setup Izin Database Diperlukan
            </span>
            <h1 className="text-xl font-extrabold text-[#133B6B]">
              Akses Tabel <code>profiles</code> Belum Aktif di Supabase
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Akun Anda sudah masuk sebagai <strong>{auth.user.email}</strong>,
              tetapi pembacaan tabel <code>profiles</code> mengembalikan error:{" "}
              <code className="text-red-700">
                {auth.profileError ?? "Baris profil belum ditemukan"}
              </code>
              .
            </p>
            <p className="text-sm text-slate-600 leading-relaxed">
              Silakan jalankan file{" "}
              <code>supabase/migrations/002_grant_data_api_permissions.sql</code>{" "}
              di <strong>Supabase SQL Editor</strong> untuk memberikan hak akses
              API pada tabel publik serta menetapkan role <code>admin</code>,
              lalu muat ulang halaman ini.
            </p>
            <div className="flex gap-3 pt-2">
              <Link
                href="/admin"
                className="px-4 py-2.5 rounded-xl bg-[#133B6B] text-white text-xs font-bold"
              >
                Muat Ulang /admin
              </Link>
              <Link
                href="/"
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold"
              >
                Kembali ke Beranda
              </Link>
            </div>
          </div>
        </div>
      );
    }
    if (auth.profile.role !== "admin") {
      redirect("/ppdb/portal");
    }
  }

  let registrations: RegistrationWithDocs[] = [];
  let visits: SchoolVisit[] = [];

  if (auth.configured) {
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      const [regsRes, docsRes, visitsRes] = await Promise.all([
        supabase
          .from("ppdb_registrations")
          .select(
            "id, user_id, registration_code, academic_year, entry_track, student_name, nisn, birth_place, birth_date, gender, previous_school, address, parent_name, parent_phone, parent_email, visit_schedule, status, admin_notes, submitted_at, created_at, updated_at"
          )
          .order("created_at", { ascending: false })
          .limit(100),
        supabase
          .from("ppdb_documents")
          .select(
            "id, registration_id, user_id, doc_type, file_name, storage_path, mime_type, file_size, verification_status, notes, created_at"
          )
          .order("created_at", { ascending: false }),
        supabase
          .from("school_visits")
          .select(
            "id, visitor_name, visitor_phone, visitor_email, preferred_date, preferred_time, notes, status, created_at"
          )
          .order("preferred_date", { ascending: false })
          .limit(100),
      ]);

      const docsList = (docsRes.data as PpdbDocument[]) ?? [];
      const docsByReg = new Map<string, PpdbDocument[]>();
      for (const doc of docsList) {
        const arr = docsByReg.get(doc.registration_id) ?? [];
        arr.push(doc);
        docsByReg.set(doc.registration_id, arr);
      }

      registrations = ((regsRes.data as PpdbRegistration[]) ?? []).map((r) => ({
        ...r,
        documents: docsByReg.get(r.id) ?? [],
      }));
      visits = (visitsRes.data as SchoolVisit[]) ?? [];
    }
  }

  return (
    <AdminShell
      landingData={landingData}
      registrations={registrations}
      visits={visits}
      quotaMetrics={quotaMetrics}
      adminEmail={auth.user?.email ?? ""}
      isDemoMode={!auth.configured}
    />
  );
}
