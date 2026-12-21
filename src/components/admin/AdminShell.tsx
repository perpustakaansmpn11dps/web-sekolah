"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Building2,
  CalendarCheck,
  Database,
  ExternalLink,
  GraduationCap,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  Link2,
  LogOut,
  Menu,
  MessageSquareQuote,
  Newspaper,
  Settings,
  Users,
  X,
} from "lucide-react";
import { SchoolLogo } from "@/components/ui/SchoolLogo";
import { createClient } from "@/lib/supabase/client";
import { AdminSettingsForm } from "@/components/admin/AdminSettingsForm";
import { AdminCrudManager } from "@/components/admin/AdminCrudManager";
import { AdminPortalLinksManager } from "@/components/admin/AdminPortalLinksManager";
import { SupabaseQuotaPanel } from "@/components/admin/SupabaseQuotaPanel";
import {
  AdminPpdbManager,
  type RegistrationWithDocs,
} from "@/components/admin/AdminPpdbManager";
import type { SupabaseQuotaMetrics } from "@/lib/data/supabase-usage";
import type { LandingPageData, SchoolVisit } from "@/types/database";

type AdminTab =
  | "overview"
  | "settings"
  | "slides"
  | "facilities"
  | "programs"
  | "news"
  | "gallery"
  | "testimonials"
  | "portals"
  | "ppdb"
  | "quota";

const TABS: {
  id: AdminTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "overview", label: "Ringkasan", icon: LayoutDashboard },
  { id: "settings", label: "Identitas & Kontak", icon: Settings },
  { id: "slides", label: "Hero Slider", icon: Layers },
  { id: "facilities", label: "Sarana Prasarana", icon: Building2 },
  { id: "programs", label: "Program & Ekskul", icon: GraduationCap },
  { id: "news", label: "Berita & Agenda", icon: Newspaper },
  { id: "gallery", label: "Galeri Foto/Video", icon: ImageIcon },
  { id: "testimonials", label: "Testimoni", icon: MessageSquareQuote },
  { id: "portals", label: "Portal & Tautan", icon: Link2 },
  { id: "ppdb", label: "PPDB & Kunjungan", icon: Users },
  { id: "quota", label: "Kuota & Database", icon: Database },
];

