"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Film, Image as ImageIcon, Play, X } from "lucide-react";
import type { GalleryItem } from "@/types/database";

function toYoutubeEmbed(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (
      parsed.hostname.includes("youtube.com") ||
      parsed.hostname.includes("youtu.be")
    ) {
      const vid =
        parsed.searchParams.get("v") ??
        (parsed.hostname.includes("youtu.be")
          ? parsed.pathname.slice(1)
          : null);
      if (vid) {
        return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(vid)}`;
      }
    }
    return null;
  } catch {
    return null;
  }
}

export function GallerySection({ items }: { items: GalleryItem[] }) {
  const [filter, setFilter] = useState<"all" | "foto" | "video">("all");
  const [activeItem, setActiveItem] = useState<GalleryItem | null>(null);

  const visible =
    filter === "all" ? items : items.filter((g) => g.media_type === filter);

  const embedUrl = activeItem ? toYoutubeEmbed(activeItem.media_url) : null;

  return (
    <section id="galeri" className="py-16 lg:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-[#133B6B] text-white text-xs font-bold">
                GALERI
              </span>
              <span className="text-xs font-bold uppercase tracking-widest text-[#133B6B]">
                Dokumentasi Kegiatan Sekolah
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#133B6B]">
              Galeri Foto & Video Aktivitas Siswa
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: "all" as const, label: "Semua" },
              { id: "foto" as const, label: "Foto" },
              { id: "video" as const, label: "Video" },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setFilter(t.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                  filter === t.id
                    ? "bg-[#133B6B] text-white"
                    : "bg-[#F4F7FC] text-slate-600 hover:bg-slate-200"
                }`}
              >
                {t.label}
              </button>
            ))}
            <Link
              href="/galeri"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-slate-200 text-xs font-bold text-[#133B6B] hover:border-[#133B6B]"
            >
              <span>Semua Galeri</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {visible.slice(0, 8).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveItem(item)}
              className="group relative rounded-2xl overflow-hidden bg-slate-100 aspect-[4/3] border border-slate-200 shadow-card text-left cursor-pointer"
            >
              <Image
                src={item.thumbnail_url || item.media_url || "/images/campus-banner.jpg"}
                alt={item.title}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                className="object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b2240]/85 via-[#0b2240]/20 to-transparent" />

              <div className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/90 text-[#133B6B] text-[10px] font-bold uppercase">
                {item.media_type === "video" ? (
                  <>
                    <Film className="w-3 h-3 text-[#E09112]" />
                    Video
                  </>
                ) : (
                  <>
                    <ImageIcon className="w-3 h-3 text-[#133B6B]" />
                    Foto
                  </>
                )}
              </div>

              {item.media_type === "video" && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-12 h-12 rounded-full bg-[#F5A623] text-[#133B6B] flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                    <Play className="w-5 h-5 fill-current ml-0.5" />
                  </div>
                </div>
              )}

              <div className="absolute bottom-3 left-3 right-3 text-white">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#F5A623]">
                  {item.category}
                </p>
                <p className="text-sm font-bold leading-snug line-clamp-2">
                  {item.title}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {activeItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs"
            onClick={() => setActiveItem(null)}
          />
          <div className="relative w-full max-w-3xl bg-white rounded-3xl overflow-hidden shadow-2xl">
            <button
              type="button"
              onClick={() => setActiveItem(null)}
              aria-label="Tutup"
              className="absolute top-3 right-3 z-10 w-10 h-10 rounded-full bg-white/90 text-slate-800 flex items-center justify-center shadow cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="relative aspect-video bg-slate-950">
              {activeItem.media_type === "video" && embedUrl ? (
                <iframe
                  src={embedUrl}
                  title={activeItem.title}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <Image
                  src={activeItem.media_url}
                  alt={activeItem.title}
                  fill
                  className="object-contain"
                />
              )}
            </div>
            <div className="p-5 sm:p-6">
              <span className="text-xs font-bold uppercase text-[#E09112]">
                {activeItem.category} • {activeItem.activity_date}
              </span>
              <h3 className="text-lg font-extrabold text-[#133B6B] mt-1">
                {activeItem.title}
              </h3>
              {activeItem.caption && (
                <p className="text-sm text-slate-600 mt-1">{activeItem.caption}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
