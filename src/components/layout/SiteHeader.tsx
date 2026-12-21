"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  ChevronDown,
  ExternalLink,
  GraduationCap,
  LayoutDashboard,
  Link2,
  Menu,
  MessageCircle,
  Search,
  X,
} from "lucide-react";
import { SchoolLogo } from "@/components/ui/SchoolLogo";
import type { SchoolSettings } from "@/types/database";
import type { SearchResultItem } from "@/app/api/search/route";

interface SiteHeaderProps {
  settings: SchoolSettings;
  activePath?: string;
}

const NAV_ITEMS = [
  { label: "Beranda", href: "/" },
  { label: "Tentang Kami", href: "/#sambutan" },
  { label: "Akademik", href: "/#program" },
  { label: "Fasilitas", href: "/#fasilitas" },
  { label: "PPDB", href: "/ppdb" },
  { label: "Berita", href: "/berita" },
  { label: "Galeri", href: "/galeri" },
  { label: "Kontak", href: "/#kontak" },
];

export function SiteHeader({ settings, activePath = "/" }: SiteHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [portalMenuOpen, setPortalMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [searching, setSearching] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const portalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
      if (e.key === "Escape") {
        setSearchOpen(false);
        setMobileOpen(false);
        setPortalMenuOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (portalRef.current && !portalRef.current.contains(e.target as Node)) {
        setPortalMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("mousedown", onClickOutside);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("mousedown", onClickOutside);
    };
  }, []);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [searchOpen]);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setSearching(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(trimmed)}`,
          { signal: controller.signal }
        );
        if (res.ok) {
          const data = (await res.json()) as { results: SearchResultItem[] };
          setResults(data.results ?? []);
        }
      } catch {
        // Ignore aborted requests
      } finally {
        setSearching(false);
      }
    }, 250);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const cleanWa = settings.whatsapp_number.replace(/\D/g, "");
  const waHref = `https://wa.me/${cleanWa}?text=${encodeURIComponent(
    `Halo Admin ${settings.school_name}, saya ingin bertanya informasi PPDB & sekolah.`
  )}`;

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-18 flex items-center justify-between gap-3">
          {/* Logo Brand */}
          <Link
            href="/"
            className="flex items-center gap-2.5 shrink-0 min-w-0 group"
          >
            <SchoolLogo
              logoUrl={settings.logo_url}
              schoolName={settings.school_name}
              size="md"
            />
            <div className="leading-tight min-w-0 max-w-[170px] sm:max-w-[230px]">
              <div className="font-extrabold text-sm tracking-tight text-[#133B6B] uppercase truncate">
                {settings.school_name}
              </div>
              <div className="text-[10px] sm:text-[11px] font-semibold tracking-wider text-slate-500 uppercase truncate">
                {settings.school_level} • {settings.accreditation}
              </div>
            </div>
          </Link>

          {/* Desktop Navigation — single-line, balanced spacing */}
          <nav
            aria-label="Navigasi Utama"
            className="hidden xl:flex items-center gap-4 2xl:gap-6"
          >
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.href === "/"
                  ? activePath === "/"
                  : activePath.startsWith(item.href) && !item.href.includes("#");
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`relative py-2 text-[13px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? "text-[#133B6B]"
                      : "text-slate-600 hover:text-[#133B6B]"
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute left-0 right-0 bottom-0 h-0.5 rounded-full bg-[#F5A623]" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions Cluster */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              title="Pencarian Cepat (Ctrl+K)"
              aria-label="Pencarian Cepat"
              className="inline-flex items-center justify-center gap-2 h-9 px-2.5 2xl:px-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-600 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <Search className="w-4 h-4 text-[#133B6B]" />
              <span className="hidden md:inline xl:hidden 2xl:inline">Cari</span>
              <kbd className="hidden 2xl:inline-block px-1.5 py-0.5 text-[10px] font-semibold bg-white border border-slate-200 rounded text-slate-400">
                Ctrl K
              </kbd>
            </button>

            {(settings.elearning_url ||
              (settings.portal_links && settings.portal_links.length > 0)) && (
              <div ref={portalRef} className="relative hidden md:block">
                <button
                  type="button"
                  onClick={() => setPortalMenuOpen((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-[#133B6B]/15 bg-[#F4F7FC] hover:bg-[#EAF0FA] text-[#133B6B] text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  <GraduationCap className="w-4 h-4 text-[#E09112]" />
                  <span>Portal</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${
                      portalMenuOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {portalMenuOpen && (
                  <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-slate-200 p-2 z-50 space-y-1">
                    <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Portal Guru, Wali & Siswa
                    </div>
                    {settings.portal_links?.map((portal) => (
                      <a
                        key={portal.id}
                        href={portal.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setPortalMenuOpen(false)}
                        className="flex items-start justify-between gap-2 px-3 py-2.5 rounded-xl hover:bg-[#EEF3FA] transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#133B6B] truncate">
                            {portal.label}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate">
                            {portal.category}
                          </p>
                        </div>
                        <ExternalLink className="w-3.5 h-3.5 text-[#E09112] shrink-0 mt-0.5" />
                      </a>
                    ))}
                    {settings.elearning_url && (
                      <a
                        href={settings.elearning_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setPortalMenuOpen(false)}
                        className="flex items-start justify-between gap-2 px-3 py-2.5 rounded-xl hover:bg-[#EEF3FA] transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#133B6B] truncate">
                            {settings.elearning_label}
                          </p>
                          <p className="text-[11px] text-slate-500">LMS & Siswa</p>
                        </div>
                        <ExternalLink className="w-3.5 h-3.5 text-[#E09112] shrink-0 mt-0.5" />
                      </a>
                    )}
                    <div className="pt-1 mt-1 border-t border-slate-100">
                      <Link
                        href="/portal"
                        onClick={() => setPortalMenuOpen(false)}
                        className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold text-[#133B6B] hover:bg-[#F7F9FC]"
                      >
                        <span>Lihat Semua Portal</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            )}

            <Link
              href="/admin"
              title="Dashboard Admin"
              className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
            >
              <LayoutDashboard className="w-4 h-4 text-[#133B6B]" />
              <span>Admin</span>
            </Link>

            <Link
              href="/ppdb"
              className="hidden sm:inline-flex items-center gap-2 h-9 px-4 rounded-xl bg-[#133B6B] hover:bg-[#10325d] text-white text-xs font-bold whitespace-nowrap shrink-0 shadow-xs transition-colors"
            >
              <CalendarCheck className="w-4 h-4 text-[#F5A623]" />
              <span>Daftar Sekarang</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Buka Menu"
              className="xl:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl border border-slate-200 text-[#133B6B] hover:bg-slate-100 transition-colors shrink-0 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile & Tablet Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 xl:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="fixed inset-y-0 right-0 w-full max-w-xs bg-white shadow-2xl flex flex-col">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5 min-w-0">
                <SchoolLogo
                  logoUrl={settings.logo_url}
                  schoolName={settings.school_name}
                  size="sm"
                />
                <span className="font-bold text-sm text-[#133B6B] truncate">
                  {settings.school_name}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Tutup Menu"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-1">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-semibold text-slate-700 hover:bg-[#EEF3FA] hover:text-[#133B6B]"
                >
                  <span>{item.label}</span>
                  <ArrowRight className="w-4 h-4 text-slate-400" />
                </Link>
              ))}

              <div className="pt-4 mt-4 border-t border-slate-100 space-y-2.5">
                {settings.ppdb_registration_open &&
                settings.ppdb_mode === "external" &&
                settings.ppdb_external_url ? (
                  <a
                    href={settings.ppdb_external_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setMobileOpen(false)}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#133B6B] text-white text-sm font-semibold"
                  >
                    <ExternalLink className="w-4 h-4 text-[#F5A623]" />
                    <span>{settings.ppdb_external_label}</span>
                  </a>
                ) : (
                  <Link
                    href={settings.ppdb_registration_open ? "/ppdb/portal" : "/ppdb"}
                    onClick={() => setMobileOpen(false)}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#133B6B] text-white text-sm font-semibold"
                  >
                    <CalendarCheck className="w-4 h-4 text-[#F5A623]" />
                    <span>
                      {settings.ppdb_registration_open
                        ? "Portal PPDB Online"
                        : "Informasi PPDB"}
                    </span>
                  </Link>
                )}
                <Link
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-slate-200 text-[#133B6B] text-sm font-semibold"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Admin Dashboard CMS
                </Link>
                {settings.portal_links && settings.portal_links.length > 0 && (
                  <div className="pt-2 space-y-1.5">
                    <p className="px-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Portal Guru & Layanan
                    </p>
                    {settings.portal_links.map((portal) => (
                      <a
                        key={portal.id}
                        href={portal.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-[#F7F9FC] hover:bg-[#EEF3FA] text-[#133B6B] text-xs font-bold"
                      >
                        <span className="inline-flex items-center gap-2 truncate">
                          <Link2 className="w-3.5 h-3.5 text-[#E09112] shrink-0" />
                          <span className="truncate">{portal.label}</span>
                        </span>
                        <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      </a>
                    ))}
                  </div>
                )}
                {settings.elearning_url && (
                  <a
                    href={settings.elearning_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#EEF3FA] text-[#133B6B] text-sm font-semibold"
                  >
                    <ExternalLink className="w-4 h-4 text-[#E09112]" />
                    {settings.elearning_label}
                  </a>
                )}
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-600 text-white text-sm font-semibold"
                >
                  <MessageCircle className="w-4 h-4" />
                  Chat WhatsApp Admin
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quick Search Modal */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4">
          <div
            className="fixed inset-0 bg-[#0b2240]/60 backdrop-blur-xs"
            onClick={() => setSearchOpen(false)}
          />
          <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-100">
              <Search className="w-5 h-5 text-[#133B6B] shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari pengumuman, PPDB, ekstrakurikuler, fasilitas, berita..."
                className="w-full text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="max-h-96 overflow-y-auto p-3">
              {query.trim().length < 2 ? (
                <div className="py-6 px-4 text-center space-y-3">
                  <p className="text-sm text-slate-500">
                    Ketik minimal 2 huruf untuk mencari pengumuman, program, atau fasilitas.
                  </p>
                  <div className="flex flex-wrap justify-center gap-2">
                    {["PPDB", "Olimpiade", "Pramuka", "Laboratorium", "PMR"].map(
                      (tag) => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => setQuery(tag)}
                          className="px-3 py-1.5 rounded-full bg-[#EEF3FA] hover:bg-[#133B6B] hover:text-white text-xs font-semibold text-[#133B6B] transition-colors cursor-pointer"
                        >
                          {tag}
                        </button>
                      )
                    )}
                  </div>
                </div>
              ) : searching ? (
                <div className="py-8 text-center text-sm text-slate-500">
                  Mencari informasi...
                </div>
              ) : results.length === 0 ? (
                <div className="py-8 text-center text-sm text-slate-500">
                  Tidak ditemukan hasil untuk &ldquo;{query}&rdquo;.
                </div>
              ) : (
                <ul className="space-y-1.5">
                  {results.map((item) => (
                    <li key={item.id}>
                      <Link
                        href={item.href}
                        onClick={() => setSearchOpen(false)}
                        className="flex items-start justify-between gap-3 p-3 rounded-xl hover:bg-[#EEF3FA] transition-colors"
                      >
                        <div>
                          <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#133B6B]/10 text-[#133B6B] mb-1">
                            {item.category}
                          </span>
                          <h4 className="text-sm font-bold text-[#0f294a]">
                            {item.title}
                          </h4>
                          <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                            {item.subtitle}
                          </p>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-400 shrink-0 mt-2" />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Sticky Bottom Quick Action Bar */}
      <div className="fixed bottom-0 inset-x-0 z-30 md:hidden bg-white/95 backdrop-blur-md border-t border-slate-200 px-2 py-1.5 grid grid-cols-4 gap-1 shadow-[0_-4px_20px_rgba(0,0,0,0.06)]">
        <Link
          href="/"
          className="flex flex-col items-center justify-center py-1.5 rounded-lg text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
        >
          <GraduationCap className="w-4 h-4 text-[#133B6B] mb-0.5" />
          Beranda
        </Link>
        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          className="flex flex-col items-center justify-center py-1.5 rounded-lg text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
        >
          <Search className="w-4 h-4 text-[#133B6B] mb-0.5" />
          Cari
        </button>
        <Link
          href="/ppdb"
          className="flex flex-col items-center justify-center py-1.5 rounded-lg text-[11px] font-bold bg-[#133B6B] text-white"
        >
          <CalendarCheck className="w-4 h-4 text-[#F5A623] mb-0.5" />
          PPDB
        </Link>
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center justify-center py-1.5 rounded-lg text-[11px] font-semibold text-emerald-700 hover:bg-emerald-50"
        >
          <MessageCircle className="w-4 h-4 text-emerald-600 mb-0.5" />
          WhatsApp
        </a>
      </div>
    </>
  );
}
