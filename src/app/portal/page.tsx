import Link from "next/link";
import {
  ArrowRight,
  ExternalLink,
  GraduationCap,
  Link2,
  UserCheck,
} from "lucide-react";
import { getLandingPageData } from "@/lib/data/school-queries";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

export const revalidate = 60;

export default async function PortalLayananPage() {
  const data = await getLandingPageData();
  const { settings } = data;
  const links = settings.portal_links ?? [];

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9FC]">
      <SiteHeader settings={settings} activePath="/portal" />
      <main className="flex-1 py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="space-y-3 max-w-2xl">
            <span className="inline-block px-3 py-1 rounded-full bg-[#133B6B] text-white text-xs font-bold uppercase tracking-wider">
              Portal Layanan Terintegrasi
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#133B6B]">
              Akses Portal Guru, Guru Wali & Siswa
            </h1>
            <p className="text-sm sm:text-base text-slate-600">
              Pintasan cepat menuju sistem administrasi pendidik, portal wali
              kelas, e-learning, serta layanan akademik {settings.school_name}.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {links.map((item) => (
              <a
                key={item.id}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group bg-white rounded-3xl p-6 border border-slate-200 shadow-card hover:shadow-card-hover hover:border-[#133B6B]/40 transition-all flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-[#EEF3FA] text-[#133B6B] text-[11px] font-bold uppercase">
                      {item.category}
                    </span>
                    <div className="w-10 h-10 rounded-xl bg-[#FFF5DF] text-[#E09112] flex items-center justify-center">
                      <Link2 className="w-5 h-5" />
                    </div>
                  </div>
                  <h2 className="text-lg font-extrabold text-[#133B6B] group-hover:text-[#1b4b87]">
                    {item.label}
                  </h2>
                  {item.description && (
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {item.description}
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-[#133B6B]">
                  <span>Buka Sistem</span>
                  <ExternalLink className="w-4 h-4 text-[#E09112] group-hover:translate-x-0.5 transition-transform" />
                </div>
              </a>
            ))}

            {settings.elearning_url && (
              <a
                href={settings.elearning_url}
                target="_blank"
                rel="noopener noreferrer"
                className="group bg-white rounded-3xl p-6 border border-[#F5A623]/40 shadow-card hover:shadow-card-hover transition-all flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-[#FFF5DF] text-[#E09112] text-[11px] font-bold uppercase">
                      Pembelajaran Daring
                    </span>
                    <div className="w-10 h-10 rounded-xl bg-[#133B6B] text-[#F5A623] flex items-center justify-center">
                      <GraduationCap className="w-5 h-5" />
                    </div>
                  </div>
                  <h2 className="text-lg font-extrabold text-[#133B6B]">
                    {settings.elearning_label}
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Akses materi pembelajaran, tugas kelas, dan portal siswa daring.
                  </p>
                </div>
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-[#133B6B]">
                  <span>Masuk E-Learning</span>
                  <ExternalLink className="w-4 h-4 text-[#E09112]" />
                </div>
              </a>
            )}

            {settings.ppdb_mode === "external" && settings.ppdb_external_url ? (
              <a
                href={settings.ppdb_external_url}
                target="_blank"
                rel="noopener noreferrer"
                className="group bg-[#133B6B] text-white rounded-3xl p-6 shadow-card hover:bg-[#10325d] transition-all flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-white/15 text-[#F5A623] text-[11px] font-bold uppercase">
                      PPDB Terpusat Daerah
                    </span>
                    <div className="w-10 h-10 rounded-xl bg-white/10 text-[#F5A623] flex items-center justify-center">
                      <UserCheck className="w-5 h-5" />
                    </div>
                  </div>
                  <h2 className="text-lg font-extrabold">
                    {settings.ppdb_external_label}
                  </h2>
                  <p className="text-sm text-white/80 leading-relaxed">
                    Pendaftaran peserta didik baru terintegrasi melalui portal PPDB resmi daerah.
                  </p>
                </div>
                <div className="pt-3 border-t border-white/15 flex items-center justify-between text-xs font-bold text-[#F5A623]">
                  <span>Buka Portal Daerah</span>
                  <ExternalLink className="w-4 h-4" />
                </div>
              </a>
            ) : (
              <Link
                href={settings.ppdb_registration_open ? "/ppdb/portal" : "/ppdb"}
                className="group bg-[#133B6B] text-white rounded-3xl p-6 shadow-card hover:bg-[#10325d] transition-all flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-white/15 text-[#F5A623] text-[11px] font-bold uppercase">
                      {settings.ppdb_registration_open
                        ? "Penerimaan Siswa Baru"
                        : "PPDB Sedang Ditutup"}
                    </span>
                    <div className="w-10 h-10 rounded-xl bg-white/10 text-[#F5A623] flex items-center justify-center">
                      <UserCheck className="w-5 h-5" />
                    </div>
                  </div>
                  <h2 className="text-lg font-extrabold">
                    Portal Akun PPDB Online
                  </h2>
                  <p className="text-sm text-white/80 leading-relaxed">
                    {settings.ppdb_registration_open
                      ? "Pendaftaran peserta didik baru, unggah berkas, dan pantau hasil seleksi."
                      : settings.ppdb_closed_message}
                  </p>
                </div>
                <div className="pt-3 border-t border-white/15 flex items-center justify-between text-xs font-bold text-[#F5A623]">
                  <span>
                    {settings.ppdb_registration_open
                      ? "Buka Portal PPDB"
                      : "Lihat Info PPDB"}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </Link>
            )}
          </div>
        </div>
      </main>
      <SiteFooter settings={settings} />
    </div>
  );
}
