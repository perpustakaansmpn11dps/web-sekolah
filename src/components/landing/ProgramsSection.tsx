"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowRight, BookMarked, Calendar, UserCheck, X } from "lucide-react";
import { DynamicIcon } from "@/components/ui/DynamicIcon";
import type { BadgeColor, ProgramItem, SchoolSettings } from "@/types/database";

const BADGE_BG: Record<BadgeColor, string> = {
  blue: "bg-[#2B6CB0]",
  gold: "bg-[#E09112]",
  green: "bg-[#38A169]",
  purple: "bg-[#6B46C1]",
};

export function ProgramsSection({
  programs,
  settings,
}: {
  programs: ProgramItem[];
  settings: SchoolSettings;
}) {
  const [tab, setTab] = useState<"unggulan" | "ekstrakurikuler" | "semua">("unggulan");
  const [selected, setSelected] = useState<ProgramItem | null>(null);

  const visible =
    tab === "semua"
      ? programs
      : programs.filter((p) => p.type === tab);

  return (
    <section id="program" className="py-16 lg:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Header matching Section 03 */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="space-y-2.5 max-w-xl">
            <div className="inline-flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-[#133B6B] text-white text-xs font-bold">
                03
              </span>
              <span className="text-xs font-bold uppercase tracking-widest text-[#133B6B]">
                Program Pendidikan & Ekstrakurikuler
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#133B6B]">
              Program Pendidikan Unggulan Kami
            </h2>
          </div>

          <p className="text-sm text-[#4A5E7A] max-w-md">
            {settings.curriculum_summary}
          </p>

          <button
            type="button"
            onClick={() => setTab("semua")}
            className="self-start lg:self-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 hover:border-[#133B6B] text-sm font-semibold text-[#133B6B] transition-colors cursor-pointer"
          >
            <span>Lihat Semua Program</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2 mb-8">
          {[
            { id: "unggulan" as const, label: "Program Unggulan" },
            { id: "ekstrakurikuler" as const, label: "Ekstrakurikuler (PMR, Pramuka, Olahraga, Seni)" },
            { id: "semua" as const, label: "Semua Program" },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                tab === item.id
                  ? "bg-[#133B6B] text-white shadow-xs"
                  : "bg-[#F4F7FC] text-slate-600 hover:bg-[#E7EFFA]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* 4-Column Program Cards matching reference image */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {visible.map((prog) => (
            <div
              key={prog.id}
              className="group bg-white rounded-2xl border border-slate-200/80 shadow-card hover:shadow-card-hover transition-all overflow-hidden flex flex-col"
            >
              <div className="relative h-44 bg-slate-100">
                <Image
                  src={prog.image_url || "/images/facility-lab.jpg"}
                  alt={prog.title}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-white/90 text-[11px] font-bold text-[#133B6B] uppercase">
                  {prog.type === "ekstrakurikuler" ? "Ekskul" : "Program"}
                </span>
              </div>

              <div className="relative px-5 pb-5 pt-7 flex-1 flex flex-col">
                {/* Overlapping Circular Icon Badge */}
                <div
                  className={`absolute -top-6 left-5 w-12 h-12 rounded-full ${
                    BADGE_BG[prog.badge_color] ?? "bg-[#2B6CB0]"
                  } text-white flex items-center justify-center border-4 border-white shadow-md`}
                >
                  <DynamicIcon name={prog.icon_name} className="w-5 h-5" />
                </div>

                <h3 className="font-bold text-base sm:text-lg text-[#133B6B]">
                  {prog.title}
                </h3>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-2 flex-1">
                  {prog.summary}
                </p>

                {prog.schedule && (
                  <p className="text-[11px] font-semibold text-slate-500 mt-3 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#E09112]" />
                    {prog.schedule}
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => setSelected(prog)}
                  className="mt-4 inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#133B6B] hover:text-[#E09112] transition-colors cursor-pointer"
                >
                  <span>Selengkapnya</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Detail Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setSelected(null)}
          />
          <div className="relative w-full max-w-lg bg-white rounded-3xl overflow-hidden shadow-2xl">
            <div className="relative aspect-[16/9] bg-slate-100">
              <Image
                src={selected.image_url || "/images/facility-lab.jpg"}
                alt={selected.title}
                fill
                className="object-cover"
              />
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 text-slate-800 flex items-center justify-center shadow"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-3">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-[#EEF3FA] text-[#133B6B] text-xs font-bold uppercase">
                  {selected.type}
                </span>
              </div>
              <h3 className="text-xl font-extrabold text-[#133B6B]">
                {selected.title}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {selected.description || selected.summary}
              </p>
              <div className="pt-2 border-t border-slate-100 flex flex-wrap gap-4 text-xs text-slate-600">
                {selected.schedule && (
                  <span className="inline-flex items-center gap-1.5">
                    <BookMarked className="w-4 h-4 text-[#E09112]" />
                    Jadwal: {selected.schedule}
                  </span>
                )}
                {selected.coach_name && (
                  <span className="inline-flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4 text-[#133B6B]" />
                    Pembina: {selected.coach_name}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
