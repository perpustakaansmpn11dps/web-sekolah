"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Quote,
  School,
  Users,
} from "lucide-react";
import type { SchoolSettings, Testimonial } from "@/types/database";

export function StatsTestimonialsSection({
  settings,
  testimonials,
}: {
  settings: SchoolSettings;
  testimonials: Testimonial[];
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (testimonials.length <= 1 || paused) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % testimonials.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [testimonials.length, paused]);

  const current = testimonials[activeIdx % Math.max(testimonials.length, 1)];

  const metrics = [
    {
      icon: GraduationCap,
      value: settings.stats.years_experience,
      label: "Tahun Pengalaman",
    },
    {
      icon: Users,
      value: settings.stats.active_students,
      label: "Siswa Aktif",
    },
    {
      icon: Award,
      value: settings.stats.achievements_count,
      label: "Prestasi Diraih",
    },
    {
      icon: School,
      value: settings.stats.professional_teachers,
      label: "Guru Profesional",
    },
  ];

  return (
    <section
      id="testimoni"
      className="relative py-16 lg:py-20 bg-gradient-to-br from-[#164278] via-[#133B6B] to-[#0B2240] text-white overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left CTA Block matching reference image */}
          <div className="lg:col-span-4 space-y-4">
            <div className="inline-flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-white text-[#133B6B] text-xs font-bold">
                05
              </span>
              <span className="text-xs font-bold uppercase tracking-widest text-white/85">
                Prestasi & Testimoni
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight">
              Bersama Kami, Raih Masa Depan Gemilang
            </h2>

            <p className="text-sm text-white/80 leading-relaxed">
              Kami percaya setiap anak memiliki potensi luar biasa untuk menjadi
              pemimpin masa depan yang berakhlak dan berprestasi.
            </p>

            <Link
              href="/ppdb"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#F5A623] hover:bg-[#e09112] text-[#0f294a] text-sm font-extrabold shadow-lg transition-colors"
            >
              <span>Daftar Sekarang</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Center 4 Circular Outline Metrics */}
          <div className="lg:col-span-4 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-6">
            {metrics.map((m) => {
              const Icon = m.icon;
              return (
                <div
                  key={m.label}
                  className="flex flex-col items-center text-center"
                >
                  <div className="w-15 h-15 rounded-full border border-white/30 bg-white/5 flex items-center justify-center mb-2.5">
                    <Icon className="w-6 h-6 text-[#F5A623]" />
                  </div>
                  <div className="text-2xl sm:text-3xl font-extrabold">
                    {m.value}
                  </div>
                  <div className="text-xs text-white/80 mt-0.5">{m.label}</div>
                </div>
              );
            })}
          </div>

          {/* Right Testimonial Card matching reference image */}
          <div
            className="lg:col-span-4"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            {current && (
              <div className="relative bg-[#FAF8F2] text-[#0f294a] rounded-2xl p-6 sm:p-7 shadow-xl">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-full bg-[#F5A623] text-white flex items-center justify-center">
                    <Quote className="w-5 h-5" />
                  </div>
                  {testimonials.length > 1 && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        aria-label="Testimoni sebelumnya"
                        onClick={() =>
                          setActiveIdx(
                            (prev) =>
                              (prev - 1 + testimonials.length) %
                              testimonials.length
                          )
                        }
                        className="w-8 h-8 rounded-full border border-slate-200 bg-white hover:bg-[#133B6B] hover:text-white text-[#133B6B] flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        aria-label="Testimoni berikutnya"
                        onClick={() =>
                          setActiveIdx(
                            (prev) => (prev + 1) % testimonials.length
                          )
                        }
                        className="w-8 h-8 rounded-full border border-slate-200 bg-white hover:bg-[#133B6B] hover:text-white text-[#133B6B] flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>

                <p className="text-sm sm:text-base text-[#334155] leading-relaxed min-h-[78px]">
                  &ldquo;{current.quote}&rdquo;
                </p>

                <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {current.avatar_url ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={current.avatar_url}
                        alt={current.author_name}
                        className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-[#133B6B] text-[#F5A623] font-extrabold text-sm flex items-center justify-center shrink-0">
                        {current.author_name.trim().charAt(0).toUpperCase() || "T"}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-[#133B6B] truncate">
                        {current.author_name}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        {current.author_role}
                      </p>
                    </div>
                  </div>

                  {testimonials.length > 1 && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      {testimonials.map((t, idx) => (
                        <button
                          key={t.id}
                          type="button"
                          aria-label={`Testimoni ${idx + 1}`}
                          onClick={() => setActiveIdx(idx)}
                          className={`h-2 rounded-full transition-all cursor-pointer ${
                            idx === activeIdx % testimonials.length
                              ? "w-5 bg-[#133B6B]"
                              : "w-2 bg-slate-300"
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
