import { getLandingPageData } from "@/lib/data/school-queries";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { GallerySection } from "@/components/landing/GallerySection";

export const revalidate = 60;

export default async function GaleriPage() {
  const data = await getLandingPageData();

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <SiteHeader settings={data.settings} activePath="/galeri" />
      <main className="flex-1">
        <div className="bg-[#EEF3FA] py-12 border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <span className="inline-block px-3 py-1 rounded-full bg-[#133B6B] text-white text-xs font-bold uppercase tracking-wider">
              Dokumentasi Sekolah
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#133B6B] mt-3">
              Galeri Foto & Video Kegiatan
            </h1>
            <p className="text-sm sm:text-base text-slate-600 mt-2 max-w-2xl">
              Momen kegiatan belajar mengajar, praktikum laboratorium, pentas seni,
              serta aktivitas luar kelas siswa-siswi {data.settings.school_name}.
            </p>
          </div>
        </div>
        <GallerySection items={data.galleryItems} />
      </main>
      <SiteFooter settings={data.settings} />
    </div>
  );
}
