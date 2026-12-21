import { NextResponse } from "next/server";
import { getLandingPageData } from "@/lib/data/school-queries";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { searchQuerySchema } from "@/lib/validators/schemas";

export interface SearchResultItem {
  id: string;
  category: "Berita & Agenda" | "Program & Ekskul" | "Fasilitas" | "Halaman";
  title: string;
  subtitle: string;
  href: string;
}

export async function GET(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`search:${ip}`, 40, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Terlalu banyak permintaan pencarian. Coba beberapa saat lagi." },
      { status: 429 }
    );
  }

  const { searchParams } = new URL(request.url);
  const rawQuery = searchParams.get("q") ?? "";
  const parsed = searchQuerySchema.safeParse({ q: rawQuery });

  if (!parsed.success) {
    return NextResponse.json({ results: [] });
  }

  const q = parsed.data.q.toLowerCase();
  const data = await getLandingPageData();
  const results: SearchResultItem[] = [];

  for (const item of data.newsEvents) {
    if (
      item.title.toLowerCase().includes(q) ||
      item.excerpt.toLowerCase().includes(q) ||
      item.type.toLowerCase().includes(q)
    ) {
      results.push({
        id: `news-${item.id}`,
        category: "Berita & Agenda",
        title: item.title,
        subtitle: item.excerpt,
        href: `/berita/${item.slug}`,
      });
    }
  }

  for (const prog of data.programs) {
    if (
      prog.title.toLowerCase().includes(q) ||
      prog.summary.toLowerCase().includes(q) ||
      prog.type.toLowerCase().includes(q)
    ) {
      results.push({
        id: `prog-${prog.id}`,
        category: "Program & Ekskul",
        title: prog.title,
        subtitle: prog.summary,
        href: "/#program",
      });
    }
  }

  for (const fac of data.facilities) {
    if (
      fac.name.toLowerCase().includes(q) ||
      fac.description.toLowerCase().includes(q) ||
      fac.category.toLowerCase().includes(q)
    ) {
      results.push({
        id: `fac-${fac.id}`,
        category: "Fasilitas",
        title: fac.name,
        subtitle: fac.description,
        href: "/fasilitas",
      });
    }
  }

  for (const portal of data.settings.portal_links ?? []) {
    if (
      portal.label.toLowerCase().includes(q) ||
      portal.category.toLowerCase().includes(q) ||
      portal.description.toLowerCase().includes(q)
    ) {
      results.push({
        id: `portal-${portal.id}`,
        category: "Halaman",
        title: portal.label,
        subtitle: portal.description || portal.category,
        href: "/portal",
      });
    }
  }

  const staticPages: SearchResultItem[] = [
    {
      id: "page-ppdb",
      category: "Halaman",
      title: "PPDB Online, Syarat Berkas & Alur Pendaftaran",
      subtitle: "Informasi lengkap pendaftaran peserta didik baru dan jadwal kunjungan.",
      href: "/ppdb",
    },
    {
      id: "page-portal",
      category: "Halaman",
      title: "Portal Akun Pendaftar PPDB",
      subtitle: "Login atau daftar akun untuk mengisi formulir dan mengunggah berkas PPDB.",
      href: "/ppdb/portal",
    },
    {
      id: "page-galeri",
      category: "Halaman",
      title: "Galeri Foto & Video Kegiatan Sekolah",
      subtitle: "Dokumentasi aktivitas belajar, pentas seni, dan kegiatan luar kelas.",
      href: "/galeri",
    },
    {
      id: "page-kontak",
      category: "Halaman",
      title: "Kontak, Peta Lokasi & WhatsApp Admin",
      subtitle: `${data.settings.address} • ${data.settings.service_hours}`,
      href: "/#kontak",
    },
  ];

  for (const page of staticPages) {
    if (
      page.title.toLowerCase().includes(q) ||
      page.subtitle.toLowerCase().includes(q)
    ) {
      results.push(page);
    }
  }

  return NextResponse.json({ results: results.slice(0, 12) });
}
