import Link from "next/link";
import { ArrowLeft, CalendarX2, ExternalLink, MessageCircle, Shield } from "lucide-react";
import { getLandingPageData } from "@/lib/data/school-queries";
import { SchoolLogo } from "@/components/ui/SchoolLogo";
import { RegisterFormClient } from "@/components/auth/RegisterFormClient";

export const dynamic = "force-dynamic";

export default async function RegisterPage() {
  const { settings } = await getLandingPageData();
  const isExternal =
    settings.ppdb_mode === "external" && Boolean(settings.ppdb_external_url);
  const isClosed = !settings.ppdb_registration_open;
  const cleanWa = settings.whatsapp_number.replace(/\D/g, "");

  return (
    <div className="min-h-screen bg-[#F4F7FC] flex flex-col justify-center py-10 px-4">
      <div className="max-w-md w-full mx-auto space-y-6">
        <Link
          href="/ppdb"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#133B6B] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Info PPDB
        </Link>

        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-card space-y-6">
          <div className="flex items-center gap-3">
            {settings.logo_url ? (
              <SchoolLogo
                logoUrl={settings.logo_url}
                schoolName={settings.school_name}
                size="lg"
              />
            ) : (
              <div className="w-11 h-11 rounded-xl bg-[#133B6B] text-white flex items-center justify-center">
                <Shield className="w-6 h-6 text-[#F5A623]" />
              </div>
            )}
            <div>
              <h1 className="text-xl font-extrabold text-[#133B6B]">
                Buat Akun PPDB Online
              </h1>
              <p className="text-xs text-slate-500">
                {settings.school_name} • Tahun Ajaran {settings.academic_year}
              </p>
            </div>
          </div>

          {isClosed ? (
            <div className="p-5 rounded-2xl bg-rose-50 border border-rose-200 space-y-4">
              <div className="flex items-start gap-3">
                <CalendarX2 className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-sm font-extrabold text-rose-900">
                    Pembuatan Akun PPDB Sedang Ditutup
                  </p>
                  <p className="text-xs text-rose-800 leading-relaxed">
                    {settings.ppdb_closed_message}
                  </p>
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <a
                  href={`https://wa.me/${cleanWa}?text=${encodeURIComponent(
                    `Halo Panitia PPDB ${settings.school_name}, saya ingin menanyakan jadwal pendaftaran PPDB.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Hubungi Panitia via WhatsApp</span>
                </a>
                <Link
                  href="/ppdb"
                  className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-[#133B6B] text-xs font-bold"
                >
                  Lihat Informasi PPDB & Jadwal Kunjungan
                </Link>
              </div>
            </div>
          ) : isExternal ? (
            <div className="p-5 rounded-2xl bg-[#EEF3FA] border border-[#133B6B]/20 space-y-4">
              <div className="space-y-1">
                <p className="text-sm font-extrabold text-[#133B6B]">
                  Pendaftaran Menggunakan Portal PPDB Daerah
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Pendaftaran peserta didik baru {settings.school_name} tahun
                  ajaran {settings.academic_year} dilaksanakan secara terpusat
                  melalui portal resmi daerah. Anda tidak perlu membuat akun di
                  website ini.
                </p>
              </div>
              <a
                href={settings.ppdb_external_url}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#133B6B] hover:bg-[#10325d] text-white text-sm font-bold shadow-sm"
              >
                <span>{settings.ppdb_external_label}</span>
                <ExternalLink className="w-4 h-4 text-[#F5A623]" />
              </a>
            </div>
          ) : (
            <RegisterFormClient />
          )}

          {!isExternal && (
            <p className="text-center text-xs text-slate-600">
              Sudah punya akun?{" "}
              <Link
                href="/auth/login"
                className="font-bold text-[#133B6B] hover:text-[#E09112]"
              >
                Masuk di sini
              </Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
