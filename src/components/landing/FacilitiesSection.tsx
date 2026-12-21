"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Camera, ChevronDown, ChevronUp, X } from "lucide-react";
import { DynamicIcon } from "@/components/ui/DynamicIcon";
import type { Facility } from "@/types/database";

export function FacilitiesSection({
  facilities,
  defaultShowAll = false,
}: {
  facilities: Facility[];
  defaultShowAll?: boolean;
}) {
  const [selected, setSelected] = useState<Facility | null>(null);
  const [tourOpen, setTourOpen] = useState(false);
  const [showAllInline, setShowAllInline] = useState(defaultShowAll);
  const [activeCategory, setActiveCategory] = useState<string>("Semua");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelected(null);
        setTourOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const categories = [
    "Semua",
    ...Array.from(new Set(facilities.map((f) => f.category).filter(Boolean))),
  ];

  const featured = facilities.slice(0, 4);
  const filteredFacilities =
    activeCategory === "Semua"
      ? facilities
      : facilities.filter((f) => f.category === activeCategory);

  return (
    <section
      id="fasilitas"
      className="relative pt-16 bg-gradient-to-b from-[#F4F7FC] to-[#E8F0FA] overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Intro Column matching Section 02 of reference image */}
          <div className="lg:col-span-4 space-y-4">
            <div className="inline-flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-[#133B6B] text-white text-xs font-bold">
                02
              </span>
              <span className="text-xs font-bold uppercase tracking-widest text-[#133B6B]">
                Fasilitas Unggulan
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#133B6B] leading-tight">
              Fasilitas Modern untuk Mendukung Potensi Siswa
            </h2>

            <p className="text-sm text-[#4A5E7A] leading-relaxed">
              Lingkungan belajar yang aman, nyaman, dan modern untuk mendukung
              kegiatan belajar mengajar yang efektif serta pengembangan minat dan
              bakat siswa.
            </p>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setShowAllInline((prev) => !prev)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#133B6B] hover:bg-[#10325d] text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer"
              >
                <span>
                  {showAllInline
                    ? "Tampilkan Ringkas"
                    : `Lihat Semua Fasilitas (${facilities.length})`}
                </span>
                {showAllInline ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </button>

              <Link
                href="/fasilitas"
                className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-[#133B6B] text-sm font-semibold transition-colors"
              >
                <span>Halaman Fasilitas</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Right 4 Cards Grid (Highlight) */}
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {featured.map((fac, idx) => (
              <button
                key={fac.id}
                type="button"
                onClick={() => setSelected(fac)}
                className="text-left group bg-white rounded-2xl p-5 border border-slate-200/80 shadow-card hover:shadow-card-hover hover:-translate-y-0.5 transition-all flex flex-col cursor-pointer"
              >
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 shrink-0 ${
                    idx === 2
                      ? "bg-[#FFF5DF] text-[#E09112]"
                      : "bg-[#EEF3FA] text-[#133B6B]"
                  }`}
                >
                  <DynamicIcon name={fac.icon_name} className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-base text-[#133B6B] group-hover:text-[#1b4b87]">
                  {fac.name}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed mt-2 flex-1">
                  {fac.description}
                </p>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#133B6B] mt-3">
                  <Camera className="w-3.5 h-3.5 text-[#E09112]" />
                  Lihat Foto
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Expanded All Facilities View (shown when "Lihat Semua Fasilitas" is clicked) */}
        {showAllInline && (
          <div className="mt-10 bg-white rounded-3xl p-5 sm:p-8 border border-slate-200/90 shadow-card space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg sm:text-xl font-extrabold text-[#133B6B]">
                  Seluruh Sarana & Prasarana ({filteredFacilities.length})
                </h3>
                <p className="text-xs sm:text-sm text-slate-500">
                  Klik kartu fasilitas mana saja untuk memperbesar foto dan melihat detailnya.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                      activeCategory === cat
                        ? "bg-[#133B6B] text-white"
                        : "bg-[#F4F7FC] text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredFacilities.map((fac) => (
                <button
                  key={fac.id}
                  type="button"
                  onClick={() => setSelected(fac)}
                  className="text-left group rounded-2xl border border-slate-200 overflow-hidden bg-[#F7F9FC] hover:bg-white hover:shadow-card transition-all flex flex-col cursor-pointer"
                >
                  <div className="relative aspect-[16/10] w-full bg-slate-200">
                    <Image
                      src={fac.image_url || "/images/campus-banner.jpg"}
                      alt={fac.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-white/95 text-[11px] font-bold text-[#133B6B]">
                      {fac.category}
                    </span>
                  </div>
                  <div className="p-4 flex-1 flex flex-col">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-[#EEF3FA] text-[#133B6B] flex items-center justify-center shrink-0">
                        <DynamicIcon name={fac.icon_name} className="w-4 h-4" />
                      </div>
                      <h4 className="font-bold text-base text-[#133B6B]">
                        {fac.name}
                      </h4>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed flex-1">
                      {fac.description}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Wide Campus Panoramic Strip matching reference image */}
        <div className="mt-10 relative rounded-t-3xl overflow-hidden h-48 sm:h-64 lg:h-72 border-t-4 border-x-4 border-white shadow-lg">
          <Image
            src="/images/campus-banner.jpg"
            alt="Lingkungan Sekolah"
            fill
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0b2240]/65 via-transparent to-transparent flex items-end justify-between p-5 sm:p-7">
            <div className="text-white">
              <p className="text-xs font-bold uppercase tracking-wider text-[#F5A623]">
                Tur Virtual Sekolah
              </p>
              <p className="text-sm sm:text-lg font-bold">
                Area Belajar Asri, Aman & Ramah Anak
              </p>
            </div>
            <button
              type="button"
              onClick={() => setTourOpen(true)}
              className="px-4 py-2 rounded-xl bg-white/95 hover:bg-white text-[#133B6B] text-xs sm:text-sm font-bold shadow-md whitespace-nowrap cursor-pointer"
            >
              Tur Foto ({facilities.length})
            </button>
          </div>
        </div>
      </div>

      {/* Single Facility Photo Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs"
            onClick={() => setSelected(null)}
          />
          <div className="relative z-10 w-full max-w-lg bg-white rounded-3xl overflow-hidden shadow-2xl">
            <div className="relative aspect-[16/10] bg-slate-100">
              <Image
                src={selected.image_url || "/images/campus-banner.jpg"}
                alt={selected.name}
                fill
                className="object-cover"
              />
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Tutup"
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/95 text-slate-800 flex items-center justify-center shadow cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-2">
              <span className="inline-block text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#EEF3FA] text-[#133B6B]">
                {selected.category}
              </span>
              <h3 className="text-xl font-extrabold text-[#133B6B]">
                {selected.name}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {selected.description}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Full Facility Tour Modal */}
      {tourOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs"
            onClick={() => setTourOpen(false)}
          />
          <div className="relative z-10 w-full max-w-4xl max-h-[88vh] bg-white rounded-3xl shadow-2xl flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-extrabold text-[#133B6B]">
                  Tur Sarana & Prasarana Sekolah ({filteredFacilities.length})
                </h3>
                <p className="text-xs text-slate-500">
                  Seluruh fasilitas pendukung kegiatan belajar dan ekstrakurikuler
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTourOpen(false)}
                aria-label="Tutup Tur Foto"
                className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-6 pt-3 pb-2 border-b border-slate-100 flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer ${
                    activeCategory === cat
                      ? "bg-[#133B6B] text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="overflow-y-auto p-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {filteredFacilities.map((fac) => (
                <div
                  key={fac.id}
                  className="rounded-2xl border border-slate-200 overflow-hidden bg-white flex flex-col"
                >
                  <div className="relative aspect-[16/10] bg-slate-100">
                    <Image
                      src={fac.image_url || "/images/campus-banner.jpg"}
                      alt={fac.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="p-4 flex-1">
                    <span className="text-[11px] font-bold uppercase text-[#E09112]">
                      {fac.category}
                    </span>
                    <h4 className="font-bold text-base text-[#133B6B] mt-0.5">
                      {fac.name}
                    </h4>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      {fac.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
