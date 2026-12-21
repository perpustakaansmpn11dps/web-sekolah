"use client";

import { useState } from "react";
import Image from "next/image";
import { CheckCircle2, Plus, Quote, Trash2, Upload, Edit3, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { revalidateSchoolPages } from "@/app/admin/actions";
import type {
  BadgeColor,
  Facility,
  GalleryItem,
  GalleryMediaType,
  HeroSlide,
  NewsEvent,
  NewsType,
  ProgramItem,
  ProgramType,
  Testimonial,
} from "@/types/database";

type CrudSection =
  | "slides"
  | "facilities"
  | "programs"
  | "news"
  | "gallery"
  | "testimonials";

interface Props {
  section: CrudSection;
  isDemoMode: boolean;
  initialSlides: HeroSlide[];
  initialFacilities: Facility[];
  initialPrograms: ProgramItem[];
  initialNews: NewsEvent[];
  initialGallery: GalleryItem[];
  initialTestimonials: Testimonial[];
}

function makeSlug(title: string) {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .slice(0, 80) +
    "-" +
    Math.floor(100 + Math.random() * 900)
  );
}

export function AdminCrudManager({
  section,
  isDemoMode,
  initialSlides,
  initialFacilities,
  initialPrograms,
  initialNews,
  initialGallery,
  initialTestimonials,
}: Props) {
  const [slides, setSlides] = useState(initialSlides);
  const [facilities, setFacilities] = useState(initialFacilities);
  const [programs, setPrograms] = useState(initialPrograms);
  const [news, setNews] = useState(initialNews);
  const [gallery, setGallery] = useState(initialGallery);
  const [testimonials, setTestimonials] = useState(initialTestimonials);

  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  // Unified form fields per section
  const [formState, setFormState] = useState<Record<string, string | boolean | number>>({});

  function openCreate() {
    setEditingId(null);
    if (section === "slides") {
      setFormState({
        badge_text: "PPDB 2026/2027 DIBUKA",
        title: "",
        highlight_text: "",
        subtitle: "",
        image_url: "/images/hero-students.jpg",
        cta_primary_label: "Daftar PPDB",
        cta_primary_href: "/ppdb",
        cta_secondary_label: "Jadwal Kunjungan",
        cta_secondary_href: "/ppdb#kunjungan",
        sort_order: slides.length + 1,
        is_active: true,
      });
    } else if (section === "facilities") {
      setFormState({
        name: "",
        category: "Ruang Belajar",
        description: "",
        icon_name: "BookOpen",
        image_url: "/images/campus-banner.jpg",
        is_featured: true,
        sort_order: facilities.length + 1,
        is_active: true,
      });
    } else if (section === "programs") {
      setFormState({
        type: "ekstrakurikuler",
        title: "",
        summary: "",
        description: "",
        icon_name: "GraduationCap",
        badge_color: "blue",
        image_url: "/images/facility-lab.jpg",
        schedule: "",
        coach_name: "",
        sort_order: programs.length + 1,
        is_active: true,
      });
    } else if (section === "news") {
      setFormState({
        type: "berita",
        title: "",
        excerpt: "",
        content: "",
        image_url: "/images/hero-students.jpg",
        event_date: new Date().toISOString().slice(0, 10),
        location: "Lingkungan Sekolah",
        is_published: true,
      });
    } else if (section === "gallery") {
      setFormState({
        media_type: "foto",
        title: "",
        category: "Kegiatan Belajar",
        caption: "",
        media_url: "/images/campus-banner.jpg",
        thumbnail_url: "/images/campus-banner.jpg",
        activity_date: new Date().toISOString().slice(0, 10),
        sort_order: gallery.length + 1,
        is_active: true,
      });
    } else {
      setFormState({
        author_name: "",
        author_role: "Orang Tua Siswa",
        quote: "",
        avatar_url: "",
        sort_order: testimonials.length + 1,
        is_active: true,
      });
    }
    setModalOpen(true);
  }

  function openEdit(item: Record<string, unknown>) {
    setEditingId(String(item.id));
    setFormState({ ...(item as Record<string, string | boolean | number>) });
    setModalOpen(true);
  }

  async function handleImageUpload(field: string, file: File | undefined) {
    if (!file) return;
    if (isDemoMode) {
      setToast({
        type: "err",
        text: "Mode Preview: Hubungkan Supabase di .env.local untuk upload gambar.",
      });
      return;
    }

    setUploading(true);
    try {
      const supabase = createClient();
      const ext = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
      const path = `${section}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
      const { error } = await supabase.storage
        .from("public-media")
        .upload(path, file, { upsert: true });
      if (error) throw error;
      const { data } = supabase.storage.from("public-media").getPublicUrl(path);
      setFormState((prev) => ({
        ...prev,
        [field]: data.publicUrl,
        ...(field === "media_url" && prev.media_type === "foto"
          ? { thumbnail_url: data.publicUrl }
          : {}),
      }));
    } catch (err) {
      setToast({
        type: "err",
        text: err instanceof Error ? err.message : "Upload gagal.",
      });
    } finally {
      setUploading(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setToast(null);

    if (isDemoMode) {
      setToast({
        type: "ok",
        text: "Mode Preview: Perubahan divalidasi di antarmuka. Hubungkan Supabase di .env.local untuk menyimpan permanen.",
      });
      setModalOpen(false);
      return;
    }

    const supabase = createClient();
    const tableMap: Record<CrudSection, string> = {
      slides: "hero_slides",
      facilities: "facilities",
      programs: "programs",
      news: "news_events",
      gallery: "gallery_items",
      testimonials: "testimonials",
    };

    const table = tableMap[section];
    const payload = { ...formState };
    delete payload.id;
    delete payload.created_at;

    if (section === "news" && !editingId) {
      payload.slug = makeSlug(String(payload.title ?? "berita"));
      payload.published_at = new Date().toISOString();
    }
    if (section === "news" && payload.event_date && String(payload.event_date).length === 10) {
      payload.event_date = new Date(String(payload.event_date)).toISOString();
    }

    try {
      if (editingId) {
        const { data, error } = await supabase
          .from(table)
          .update(payload)
          .eq("id", editingId)
          .select()
          .single();
        if (error) throw error;
        updateLocalList(data, true);
      } else {
        const { data, error } = await supabase
          .from(table)
          .insert(payload)
          .select()
          .single();
        if (error) throw error;
        updateLocalList(data, false);
      }

      await revalidateSchoolPages();
      setToast({ type: "ok", text: "Konten berhasil disimpan & dipublikasikan." });
      setModalOpen(false);
    } catch (err) {
      setToast({
        type: "err",
        text: err instanceof Error ? err.message : "Gagal menyimpan data.",
      });
    }
  }

  function updateLocalList(row: unknown, isEdit: boolean) {
    if (section === "slides") {
      const r = row as HeroSlide;
      setSlides((prev) =>
        isEdit ? prev.map((x) => (x.id === r.id ? r : x)) : [...prev, r]
      );
    } else if (section === "facilities") {
      const r = row as Facility;
      setFacilities((prev) =>
        isEdit ? prev.map((x) => (x.id === r.id ? r : x)) : [...prev, r]
      );
    } else if (section === "programs") {
      const r = row as ProgramItem;
      setPrograms((prev) =>
        isEdit ? prev.map((x) => (x.id === r.id ? r : x)) : [...prev, r]
      );
    } else if (section === "news") {
      const r = row as NewsEvent;
      setNews((prev) =>
        isEdit ? prev.map((x) => (x.id === r.id ? r : x)) : [r, ...prev]
      );
    } else if (section === "gallery") {
      const r = row as GalleryItem;
      setGallery((prev) =>
        isEdit ? prev.map((x) => (x.id === r.id ? r : x)) : [r, ...prev]
      );
    } else {
      const r = row as Testimonial;
      setTestimonials((prev) =>
        isEdit ? prev.map((x) => (x.id === r.id ? r : x)) : [...prev, r]
      );
    }
  }

  async function handleDelete(id: string) {
    if (isDemoMode) {
      setToast({
        type: "err",
        text: "Mode Preview: Hubungkan Supabase di .env.local untuk menghapus data.",
      });
      return;
    }

    const tableMap: Record<CrudSection, string> = {
      slides: "hero_slides",
      facilities: "facilities",
      programs: "programs",
      news: "news_events",
      gallery: "gallery_items",
      testimonials: "testimonials",
    };

    const supabase = createClient();
    const { error } = await supabase.from(tableMap[section]).delete().eq("id", id);
    if (!error) {
      if (section === "slides") setSlides((p) => p.filter((x) => x.id !== id));
      if (section === "facilities") setFacilities((p) => p.filter((x) => x.id !== id));
      if (section === "programs") setPrograms((p) => p.filter((x) => x.id !== id));
      if (section === "news") setNews((p) => p.filter((x) => x.id !== id));
      if (section === "gallery") setGallery((p) => p.filter((x) => x.id !== id));
      if (section === "testimonials") setTestimonials((p) => p.filter((x) => x.id !== id));
      await revalidateSchoolPages();
      setToast({ type: "ok", text: "Item berhasil dihapus." });
    }
  }

  const titles: Record<CrudSection, string> = {
    slides: "Hero Slider Halaman Depan",
    facilities: "Sarana & Prasarana Sekolah",
    programs: "Program Unggulan & Ekstrakurikuler",
    news: "Berita, Pengumuman, Prestasi & Agenda",
    gallery: "Galeri Foto & Video Kegiatan",
    testimonials: "Testimoni Orang Tua, Siswa & Alumni",
  };

  return (
    <div className="space-y-5">
      {toast && (
        <div
          className={`p-3.5 rounded-2xl text-sm flex items-center gap-2 ${
            toast.type === "ok"
              ? "bg-emerald-50 border border-emerald-200 text-emerald-800"
              : "bg-red-50 border border-red-200 text-red-800"
          }`}
        >
          {toast.type === "ok" && <CheckCircle2 className="w-4 h-4 shrink-0" />}
          <span>{toast.text}</span>
        </div>
      )}

      <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-[#133B6B]">
              {titles[section]}
            </h2>
            <p className="text-xs text-slate-500">
              Tambah, edit, atau hapus item yang tampil di halaman depan sekolah
            </p>
          </div>
          <button
            type="button"
            onClick={openCreate}
            className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#133B6B] hover:bg-[#10325d] text-white text-xs sm:text-sm font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#F5A623]" />
            <span>Tambah Baru</span>
          </button>
        </div>

        {/* Cards List (Responsive Mobile + Laptop) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {section === "slides" &&
            slides.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl border border-slate-200 bg-[#F7F9FC] flex gap-4 items-center"
              >
                <div className="relative w-20 h-16 rounded-xl overflow-hidden bg-slate-200 shrink-0">
                  <Image src={item.image_url} alt={item.title} fill className="object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] font-bold text-[#E09112] truncate">
                    {item.badge_text}
                  </p>
                  <p className="font-bold text-sm text-[#133B6B] truncate">
                    {item.title} {item.highlight_text}
                  </p>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEdit(item as unknown as Record<string, unknown>)}
                    className="p-2 rounded-lg bg-white border border-slate-200 text-[#133B6B] cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="p-2 rounded-lg bg-white border border-slate-200 text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}

          {section === "facilities" &&
            facilities.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl border border-slate-200 bg-[#F7F9FC] flex gap-4 items-center"
              >
                <div className="relative w-20 h-16 rounded-xl overflow-hidden bg-slate-200 shrink-0">
                  <Image src={item.image_url} alt={item.name} fill className="object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] font-bold text-[#E09112]">{item.category}</p>
                  <p className="font-bold text-sm text-[#133B6B] truncate">{item.name}</p>
                  <p className="text-xs text-slate-500 truncate">{item.description}</p>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEdit(item as unknown as Record<string, unknown>)}
                    className="p-2 rounded-lg bg-white border border-slate-200 text-[#133B6B] cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="p-2 rounded-lg bg-white border border-slate-200 text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}

          {section === "programs" &&
            programs.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl border border-slate-200 bg-[#F7F9FC] flex gap-4 items-center"
              >
                <div className="relative w-20 h-16 rounded-xl overflow-hidden bg-slate-200 shrink-0">
                  <Image src={item.image_url || "/images/facility-lab.jpg"} alt={item.title} fill className="object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] font-bold uppercase text-[#E09112]">
                    {item.type}
                  </p>
                  <p className="font-bold text-sm text-[#133B6B] truncate">{item.title}</p>
                  <p className="text-xs text-slate-500 truncate">{item.summary}</p>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEdit(item as unknown as Record<string, unknown>)}
                    className="p-2 rounded-lg bg-white border border-slate-200 text-[#133B6B] cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="p-2 rounded-lg bg-white border border-slate-200 text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}

          {section === "news" &&
            news.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl border border-slate-200 bg-[#F7F9FC] flex gap-4 items-center"
              >
                <div className="relative w-20 h-16 rounded-xl overflow-hidden bg-slate-200 shrink-0">
                  <Image src={item.image_url || "/images/hero-students.jpg"} alt={item.title} fill className="object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] font-bold uppercase text-[#E09112]">
                    {item.type} • {item.event_date.slice(0, 10)}
                  </p>
                  <p className="font-bold text-sm text-[#133B6B] truncate">{item.title}</p>
                  <p className="text-xs text-slate-500 truncate">{item.excerpt}</p>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEdit(item as unknown as Record<string, unknown>)}
                    className="p-2 rounded-lg bg-white border border-slate-200 text-[#133B6B] cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="p-2 rounded-lg bg-white border border-slate-200 text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}

          {section === "gallery" &&
            gallery.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl border border-slate-200 bg-[#F7F9FC] flex gap-4 items-center"
              >
                <div className="relative w-20 h-16 rounded-xl overflow-hidden bg-slate-200 shrink-0">
                  <Image
                    src={item.thumbnail_url || item.media_url}
                    alt={item.title}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] font-bold uppercase text-[#E09112]">
                    {item.media_type} • {item.category}
                  </p>
                  <p className="font-bold text-sm text-[#133B6B] truncate">{item.title}</p>
                  <p className="text-xs text-slate-500 truncate">{item.activity_date}</p>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEdit(item as unknown as Record<string, unknown>)}
                    className="p-2 rounded-lg bg-white border border-slate-200 text-[#133B6B] cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="p-2 rounded-lg bg-white border border-slate-200 text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}

          {section === "testimonials" &&
            testimonials.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl border border-slate-200 bg-[#F7F9FC] flex gap-4 items-center"
              >
                <div className="w-12 h-12 rounded-full bg-[#133B6B] text-[#F5A623] flex items-center justify-center shrink-0 overflow-hidden">
                  {item.avatar_url ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={item.avatar_url}
                      alt={item.author_name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Quote className="w-5 h-5" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] font-bold text-[#E09112] truncate">
                    {item.author_role}
                  </p>
                  <p className="font-bold text-sm text-[#133B6B] truncate">
                    {item.author_name}
                  </p>
                  <p className="text-xs text-slate-500 line-clamp-1">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEdit(item as unknown as Record<string, unknown>)}
                    className="p-2 rounded-lg bg-white border border-slate-200 text-[#133B6B] cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="p-2 rounded-lg bg-white border border-slate-200 text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
        </div>
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-950/60" onClick={() => setModalOpen(false)} />
          <form
            onSubmit={handleSave}
            className="relative w-full max-w-xl max-h-[90vh] bg-white rounded-3xl shadow-2xl flex flex-col overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-extrabold text-lg text-[#133B6B]">
                {editingId ? "Edit Item" : "Tambah Item Baru"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-y-auto p-6 space-y-4 text-sm">
              {section === "slides" && (
                <>
                  <InputField
                    label="Badge Atas"
                    value={String(formState.badge_text ?? "")}
                    onChange={(v) => setFormState({ ...formState, badge_text: v })}
                  />
                  <InputField
                    label="Judul Utama"
                    value={String(formState.title ?? "")}
                    onChange={(v) => setFormState({ ...formState, title: v })}
                    required
                  />
                  <InputField
                    label="Teks Sorotan Emas"
                    value={String(formState.highlight_text ?? "")}
                    onChange={(v) => setFormState({ ...formState, highlight_text: v })}
                  />
                  <TextAreaField
                    label="Subjudul"
                    value={String(formState.subtitle ?? "")}
                    onChange={(v) => setFormState({ ...formState, subtitle: v })}
                  />
                  <ImageUploadField
                    label="Gambar Slide"
                    value={String(formState.image_url ?? "")}
                    uploading={uploading}
                    onChange={(v) => setFormState({ ...formState, image_url: v })}
                    onUpload={(f) => handleImageUpload("image_url", f)}
                  />
                </>
              )}

              {section === "facilities" && (
                <>
                  <InputField
                    label="Nama Fasilitas"
                    value={String(formState.name ?? "")}
                    onChange={(v) => setFormState({ ...formState, name: v })}
                    required
                  />
                  <InputField
                    label="Kategori"
                    value={String(formState.category ?? "")}
                    onChange={(v) => setFormState({ ...formState, category: v })}
                    required
                  />
                  <TextAreaField
                    label="Deskripsi"
                    value={String(formState.description ?? "")}
                    onChange={(v) => setFormState({ ...formState, description: v })}
                  />
                  <ImageUploadField
                    label="Foto Fasilitas"
                    value={String(formState.image_url ?? "")}
                    uploading={uploading}
                    onChange={(v) => setFormState({ ...formState, image_url: v })}
                    onUpload={(f) => handleImageUpload("image_url", f)}
                  />
                </>
              )}

              {section === "programs" && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-[#133B6B] mb-1">
                      Tipe Program
                    </label>
                    <select
                      value={String(formState.type ?? "unggulan") as ProgramType}
                      onChange={(e) => setFormState({ ...formState, type: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white"
                    >
                      <option value="unggulan">Program Unggulan</option>
                      <option value="ekstrakurikuler">Ekstrakurikuler</option>
                      <option value="kurikulum">Kurikulum</option>
                    </select>
                  </div>
                  <InputField
                    label="Judul Program / Ekskul"
                    value={String(formState.title ?? "")}
                    onChange={(v) => setFormState({ ...formState, title: v })}
                    required
                  />
                  <TextAreaField
                    label="Ringkasan"
                    value={String(formState.summary ?? "")}
                    onChange={(v) => setFormState({ ...formState, summary: v })}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <InputField
                      label="Jadwal"
                      value={String(formState.schedule ?? "")}
                      onChange={(v) => setFormState({ ...formState, schedule: v })}
                    />
                    <div>
                      <label className="block text-xs font-bold text-[#133B6B] mb-1">
                        Warna Badge Ikon
                      </label>
                      <select
                        value={String(formState.badge_color ?? "blue") as BadgeColor}
                        onChange={(e) =>
                          setFormState({ ...formState, badge_color: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white"
                      >
                        <option value="blue">Biru</option>
                        <option value="gold">Emas</option>
                        <option value="green">Hijau</option>
                        <option value="purple">Ungu</option>
                      </select>
                    </div>
                  </div>
                  <ImageUploadField
                    label="Foto Program"
                    value={String(formState.image_url ?? "")}
                    uploading={uploading}
                    onChange={(v) => setFormState({ ...formState, image_url: v })}
                    onUpload={(f) => handleImageUpload("image_url", f)}
                  />
                </>
              )}

              {section === "news" && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#133B6B] mb-1">
                        Kategori
                      </label>
                      <select
                        value={String(formState.type ?? "berita") as NewsType}
                        onChange={(e) => setFormState({ ...formState, type: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white"
                      >
                        <option value="berita">Berita</option>
                        <option value="pengumuman">Pengumuman</option>
                        <option value="prestasi">Prestasi</option>
                        <option value="agenda">Agenda Akademik</option>
                      </select>
                    </div>
                    <InputField
                      label="Tanggal Kegiatan"
                      type="date"
                      value={String(formState.event_date ?? "").slice(0, 10)}
                      onChange={(v) => setFormState({ ...formState, event_date: v })}
                    />
                  </div>
                  <InputField
                    label="Judul Berita / Pengumuman / Agenda"
                    value={String(formState.title ?? "")}
                    onChange={(v) => setFormState({ ...formState, title: v })}
                    required
                  />
                  <InputField
                    label="Lokasi"
                    value={String(formState.location ?? "")}
                    onChange={(v) => setFormState({ ...formState, location: v })}
                  />
                  <TextAreaField
                    label="Ringkasan Singkat"
                    value={String(formState.excerpt ?? "")}
                    onChange={(v) => setFormState({ ...formState, excerpt: v })}
                  />
                  <TextAreaField
                    label="Isi Lengkap"
                    value={String(formState.content ?? "")}
                    onChange={(v) => setFormState({ ...formState, content: v })}
                  />
                  <ImageUploadField
                    label="Foto Sampul"
                    value={String(formState.image_url ?? "")}
                    uploading={uploading}
                    onChange={(v) => setFormState({ ...formState, image_url: v })}
                    onUpload={(f) => handleImageUpload("image_url", f)}
                  />
                </>
              )}

              {section === "gallery" && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#133B6B] mb-1">
                        Tipe Media
                      </label>
                      <select
                        value={String(formState.media_type ?? "foto") as GalleryMediaType}
                        onChange={(e) =>
                          setFormState({ ...formState, media_type: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white"
                      >
                        <option value="foto">Foto</option>
                        <option value="video">Video (YouTube URL)</option>
                      </select>
                    </div>
                    <InputField
                      label="Tanggal Aktivitas"
                      type="date"
                      value={String(formState.activity_date ?? "").slice(0, 10)}
                      onChange={(v) => setFormState({ ...formState, activity_date: v })}
                    />
                  </div>
                  <InputField
                    label="Judul Dokumentasi"
                    value={String(formState.title ?? "")}
                    onChange={(v) => setFormState({ ...formState, title: v })}
                    required
                  />
                  <InputField
                    label="Kategori (Pentas Seni, KBM, Luar Kelas)"
                    value={String(formState.category ?? "")}
                    onChange={(v) => setFormState({ ...formState, category: v })}
                  />
                  <ImageUploadField
                    label={
                      formState.media_type === "video"
                        ? "URL Video YouTube"
                        : "URL / Upload Foto"
                    }
                    value={String(formState.media_url ?? "")}
                    uploading={uploading}
                    onChange={(v) => setFormState({ ...formState, media_url: v })}
                    onUpload={(f) => handleImageUpload("media_url", f)}
                  />
                  {formState.media_type === "video" && (
                    <ImageUploadField
                      label="Thumbnail Video"
                      value={String(formState.thumbnail_url ?? "")}
                      uploading={uploading}
                      onChange={(v) => setFormState({ ...formState, thumbnail_url: v })}
                      onUpload={(f) => handleImageUpload("thumbnail_url", f)}
                    />
                  )}
                </>
              )}

              {section === "testimonials" && (
                <>
                  <InputField
                    label="Nama Pemberi Testimoni"
                    value={String(formState.author_name ?? "")}
                    onChange={(v) => setFormState({ ...formState, author_name: v })}
                    required
                  />
                  <InputField
                    label="Peran / Keterangan (mis. Orang Tua Siswa Kelas VIII, Alumni 2024)"
                    value={String(formState.author_role ?? "")}
                    onChange={(v) => setFormState({ ...formState, author_role: v })}
                    required
                  />
                  <TextAreaField
                    label="Kutipan Testimoni"
                    value={String(formState.quote ?? "")}
                    onChange={(v) => setFormState({ ...formState, quote: v })}
                  />
                  <ImageUploadField
                    label="Foto Profil (Opsional)"
                    value={String(formState.avatar_url ?? "")}
                    uploading={uploading}
                    onChange={(v) => setFormState({ ...formState, avatar_url: v })}
                    onUpload={(f) => handleImageUpload("avatar_url", f)}
                  />
                  <InputField
                    label="Urutan Tampil"
                    type="number"
                    value={String(formState.sort_order ?? 1)}
                    onChange={(v) =>
                      setFormState({ ...formState, sort_order: Number(v) || 1 })
                    }
                  />
                </>
              )}
            </div>

            <div className="px-6 py-4 border-t border-slate-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#133B6B] text-white text-xs font-bold cursor-pointer"
              >
                Simpan Perubahan
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function InputField({
  label,
  value,
  onChange,
  type = "text",
  required = false,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="block text-xs font-bold text-[#133B6B] mb-1">
        {label}
      </label>
      <input
        type={type}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
      />
    </div>
  );
}

function TextAreaField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <label className="block text-xs font-bold text-[#133B6B] mb-1">
        {label}
      </label>
      <textarea
        rows={3}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
      />
    </div>
  );
}

function ImageUploadField({
  label,
  value,
  uploading,
  onChange,
  onUpload,
}: {
  label: string;
  value: string;
  uploading: boolean;
  onChange: (v: string) => void;
  onUpload: (f: File | undefined) => void;
}) {
  return (
    <div>
      <label className="block text-xs font-bold text-[#133B6B] mb-1">
        {label}
      </label>
      <div className="flex gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
        />
        <label className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#EEF3FA] text-[#133B6B] text-xs font-bold cursor-pointer shrink-0">
          <Upload className="w-4 h-4" />
          <span>{uploading ? "..." : "Upload"}</span>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => onUpload(e.target.files?.[0])}
            className="hidden"
          />
        </label>
      </div>
    </div>
  );
}
