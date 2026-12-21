"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, MapPin } from "lucide-react";
import type { NewsEvent, NewsType } from "@/types/database";

const MONTH_ID = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agt",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

function formatDateBadge(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return { day: "--", month: "---" };
  }
  return {
    day: String(date.getDate()).padStart(2, "0"),
    month: MONTH_ID[date.getMonth()] ?? "",
  };
}

const TYPE_LABEL: Record<NewsType, string> = {
  berita: "Berita",
  pengumuman: "Pengumuman",
  prestasi: "Prestasi",
  agenda: "Agenda Akademik",
};

export function NewsEventsSection({ items }: { items: NewsEvent[] }) {
  const [filter, setFilter] = useState<"all" | NewsType>("all");

  const filtered =
    filter === "all" ? items : items.filter((n) => n.type === filter);

  const cards = filtered.slice(0, 3);
  const upcomingAgenda = items.filter((n) => n.type === "agenda").slice(0, 3);

  return (
    <section id="berita" className="py-16 lg:py-20 bg-[#F7F9FC]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header matching Section 04 */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-[#133B6B] text-white text-xs font-bold">
                04
              </span>
              <span className="text-xs font-bold uppercase tracking-widest text-[#133B6B]">
                Berita & Agenda Akademik
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#133B6B]">
              Berita dan Kegiatan Terbaru
            </h2>
          </div>

          <Link
            href="/berita"
            className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-[#133B6B] text-sm font-semibold text-[#133B6B] transition-colors"
          >
            <span>Lihat Semua Berita</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2 mb-8">
          {[
            { id: "all" as const, label: "Semua" },
            { id: "berita" as const, label: "Berita" },
            { id: "pengumuman" as const, label: "Pengumuman" },
            { id: "prestasi" as const, label: "Prestasi Siswa" },
            { id: "agenda" as const, label: "Kalender Agenda" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                filter === tab.id
                  ? "bg-[#133B6B] text-white"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* 3 News Cards matching reference image */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {cards.map((item) => {
            const { day, month } = formatDateBadge(item.event_date || item.published_at);
            return (
              <article
                key={item.id}
                className="group bg-white rounded-2xl border border-slate-200/80 shadow-card hover:shadow-card-hover overflow-hidden flex flex-col transition-all"
              >
                <div className="relative h-52 bg-slate-100">
                  <Image
                    src={item.image_url || "/images/hero-students.jpg"}
                    alt={item.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  {/* Top-left Navy Date Badge matching reference */}
                  <div className="absolute top-3.5 left-3.5 w-12 h-13 rounded-xl bg-[#133B6B] text-white flex flex-col items-center justify-center shadow-md">
                    <span className="text-base font-extrabold leading-none">
                      {day}
                    </span>
                    <span className="text-[11px] font-medium text-white/85 mt-0.5">
                      {month}
                    </span>
                  </div>
                  <span className="absolute top-3.5 right-3.5 px-2.5 py-1 rounded-full bg-white/95 text-[11px] font-bold text-[#133B6B]">
                    {TYPE_LABEL[item.type]}
                  </span>
                </div>

                <div className="p-5 flex-1 flex flex-col">
                  <h3 className="font-bold text-base sm:text-lg text-[#133B6B] leading-snug line-clamp-2">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 mt-2.5 line-clamp-2 flex-1">
                    {item.excerpt}
                  </p>
                  <Link
                    href={`/berita/${item.slug}`}
                    className="mt-4 inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#133B6B] hover:text-[#E09112] transition-colors"
                  >
                    <span>Baca Selengkapnya</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>

        {/* Academic Calendar Strip */}
        {upcomingAgenda.length > 0 && (
          <div className="mt-8 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2 text-[#133B6B]">
                <CalendarDays className="w-5 h-5 text-[#E09112]" />
                <h3 className="font-bold text-base">Kalender Agenda Akademik</h3>
              </div>
              <Link
                href="/berita?type=agenda"
                className="text-xs font-bold text-[#133B6B] hover:underline"
              >
                Lihat Jadwal Lengkap &rarr;
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {upcomingAgenda.map((ag) => {
                const { day, month } = formatDateBadge(ag.event_date);
                return (
                  <Link
                    key={ag.id}
                    href={`/berita/${ag.slug}`}
                    className="flex items-center gap-3.5 p-3.5 rounded-xl bg-[#F4F7FC] hover:bg-[#EAF1FB] transition-colors"
                  >
                    <div className="w-11 h-11 rounded-xl bg-[#133B6B] text-white flex flex-col items-center justify-center shrink-0">
                      <span className="text-sm font-extrabold leading-none">
                        {day}
                      </span>
                      <span className="text-[10px]">{month}</span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#133B6B] truncate">
                        {ag.title}
                      </p>
                      <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5 truncate">
                        <MapPin className="w-3 h-3 text-[#E09112] shrink-0" />
                        <span>{ag.location || "Lingkungan Sekolah"}</span>
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
