import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUserAndProfile } from "@/lib/auth/require-auth";
import { getLandingPageData } from "@/lib/data/school-queries";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { PpdbPortalClient } from "@/components/ppdb/PpdbPortalClient";
import type { PpdbDocument, PpdbRegistration } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function PpdbPortalPage() {
  const [auth, landingData] = await Promise.all([
    getCurrentUserAndProfile(),
    getLandingPageData(),
  ]);

  if (!auth.configured) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F7F9FC]">
        <SiteHeader settings={landingData.settings} activePath="/ppdb" />
        <main className="flex-1 flex items-center justify-center p-6">
          <div className="max-w-lg bg-white rounded-3xl p-8 border border-slate-200 shadow-card space-y-4">
            <h1 className="text-xl font-extrabold text-[#133B6B]">
              Portal PPDB Menunggu Konfigurasi Supabase
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Isi <code>NEXT_PUBLIC_SUPABASE_URL</code> dan{" "}
              <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> pada file{" "}
              <code>.env.local</code> lalu jalankan SQL migrasi di{" "}
              <code>supabase/migrations/001_initial_schema.sql</code> untuk
              mengaktifkan pendaftaran akun & upload berkas PPDB.
            </p>
            <Link
              href="/ppdb"
              className="inline-block px-5 py-2.5 rounded-xl bg-[#133B6B] text-white text-sm font-bold"
            >
              Kembali ke Info PPDB
            </Link>
          </div>
        </main>
        <SiteFooter settings={landingData.settings} />
      </div>
    );
  }

  if (!auth.user) {
    redirect("/auth/login?redirect=/ppdb/portal");
  }

  const supabase = await createServerSupabaseClient();
  let registration: PpdbRegistration | null = null;
  let documents: PpdbDocument[] = [];

  if (supabase) {
    const { data: regData } = await supabase
      .from("ppdb_registrations")
      .select(
        "id, user_id, registration_code, academic_year, entry_track, student_name, nisn, birth_place, birth_date, gender, previous_school, address, parent_name, parent_phone, parent_email, visit_schedule, status, admin_notes, submitted_at, created_at, updated_at"
      )
      .eq("user_id", auth.user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    registration = (regData as PpdbRegistration | null) ?? null;

    if (registration) {
      const { data: docData } = await supabase
        .from("ppdb_documents")
        .select(
          "id, registration_id, user_id, doc_type, file_name, storage_path, mime_type, file_size, verification_status, notes, created_at"
        )
        .eq("registration_id", registration.id)
        .order("created_at", { ascending: false });
      documents = (docData as PpdbDocument[]) ?? [];
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F7FC]">
      <SiteHeader settings={landingData.settings} activePath="/ppdb" />
      <main className="flex-1 py-8 lg:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <PpdbPortalClient
            userId={auth.user.id}
            userEmail={auth.user.email}
            settings={landingData.settings}
            initialRegistration={registration}
            initialDocuments={documents}
          />
        </div>
      </main>
      <SiteFooter settings={landingData.settings} />
    </div>
  );
}
