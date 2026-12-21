import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, MapPin } from "lucide-react";
import { getLandingPageData } from "@/lib/data/school-queries";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

export const revalidate = 60;

export default async function BeritaPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const { type } = await searchParams;
  const data = await getLandingPageData();

  const validTypes = ["berita", "pengumuman", "prestasi", "agenda"];
  const activeType = type && validTypes.includes(type) ? type : "all";

  const items =
    activeType === "all"
      ? data.newsEvents
      : data.newsEvents.filter((n) => n.type === activeType);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9FC]">
      <SiteHeader settings={data.settings} activePath="/berita" />
      <main className="flex-1 py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="space-y-3">
            <span className="inline-block px-3 py-1 rounded-full bg-[#133B6B] text-white text-xs font-bold uppercase tracking-wider">
              Berita, Prestasi & Agenda Akademik
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#133B6B]">
              Kabar & Kalender Kegiatan Sekolah
            </h1>
            <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
              Informasi resmi pengumuman sekolah, pencapaian prestasi siswa, dan
              jadwal agenda akademik terbaru.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { id: "all", label: "Semua" },
              { id: "berita", label: "Berita" },
              { id: "pengumuman", label: "Pengumuman" },
              { id: "prestasi", label: "Prestasi" },
              { id: "agenda", label: "Agenda Akademik" },
            ].map((tab) => (
              <Link
                key={tab.id}
                href={tab.id === "all" ? "/berita" : `/berita?type=${tab.id}`}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors ${
                  activeType === tab.id
                    ? "bg-[#133B6B] text-white"
                    : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                }`}
              >
                {tab.label}
              </Link>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item) => (
              <article
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden flex flex-col"
              >
                <div className="relative h-52 bg-slate-100">
                  <Image
                    src={item.image_url || "/images/hero-students.jpg"}
                    alt={item.title}
                    fill
                    className="object-cover"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#133B6B] text-white text-[11px] font-bold uppercase">
                    {item.type}
                  </span>
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mb-2">
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays className="w-3.5 h-3.5 text-[#E09112]" />
                      {new Date(item.event_date).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </span>
                    {item.location && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#133B6B]" />
                        {item.location}
                      </span>
                    )}
                  </div>
                  <h2 className="font-bold text-lg text-[#133B6B] leading-snug">
                    {item.title}
                  </h2>
                  <p className="text-sm text-slate-600 mt-2 flex-1">
                    {item.excerpt}
                  </p>
                  <Link
                    href={`/berita/${item.slug}`}
                    className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-[#133B6B] hover:text-[#E09112]"
                  >
                    <span>Baca Selengkapnya</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </main>
      <SiteFooter settings={data.settings} />
    </div>
  );
}
