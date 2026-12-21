import Link from "next/link";
import {
  ArrowRight,
  CalendarX2,
  CheckCircle2,
  Download,
  ExternalLink,
  FileCheck2,
  GraduationCap,
  LogIn,
  MessageCircle,
  UserPlus,
} from "lucide-react";
import { getLandingPageData } from "@/lib/data/school-queries";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { VisitBookingForm } from "@/components/ppdb/VisitBookingForm";

export const revalidate = 60;

export default async function PpdbInfoPage() {
  const data = await getLandingPageData();
  const { settings } = data;
  const cleanWa = settings.whatsapp_number.replace(/\D/g, "");
  const isExternal =
    settings.ppdb_mode === "external" && Boolean(settings.ppdb_external_url);
  const isClosed = !settings.ppdb_registration_open;

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9FC]">
      <SiteHeader settings={settings} activePath="/ppdb" />
      <main className="flex-1">
        {/* Hero PPDB */}
        <section className="bg-gradient-to-br from-[#133B6B] to-[#0B2240] text-white py-14 lg:py-18">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-5">
              <span
                className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-bold ${
                  isClosed
                    ? "bg-rose-500/20 border-rose-300/40 text-rose-200"
                    : "bg-white/10 border-white/20 text-[#F5A623]"
                }`}
              >
                {isClosed
                  ? `PENDAFTARAN PPDB ${settings.academic_year} DITUTUP`
                  : isExternal
                  ? `PPDB TERPUSAT DAERAH • TAHUN AJARAN ${settings.academic_year}`
                  : `PPDB ONLINE TAHUN AJARAN ${settings.academic_year}`}
              </span>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight">
                Penerimaan Peserta Didik Baru {settings.school_name}
              </h1>

              {isClosed ? (
                <div className="p-4 rounded-2xl bg-white/10 border border-white/20 text-sm text-white/90 flex items-start gap-3 max-w-2xl">
                  <CalendarX2 className="w-5 h-5 text-[#F5A623] shrink-0 mt-0.5" />
                  <p className="leading-relaxed">{settings.ppdb_closed_message}</p>
                </div>
              ) : isExternal ? (
                <p className="text-sm sm:text-base text-white/85 max-w-2xl leading-relaxed">
                  Pendaftaran peserta didik baru dilakukan secara terpusat melalui
                  portal resmi daerah. Silakan baca persyaratan berkas dan alur
                  seleksi di bawah, lalu lanjutkan ke tautan pendaftaran resmi.
                </p>
              ) : (
                <p className="text-sm sm:text-base text-white/85 max-w-2xl leading-relaxed">
                  Daftarkan akun PPDB untuk mengisi formulir calon peserta didik,
                  mengunggah berkas persyaratan secara aman, serta memantau status
                  seleksi langsung dari HP maupun laptop.
                </p>
              )}

              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                {isClosed ? (
                  <>
                    <a
                      href={`https://wa.me/${cleanWa}?text=${encodeURIComponent(
                        `Halo Panitia PPDB ${settings.school_name}, saya ingin menanyakan jadwal PPDB ${settings.academic_year}.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-sm sm:text-base shadow-lg"
                    >
                      <MessageCircle className="w-5 h-5" />
                      <span>Tanya Jadwal via WhatsApp</span>
                    </a>
                    {!isExternal && (
                      <Link
                        href="/auth/login?redirect=/ppdb/portal"
                        className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-white font-semibold text-sm sm:text-base"
                      >
                        <LogIn className="w-5 h-5 text-[#F5A623]" />
                        <span>Cek Status Pendaftar Lama</span>
                      </Link>
                    )}
                  </>
                ) : isExternal ? (
                  <>
                    <a
                      href={settings.ppdb_external_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#F5A623] hover:bg-[#e09112] text-[#0f294a] font-extrabold text-sm sm:text-base shadow-lg"
                    >
                      <span>{settings.ppdb_external_label}</span>
                      <ExternalLink className="w-5 h-5" />
                    </a>
                    <Link
                      href="#kunjungan"
                      className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-white font-semibold text-sm sm:text-base"
                    >
                      <span>Jadwal Kunjungan Sekolah</span>
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      href="/auth/register?redirect=/ppdb/portal"
                      className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#F5A623] hover:bg-[#e09112] text-[#0f294a] font-extrabold text-sm sm:text-base shadow-lg"
                    >
                      <UserPlus className="w-5 h-5" />
                      <span>Buat Akun & Daftar PPDB</span>
                    </Link>
                    <Link
                      href="/auth/login?redirect=/ppdb/portal"
                      className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-white font-semibold text-sm sm:text-base"
                    >
                      <LogIn className="w-5 h-5 text-[#F5A623]" />
                      <span>Masuk Portal Pendaftar</span>
                    </Link>
                  </>
                )}
              </div>
            </div>

            <div className="lg:col-span-5 bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-[#F5A623] text-[#0f294a] flex items-center justify-center">
                  <GraduationCap className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs text-white/75 uppercase font-bold">
                    Jalur Pendaftaran Tersedia
                  </p>
                  <p className="font-extrabold text-lg">
                    Reguler • Prestasi • Afirmasi
                  </p>
                </div>
              </div>

              {settings.ppdb_brochure_url ? (
                <a
                  href={settings.ppdb_brochure_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white text-[#133B6B] font-bold text-sm hover:bg-slate-100"
                >
                  <Download className="w-4 h-4 text-[#E09112]" />
                  <span>Unduh Brosur & Rincian Biaya (PDF)</span>
                </a>
              ) : (
                <a
                  href={`https://wa.me/${cleanWa}?text=${encodeURIComponent(
                    `Halo Panitia PPDB ${settings.school_name}, mohon informasi brosur PPDB ${settings.academic_year}.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Minta Brosur PDF via WhatsApp</span>
                </a>
              )}
            </div>
          </div>
        </section>

        {/* Alur & Syarat Berkas */}
        <section className="py-12 lg:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-card space-y-5">
              <div className="flex items-center gap-2.5">
                <FileCheck2 className="w-6 h-6 text-[#E09112]" />
                <h2 className="text-xl font-extrabold text-[#133B6B]">
                  Syarat Berkas Pendaftaran
                </h2>
              </div>
              <ul className="space-y-3">
                {settings.ppdb_requirements.map((req, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 text-sm text-slate-700"
                  >
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-card space-y-5">
              <h2 className="text-xl font-extrabold text-[#133B6B]">
                Alur Seleksi PPDB Online
              </h2>
              <ol className="space-y-4">
                {settings.ppdb_flow.map((step, idx) => (
                  <li key={idx} className="flex items-start gap-3.5">
                    <span className="w-7 h-7 rounded-full bg-[#133B6B] text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <p className="text-sm text-slate-700 pt-1">{step}</p>
                  </li>
                ))}
              </ol>
              {!isClosed && (
                <div className="pt-2">
                  {isExternal ? (
                    <a
                      href={settings.ppdb_external_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-sm font-bold text-[#133B6B] hover:text-[#E09112]"
                    >
                      <span>{settings.ppdb_external_label}</span>
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  ) : (
                    <Link
                      href="/ppdb/portal"
                      className="inline-flex items-center gap-2 text-sm font-bold text-[#133B6B] hover:text-[#E09112]"
                    >
                      <span>Buka Formulir & Upload Berkas di Portal PPDB</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Form Jadwal Kunjungan Sekolah */}
        <section id="kunjungan" className="pb-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-card space-y-6">
              <div className="space-y-2">
                <span className="inline-block px-3 py-1 rounded-full bg-[#FFF5DF] text-[#E09112] text-xs font-bold uppercase">
                  Kunjungan Sekolah & Konsultasi
                </span>
                <h2 className="text-2xl font-extrabold text-[#133B6B]">
                  Jadwalkan Kunjungan Sekolah
                </h2>
                <p className="text-sm text-slate-600">
                  Orang tua dapat menjadwalkan kunjungan langsung untuk melihat
                  ruang kelas, laboratorium, dan berdiskusi dengan tim kami.
                </p>
              </div>

              <VisitBookingForm />
            </div>
          </div>
        </section>
      </main>
      <SiteFooter settings={settings} />
    </div>
  );
}