export function AdminShell({
  landingData,
  registrations,
  visits,
  quotaMetrics,
  adminEmail,
  isDemoMode,
}: {
  landingData: LandingPageData;
  registrations: RegistrationWithDocs[];
  visits: SchoolVisit[];
  quotaMetrics: SupabaseQuotaMetrics;
  adminEmail: string;
  isDemoMode: boolean;
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [settings, setSettings] = useState(landingData.settings);

  async function handleSignOut() {
    if (isDemoMode) {
      router.push("/");
      return;
    }
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[#F4F7FC] flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-72 lg:flex-col lg:fixed lg:inset-y-0 bg-[#133B6B] text-white">
        <div className="p-6 border-b border-white/10 flex items-center gap-3">
          <SchoolLogo
            logoUrl={settings.logo_url}
            schoolName={settings.school_name}
            size="md"
            variant="on-dark"
          />
          <div className="min-w-0">
            <p className="font-extrabold text-sm truncate">
              {settings.school_name}
            </p>
            <p className="text-[11px] text-white/70">Admin CMS & PPDB</p>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                  active
                    ? "bg-[#F5A623] text-[#0f294a] font-bold shadow-sm"
                    : "text-white/85 hover:bg-white/10"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2">
          <Link
            href="/"
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold"
          >
            <ExternalLink className="w-4 h-4 text-[#F5A623]" />
            Lihat Website Sekolah
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-white/80 hover:bg-white/10 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Keluar ({adminEmail || "Preview"})
          </button>
        </div>
      </aside>

      {/* Mobile Top Header & Horizontal Quick Tabs */}
      <header className="lg:hidden sticky top-0 z-30 bg-[#133B6B] text-white shadow-md">
        <div className="px-4 h-15 flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <SchoolLogo
              logoUrl={settings.logo_url}
              schoolName={settings.school_name}
              size="sm"
              variant="on-dark"
            />
            <span className="font-extrabold text-sm truncate">
              Admin CMS • {settings.school_name}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="p-2 rounded-lg bg-white/10 text-white"
              title="Lihat Website"
            >
              <ExternalLink className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="p-2 rounded-lg bg-white/10"
              aria-label="Menu Admin"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Quick Tab Bar on HP */}
        <div className="flex gap-1.5 overflow-x-auto px-3 pb-2.5 no-scrollbar">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
                activeTab === t.id
                  ? "bg-[#F5A623] text-[#0f294a]"
                  : "bg-white/10 text-white/85"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </header>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 w-72 bg-[#133B6B] text-white p-4 flex flex-col">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <span className="font-extrabold text-sm">Menu Admin Sekolah</span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-1.5 rounded-lg bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <nav className="flex-1 py-4 space-y-1">
              {TABS.map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(t.id);
                      setDrawerOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold ${
                      activeTab === t.id
                        ? "bg-[#F5A623] text-[#0f294a]"
                        : "text-white/85"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </nav>
            <button
              type="button"
              onClick={handleSignOut}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 text-xs font-bold"
            >
              <LogOut className="w-4 h-4" />
              Keluar
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 lg:pl-72">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 space-y-6">
          {isDemoMode && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs sm:text-sm text-amber-900">
              <strong>Mode Preview Lokal:</strong> Supabase belum terhubung di{" "}
              <code>.env.local</code>. Anda dapat melihat dan menguji seluruh
              antarmuka Admin di HP maupun laptop; perubahan akan aktif permanen
              setelah menghubungkan Supabase & menjalankan migrasi SQL.
            </div>
          )}

          {activeTab === "overview" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-extrabold text-[#133B6B]">
                  Dashboard Pengelola Website Sekolah
                </h1>
                <p className="text-sm text-slate-600">
                  Kelola konten landing page, berita akademik, galeri, dan
                  pendaftar PPDB dalam satu tempat.
                </p>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    label: "Pendaftar PPDB",
                    val: registrations.length,
                    icon: Users,
                    tab: "ppdb" as AdminTab,
                  },
                  {
                    label: "Jadwal Kunjungan",
                    val: visits.length,
                    icon: CalendarCheck,
                    tab: "ppdb" as AdminTab,
                  },
                  {
                    label: "Berita & Agenda",
                    val: landingData.newsEvents.length,
                    icon: Newspaper,
                    tab: "news" as AdminTab,
                  },
                  {
                    label: "Program & Ekskul",
                    val: landingData.programs.length,
                    icon: GraduationCap,
                    tab: "programs" as AdminTab,
                  },
                ].map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <button
                      key={stat.label}
                      type="button"
                      onClick={() => setActiveTab(stat.tab)}
                      className="text-left bg-white rounded-2xl p-5 border border-slate-200 shadow-xs hover:border-[#133B6B] transition-colors cursor-pointer"
                    >
                      <div className="w-10 h-10 rounded-xl bg-[#EEF3FA] text-[#133B6B] flex items-center justify-center mb-3">
                        <Icon className="w-5 h-5" />
                      </div>
                      <p className="text-2xl font-extrabold text-[#133B6B]">
                        {stat.val}
                      </p>
                      <p className="text-xs font-semibold text-slate-500 mt-0.5">
                        {stat.label}
                      </p>
                    </button>
                  );
                })}
              </div>

              <SupabaseQuotaPanel
                initialMetrics={quotaMetrics}
                compact
                onOpenFullTab={() => setActiveTab("quota")}
              />

              <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-3">
                <h2 className="font-bold text-base text-[#133B6B]">
                  Pintasan Pengaturan Cepat
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab("settings")}
                    className="p-4 rounded-2xl bg-[#F7F9FC] hover:bg-[#EEF3FA] text-left cursor-pointer"
                  >
                    <p className="font-bold text-sm text-[#133B6B]">
                      Ubah Profil & Kontak Sekolah
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      Nama sekolah, jenjang, sambutan kepsek, Maps & WhatsApp
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("news")}
                    className="p-4 rounded-2xl bg-[#F7F9FC] hover:bg-[#EEF3FA] text-left cursor-pointer"
                  >
                    <p className="font-bold text-sm text-[#133B6B]">
                      Terbitkan Pengumuman / Berita
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      Update prestasi siswa, pengumuman PPDB & kalender akademik
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("ppdb")}
                    className="p-4 rounded-2xl bg-[#F7F9FC] hover:bg-[#EEF3FA] text-left cursor-pointer"
                  >
                    <p className="font-bold text-sm text-[#133B6B]">
                      Verifikasi Pendaftar PPDB
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      Tinjau berkas calon siswa dan perbarui status kelulusan
                    </p>
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === "settings" && (
            <AdminSettingsForm
              initialSettings={settings}
              isDemoMode={isDemoMode}
              onSettingsSaved={setSettings}
            />
          )}

          {(activeTab === "slides" ||
            activeTab === "facilities" ||
            activeTab === "programs" ||
            activeTab === "news" ||
            activeTab === "gallery" ||
            activeTab === "testimonials") && (
            <AdminCrudManager
              key={activeTab}
              section={activeTab}
              isDemoMode={isDemoMode}
              initialSlides={landingData.heroSlides}
              initialFacilities={landingData.facilities}
              initialPrograms={landingData.programs}
              initialNews={landingData.newsEvents}
              initialGallery={landingData.galleryItems}
              initialTestimonials={landingData.testimonials}
            />
          )}

          {activeTab === "portals" && (
            <AdminPortalLinksManager
              initialSettings={settings}
              isDemoMode={isDemoMode}
              onSettingsSaved={setSettings}
            />
          )}

          {activeTab === "ppdb" && (
            <AdminPpdbManager
              initialRegistrations={registrations}
              initialVisits={visits}
              initialSettings={settings}
              isDemoMode={isDemoMode}
              onSettingsSaved={setSettings}
            />
          )}

          {activeTab === "quota" && (
            <SupabaseQuotaPanel initialMetrics={quotaMetrics} />
          )}
        </div>
      </main>
    </div>
  );
}
