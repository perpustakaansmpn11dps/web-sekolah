import Link from "next/link";
import {
  Clock,
  ExternalLink,
  GraduationCap,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import type { SchoolSettings } from "@/types/database";

export function ContactLocationSection({
  settings,
}: {
  settings: SchoolSettings;
}) {
  const cleanWa = settings.whatsapp_number.replace(/\D/g, "");
  const waHref = `https://wa.me/${cleanWa}?text=${encodeURIComponent(
    `Halo Admin ${settings.school_name}, saya ingin menanyakan informasi pendaftaran dan jadwal kunjungan.`
  )}`;

  return (
    <section id="kontak" className="py-16 bg-[#F4F7FC]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Contact & E-Learning Quick Actions */}
          <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-card flex flex-col justify-between space-y-6">
            <div className="space-y-2">
              <span className="inline-block px-3 py-1 rounded-full bg-[#EEF3FA] text-[#133B6B] text-xs font-bold uppercase tracking-wider">
                Kontak & Lokasi Sekolah
              </span>
              <h2 className="text-2xl font-extrabold text-[#133B6B]">
                Kunjungi atau Hubungi Kami
              </h2>
              <p className="text-sm text-slate-600">
                Tim tata usaha dan panitia PPDB siap membantu orang tua dan calon
                siswa setiap hari kerja.
              </p>
            </div>

            <div className="space-y-4 text-sm text-slate-700">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#EEF3FA] text-[#133B6B] flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold text-[#133B6B]">Alamat Lengkap</p>
                  <p className="text-slate-600">{settings.address}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#EEF3FA] text-[#133B6B] flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold text-[#133B6B]">Telepon & Email Resmi</p>
                  <p className="text-slate-600">
                    {settings.phone} • {settings.email}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#EEF3FA] text-[#133B6B] flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold text-[#133B6B]">Jam Layanan</p>
                  <p className="text-slate-600">{settings.service_hours}</p>
                </div>
              </div>
            </div>

            <div className="space-y-2.5 pt-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp Admin</span>
                </a>
                <Link
                  href="/ppdb#kunjungan"
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#133B6B] hover:bg-[#10325d] text-white text-sm font-bold transition-colors"
                >
                  <Mail className="w-4 h-4 text-[#F5A623]" />
                  <span>Jadwal Kunjungan</span>
                </Link>
              </div>

              {settings.portal_links && settings.portal_links.length > 0 && (
                <div className="pt-1 flex flex-wrap gap-2">
                  {settings.portal_links.map((portal) => (
                    <a
                      key={portal.id}
                      href={portal.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#F4F7FC] hover:bg-[#EAF0FA] border border-slate-200 text-xs font-bold text-[#133B6B] transition-colors"
                    >
                      <span>{portal.label}</span>
                      <ExternalLink className="w-3 h-3 text-[#E09112]" />
                    </a>
                  ))}
                </div>
              )}

              {settings.elearning_url && (
                <a
                  href={settings.elearning_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-between px-4 py-3 rounded-xl bg-[#FFF8EB] hover:bg-[#FFF1D6] border border-[#F5A623]/40 text-[#133B6B] text-sm font-bold transition-colors"
                >
                  <span className="inline-flex items-center gap-2">
                    <GraduationCap className="w-4 h-4 text-[#E09112]" />
                    {settings.elearning_label}
                  </span>
                  <ExternalLink className="w-4 h-4 text-[#E09112]" />
                </a>
              )}
            </div>
          </div>

          {/* Google Maps Embed */}
          <div className="lg:col-span-7 bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-card flex flex-col">
            <div className="relative flex-1 min-h-[300px] sm:min-h-[380px] bg-slate-100">
              {settings.maps_embed_url ? (
                <iframe
                  src={settings.maps_embed_url}
                  title={`Peta Lokasi ${settings.school_name}`}
                  className="w-full h-full min-h-[320px] border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              ) : (
                <div className="flex items-center justify-center h-full p-8 text-center text-sm text-slate-500">
                  Peta Google Maps dapat diatur melalui Admin Dashboard.
                </div>
              )}
            </div>
            {settings.maps_link_url && (
              <div className="px-5 py-3 bg-white border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500 font-medium truncate">
                  {settings.address}
                </span>
                <a
                  href={settings.maps_link_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-bold text-[#133B6B] hover:underline shrink-0 ml-3"
                >
                  <span>Buka di Google Maps</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
