"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Award,
  BookOpenCheck,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  HeartHandshake,
  MapPin,
  Sparkles,
  Users,
} from "lucide-react";
import type { HeroSlide, SchoolSettings } from "@/types/database";

const HERO_PILLARS = [
  {
    icon: BookOpenCheck,
    title: "Kurikulum Berkualitas",
    desc: "Pembelajaran adaptif & berbasis proyek",
  },
  {
    icon: Users,
    title: "Guru Profesional dan Inspiratif",
    desc: "Pendidik tersertifikasi & berdedikasi",
  },
  {
    icon: Award,
    title: "Prestasi Nasional & Internasional",
    desc: "Pembinaan olimpiade & bakat siswa",
  },
  {
    icon: HeartHandshake,
    title: "Karakter & Akhlak Terpuji",
    desc: "Disiplin, empati, dan kepemimpinan",
  },
];

export function HeroSection({
  slides,
  settings,
}: {
  slides: HeroSlide[];
  settings: SchoolSettings;
}) {
  const [index, setIndex] = useState(0);
  const safeSlides = slides.length > 0 ? slides : [];
  const current = safeSlides[index % Math.max(safeSlides.length, 1)];

  useEffect(() => {
    if (safeSlides.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % safeSlides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [safeSlides.length]);

  if (!current) return null;

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#EDF3FB] via-[#F5F8FD] to-white">
      {/* Decorative soft campus background accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 w-[480px] h-[480px] rounded-full bg-[#133B6B]/5 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-32 -left-24 w-[360px] h-[360px] rounded-full bg-[#F5A623]/10 blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:pt-14 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Copy & CTA */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#133B6B]/15 shadow-xs text-xs font-bold tracking-wide text-[#133B6B]">
              <Sparkles className="w-3.5 h-3.5 text-[#E09112]" />
              <span>{current.badge_text}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[46px] font-extrabold tracking-tight text-[#133B6B] leading-[1.15]">
              {current.title}{" "}
              {current.highlight_text && (
                <span className="text-[#E09112]">{current.highlight_text}</span>
              )}
            </h1>

            <p className="text-base sm:text-lg text-[#4A5E7A] leading-relaxed max-w-xl">
              {current.subtitle}
            </p>

            {/* Primary & Secondary CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <Link
                href={current.cta_primary_href || "/ppdb"}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#133B6B] hover:bg-[#10325d] text-white font-semibold text-sm sm:text-base shadow-md shadow-[#133B6B]/20 transition-all"
              >
                <GraduationCap className="w-5 h-5 text-[#F5A623]" />
                <span>{current.cta_primary_label}</span>
              </Link>

              <Link
                href={current.cta_secondary_href || "/ppdb#kunjungan"}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-white hover:bg-[#FFF9EE] text-[#133B6B] border border-[#E5ECF6] hover:border-[#F5A623] font-semibold text-sm sm:text-base shadow-xs transition-all"
              >
                <CalendarCheck className="w-5 h-5 text-[#E09112]" />
                <span>{current.cta_secondary_label}</span>
              </Link>
            </div>

            {/* Slide Controls */}
            {safeSlides.length > 1 && (
              <div className="flex items-center gap-3 pt-1">
                <button
                  type="button"
                  aria-label="Slide sebelumnya"
                  onClick={() =>
                    setIndex((prev) => (prev - 1 + safeSlides.length) % safeSlides.length)
                  }
                  className="w-9 h-9 rounded-full bg-white border border-slate-200 flex items-center justify-center text-[#133B6B] hover:bg-[#133B6B] hover:text-white transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-1.5">
                  {safeSlides.map((slide, idx) => (
                    <button
                      key={slide.id}
                      type="button"
                      aria-label={`Pilih slide ${idx + 1}`}
                      onClick={() => setIndex(idx)}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        idx === index % safeSlides.length
                          ? "w-7 bg-[#133B6B]"
                          : "w-2 bg-slate-300 hover:bg-slate-400"
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  aria-label="Slide berikutnya"
                  onClick={() => setIndex((prev) => (prev + 1) % safeSlides.length)}
                  className="w-9 h-9 rounded-full bg-white border border-slate-200 flex items-center justify-center text-[#133B6B] hover:bg-[#133B6B] hover:text-white transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Right Showcase Image */}
          <div className="lg:col-span-6">
            <div className="relative rounded-3xl overflow-hidden shadow-card border-4 border-white bg-white aspect-[4/3] sm:aspect-[16/11]">
              <Image
                src={current.image_url || "/images/hero-students.jpg"}
                alt={current.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b2240]/55 via-transparent to-transparent" />

              {/* Floating Info Badge */}
              <div className="absolute bottom-4 left-4 right-4 sm:right-auto sm:max-w-sm bg-white/95 backdrop-blur-md rounded-2xl p-3.5 shadow-lg border border-white/60 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#133B6B] text-[#F5A623] flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#133B6B] truncate">
                    {settings.school_name}
                  </p>
                  <p className="text-[11px] text-slate-600 truncate">
                    PPDB {settings.academic_year} • {settings.accreditation}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 4 Highlight Pillars matching reference image */}
        <div className="mt-10 pt-8 border-t border-slate-200/80 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {HERO_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="flex items-start gap-3 p-3 sm:p-4 rounded-2xl bg-white/80 border border-slate-100 shadow-xs"
              >
                <div className="w-10 h-10 rounded-xl bg-[#EEF3FA] text-[#133B6B] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xs sm:text-sm font-bold text-[#0f294a] leading-snug">
                    {pillar.title}
                  </h2>
                  <p className="hidden sm:block text-xs text-slate-500 mt-0.5">
                    {pillar.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
