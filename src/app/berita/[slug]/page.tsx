import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, MapPin } from "lucide-react";
import { getLandingPageData, getNewsBySlug } from "@/lib/data/school-queries";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

export const revalidate = 60;

export default async function BeritaDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [data, article] = await Promise.all([
    getLandingPageData(),
    getNewsBySlug(slug),
  ]);

  if (!article) {
    notFound();
  }

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <SiteHeader settings={data.settings} activePath="/berita" />
      <main className="flex-1 py-10 lg:py-16">
        <article className="max-w-3xl mx-auto px-4 sm:px-6 space-y-6">
          <Link
            href="/berita"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#133B6B] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Berita & Agenda
          </Link>

          <div className="space-y-3">
            <span className="inline-block px-3 py-1 rounded-full bg-[#EEF3FA] text-[#133B6B] text-xs font-bold uppercase">
              {article.type}
            </span>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-[#133B6B] leading-tight">
              {article.title}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="w-4 h-4 text-[#E09112]" />
                {new Date(article.event_date).toLocaleDateString("id-ID", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </span>
              {article.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#133B6B]" />
                  {article.location}
                </span>
              )}
            </div>
          </div>

          <div className="relative aspect-[16/9] rounded-3xl overflow-hidden bg-slate-100 border border-slate-200">
            <Image
              src={article.image_url || "/images/hero-students.jpg"}
              alt={article.title}
              fill
              priority
              className="object-cover"
            />
          </div>

          <div className="prose prose-slate max-w-none text-slate-700 leading-relaxed whitespace-pre-line">
            <p className="font-semibold text-base sm:text-lg text-[#0f294a]">
              {article.excerpt}
            </p>
            <p className="mt-4 text-sm sm:text-base">{article.content}</p>
          </div>
        </article>
      </main>
      <SiteFooter settings={data.settings} />
    </div>
  );
}
