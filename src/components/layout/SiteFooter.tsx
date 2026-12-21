import Link from "next/link";
import {
  Clock,
  ExternalLink,
  Facebook,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Youtube,
} from "lucide-react";
import { SchoolLogo } from "@/components/ui/SchoolLogo";
import type { SchoolSettings } from "@/types/database";

export function SiteFooter({ settings }: { settings: SchoolSettings }) {
  const cleanWa = settings.whatsapp_number.replace(/\D/g, "");
  const waHref = `https://wa.me/${cleanWa}?text=${encodeURIComponent(
    `Halo Admin ${settings.school_name}, saya ingin berkonsultasi mengenai pendaftaran.`
  )}`;

  return (
    <footer className="bg-white border-t border-slate-200 pb-20 md:pb-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <SchoolLogo
                logoUrl={settings.logo_url}
                schoolName={settings.school_name}
                size="lg"
              />
              <div>
                <div className="font-extrabold text-base text-[#133B6B] uppercase">
                  {settings.school_name}
                </div>
                <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  {settings.school_level} • {settings.accreditation}
                </div>
              </div>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed max-w-sm">
              {settings.tagline}. Berkomitmen membentuk generasi cerdas, berkarakter,
              dan berdaya saing global.
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {settings.facebook_url && (
                <a
                  href={settings.facebook_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook Sekolah"
                  className="w-9 h-9 rounded-full bg-[#133B6B] hover:bg-[#1b4b87] text-white flex items-center justify-center transition-colors"
                >
                  <Facebook className="w-4 h-4" />
                </a>
              )}
              {settings.instagram_url && (
                <a
                  href={settings.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram Sekolah"
                  className="w-9 h-9 rounded-full bg-[#133B6B] hover:bg-[#1b4b87] text-white flex items-center justify-center transition-colors"
                >
                  <Instagram className="w-4 h-4" />
                </a>
              )}
              {settings.youtube_url && (
                <a
                  href={settings.youtube_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube Sekolah"
                  className="w-9 h-9 rounded-full bg-[#133B6B] hover:bg-[#1b4b87] text-white flex items-center justify-center transition-colors"
                >
                  <Youtube className="w-4 h-4" />
                </a>
              )}
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp Admin"
                className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Admin</span>
              </a>
            </div>
          </div>

          {/* Navigasi */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-sm font-bold text-[#133B6B]">Navigasi</h3>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>
                <Link href="/" className="hover:text-[#133B6B] transition-colors">
                  Beranda
                </Link>
              </li>
              <li>
                <Link
                  href="/#sambutan"
                  className="hover:text-[#133B6B] transition-colors"
                >
                  Sambutan Kepsek
                </Link>
              </li>
              <li>
                <Link
                  href="/fasilitas"
                  className="hover:text-[#133B6B] transition-colors"
                >
                  Sarana & Prasarana
                </Link>
              </li>
              <li>
                <Link
                  href="/#program"
                  className="hover:text-[#133B6B] transition-colors"
                >
                  Program & Ekskul
                </Link>
              </li>
              <li>
                <Link href="/berita" className="hover:text-[#133B6B] transition-colors">
                  Berita & Agenda
                </Link>
              </li>
              <li>
                <Link href="/galeri" className="hover:text-[#133B6B] transition-colors">
                  Galeri Foto & Video
                </Link>
              </li>
            </ul>
          </div>

          {/* Program & Portal */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-sm font-bold text-[#133B6B]">Portal & Layanan</h3>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>
                <Link href="/ppdb" className="hover:text-[#133B6B] transition-colors">
                  PPDB Online {settings.academic_year}
                </Link>
              </li>
              {settings.ppdb_mode === "external" && settings.ppdb_external_url ? (
                <li>
                  <a
                    href={settings.ppdb_external_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[#133B6B] font-semibold hover:underline"
                  >
                    <span>{settings.ppdb_external_label}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </li>
              ) : (
                settings.ppdb_registration_open && (
                  <li>
                    <Link
                      href="/ppdb/portal"
                      className="hover:text-[#133B6B] transition-colors"
                    >
                      Login / Akun Pendaftar PPDB
                    </Link>
                  </li>
                )
              )}
              <li>
                <Link
                  href="/ppdb#kunjungan"
                  className="hover:text-[#133B6B] transition-colors"
                >
                  Jadwal Kunjungan Sekolah
                </Link>
              </li>
              {settings.portal_links?.map((portal) => (
                <li key={portal.id}>
                  <a
                    href={portal.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-[#133B6B] transition-colors"
                  >
                    <span>{portal.label}</span>
                    <ExternalLink className="w-3 h-3 text-slate-400" />
                  </a>
                </li>
              ))}
              {settings.elearning_url && (
                <li>
                  <a
                    href={settings.elearning_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[#133B6B] font-semibold hover:underline"
                  >
                    <span>{settings.elearning_label}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </li>
              )}
              <li>
                <Link
                  href="/admin"
                  className="hover:text-[#133B6B] font-medium transition-colors"
                >
                  Dashboard Admin CMS
                </Link>
              </li>
            </ul>
          </div>

          {/* Kontak Kami */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-sm font-bold text-[#133B6B]">Kontak Kami</h3>
            <ul className="space-y-2.5 text-sm text-slate-600">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#133B6B] shrink-0 mt-0.5" />
                <span>{settings.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#133B6B] shrink-0" />
                <span>{settings.phone}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#133B6B] shrink-0" />
                <a
                  href={`mailto:${settings.email}`}
                  className="hover:text-[#133B6B] break-all"
                >
                  {settings.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#133B6B] shrink-0 mt-0.5" />
                <span>{settings.service_hours}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Legal Strip matching reference */}
      <div className="bg-[#133B6B] text-white/90 py-3.5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
          <p>
            &copy; {new Date().getFullYear()} {settings.school_name}. All Rights
            Reserved.
          </p>
          <div className="flex items-center gap-4 text-white/80">
            <Link href="/ppdb" className="hover:text-white">
              Informasi PPDB
            </Link>
            <span>|</span>
            <Link href="/#kontak" className="hover:text-white">
              Hubungi Kami
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
