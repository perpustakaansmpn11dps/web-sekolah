import Image from "next/image";
import { CheckCircle2, Compass, Quote, Target } from "lucide-react";
import type { SchoolSettings } from "@/types/database";

export function PrincipalSection({ settings }: { settings: SchoolSettings }) {
  return (
    <section id="sambutan" className="py-14 lg:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Principal Portrait */}
          <div className="lg:col-span-5">
            <div className="relative rounded-3xl overflow-hidden bg-[#EEF3FA] border border-slate-200 shadow-card aspect-[4/4.3]">
              <Image
                src={settings.principal_photo_url || "/images/principal.jpg"}
                alt={settings.principal_name}
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-[#0b2240]/90 via-[#0b2240]/60 to-transparent text-white">
                <p className="text-xs font-bold uppercase tracking-wider text-[#F5A623]">
                  {settings.principal_title}
                </p>
                <p className="text-lg font-extrabold mt-0.5">
                  {settings.principal_name}
                </p>
              </div>
            </div>
          </div>

          {/* Sambutan, Visi & Misi */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-full bg-[#133B6B] text-white text-xs font-bold">
                01
              </span>
              <span className="text-xs font-bold uppercase tracking-widest text-[#133B6B]">
                Sambutan Kepala Sekolah & Visi Misi
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#133B6B] tracking-tight">
              Mewujudkan Pendidikan Berkarakter di Era Modern
            </h2>

            <div className="relative p-5 sm:p-6 rounded-2xl bg-[#F4F7FC] border border-[#E2EAF5]">
              <Quote className="w-7 h-7 text-[#F5A623] mb-2" />
              <p className="text-sm sm:text-base text-[#364A63] leading-relaxed">
                {settings.principal_message}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-xs">
                <div className="flex items-center gap-2.5 mb-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#133B6B]/10 text-[#133B6B] flex items-center justify-center">
                    <Compass className="w-4 h-4" />
                  </div>
                  <h3 className="font-bold text-base text-[#133B6B]">Visi Sekolah</h3>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {settings.vision}
                </p>
              </div>

              <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-xs">
                <div className="flex items-center gap-2.5 mb-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#F5A623]/15 text-[#E09112] flex items-center justify-center">
                    <Target className="w-4 h-4" />
                  </div>
                  <h3 className="font-bold text-base text-[#133B6B]">Misi Utama</h3>
                </div>
                <ul className="space-y-2">
                  {settings.mission.slice(0, 4).map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-xs sm:text-sm text-slate-600"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#133B6B] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
