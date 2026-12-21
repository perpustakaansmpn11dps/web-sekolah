"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ExternalLink,
  Link2,
  Loader2,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { portalLinksSchema } from "@/lib/validators/schemas";
import { revalidateSchoolPages } from "@/app/admin/actions";
import type { SchoolPortalLink, SchoolSettings } from "@/types/database";

const CATEGORY_SUGGESTIONS = [
  "Guru & Staf",
  "Wali Kelas",
  "Akademik",
  "Siswa & Ortu",
  "Layanan Umum",
];

export function AdminPortalLinksManager({
  initialSettings,
  isDemoMode,
  onSettingsSaved,
}: {
  initialSettings: SchoolSettings;
  isDemoMode: boolean;
  onSettingsSaved?: (updated: SchoolSettings) => void;
}) {
  const [links, setLinks] = useState<SchoolPortalLink[]>(
    initialSettings.portal_links ?? []
  );
  const [elearningUrl, setElearningUrl] = useState(
    initialSettings.elearning_url ?? ""
  );
  const [elearningLabel, setElearningLabel] = useState(
    initialSettings.elearning_label ?? "Portal E-Learning & LMS"
  );
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  function addLink() {
    setLinks((prev) => [
      ...prev,
      {
        id: `portal-${Date.now().toString().slice(-6)}`,
        label: "",
        category: "Guru & Staf",
        description: "",
        url: "https://",
      },
    ]);
  }

  function moveLink(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= links.length) return;
    const copy = [...links];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    setLinks(copy);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setToast(null);

    const parsed = portalLinksSchema.safeParse({
      portal_links: links.map((l) => ({
        ...l,
        id: l.id.trim() || `portal-${Date.now()}`,
        label: l.label.trim(),
        category: l.category.trim() || "Layanan",
        description: l.description.trim(),
        url: l.url.trim(),
      })),
    });

    if (!parsed.success) {
      setToast({
        type: "err",
        text: parsed.error.issues[0]?.message ?? "Periksa kembali isian tautan portal.",
      });
      return;
    }

    const trimmedElearning = elearningUrl.trim();
    if (
      trimmedElearning !== "" &&
      !trimmedElearning.startsWith("https://") &&
      !trimmedElearning.startsWith("http://") &&
      !trimmedElearning.startsWith("/")
    ) {
      setToast({
        type: "err",
        text: "URL E-Learning harus diawali https://, http://, atau /",
      });
      return;
    }

    if (isDemoMode) {
      setToast({
        type: "ok",
        text: "Mode Preview: Tautan portal guru & layanan tervalidasi.",
      });
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("school_settings")
        .update({
          elearning_url: trimmedElearning,
          elearning_label: elearningLabel.trim() || "Portal E-Learning & LMS",
          portal_links: parsed.data.portal_links,
          updated_at: new Date().toISOString(),
        })
        .eq("id", 1);

      if (error) throw error;
      await revalidateSchoolPages();
      setLinks(parsed.data.portal_links);
      onSettingsSaved?.({
        ...initialSettings,
        elearning_url: trimmedElearning,
        elearning_label: elearningLabel.trim() || "Portal E-Learning & LMS",
        portal_links: parsed.data.portal_links,
      });
      setToast({
        type: "ok",
        text: "Menu Portal Guru, Guru Wali & Layanan Eksternal berhasil disimpan!",
      });
    } catch (err) {
      setToast({
        type: "err",
        text: err instanceof Error ? err.message : "Gagal menyimpan tautan portal.",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {toast && (
        <div
          className={`p-4 rounded-2xl text-sm flex items-center gap-2 ${
            toast.type === "ok"
              ? "bg-emerald-50 border border-emerald-200 text-emerald-800"
              : "bg-red-50 border border-red-200 text-red-800"
          }`}
        >
          {toast.type === "ok" && <CheckCircle2 className="w-4 h-4 shrink-0" />}
          <span>{toast.text}</span>
        </div>
      )}

      {/* E-Learning / LMS Shortcut */}
      <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-xs space-y-4">
        <div>
          <h2 className="text-lg font-extrabold text-[#133B6B]">
            Portal E-Learning / LMS Utama
          </h2>
          <p className="text-xs text-slate-500">
            Ditampilkan di menu Portal, halaman Kontak, dan Footer. Kosongkan URL jika belum digunakan.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-[#133B6B] mb-1">
              Label Menu E-Learning
            </label>
            <input
              type="text"
              value={elearningLabel}
              onChange={(e) => setElearningLabel(e.target.value)}
              placeholder="Portal E-Learning & LMS Siswa"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#133B6B] mb-1">
              URL Website E-Learning
            </label>
            <input
              type="url"
              value={elearningUrl}
              onChange={(e) => setElearningUrl(e.target.value)}
              placeholder="https://elearning.sekolahanda.sch.id"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Custom Portal Links (Administrasi Guru, Guru Wali, E-Rapor, dll.) */}
      <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Link2 className="w-5 h-5 text-[#E09112]" />
              <h2 className="text-lg font-extrabold text-[#133B6B]">
                Tautan Portal Administrasi Guru, Guru Wali & Layanan ({links.length})
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Tambahkan link website eksternal seperti Administrasi Guru, Portal Guru Wali, E-Rapor, Absensi, atau Perpustakaan Digital.
            </p>
          </div>
          <button
            type="button"
            onClick={addLink}
            className="self-start sm:self-auto inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#133B6B] hover:bg-[#10325d] text-white text-xs sm:text-sm font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#F5A623]" />
            <span>Tambah Tautan Baru</span>
          </button>
        </div>

        {links.length === 0 ? (
          <div className="p-8 text-center rounded-2xl bg-[#F7F9FC] border border-dashed border-slate-300 text-sm text-slate-500">
            Belum ada tautan portal tambahan. Klik <strong>Tambah Tautan Baru</strong> untuk menambahkan link Administrasi Guru, Guru Wali, atau layanan lainnya.
          </div>
        ) : (
          <div className="space-y-4">
            {links.map((item, idx) => (
              <div
                key={item.id + idx}
                className="p-4 sm:p-5 rounded-2xl bg-[#F7F9FC] border border-slate-200 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-[#133B6B]">
                    Tautan #{idx + 1}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {item.url && item.url !== "https://" && (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-[11px] font-bold text-[#133B6B] hover:bg-slate-50"
                      >
                        <span>Uji Link</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveLink(idx, -1)}
                      className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 disabled:opacity-30 cursor-pointer"
                      title="Naikkan"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === links.length - 1}
                      onClick={() => moveLink(idx, 1)}
                      className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 disabled:opacity-30 cursor-pointer"
                      title="Turunkan"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setLinks((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="p-1.5 rounded-lg border border-slate-200 bg-white text-red-600 hover:bg-red-50 cursor-pointer"
                      title="Hapus"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-[#133B6B] mb-1">
                      Nama Menu / Portal *
                    </label>
                    <input
                      type="text"
                      required
                      value={item.label}
                      onChange={(e) =>
                        setLinks((prev) =>
                          prev.map((x, i) =>
                            i === idx ? { ...x, label: e.target.value } : x
                          )
                        )
                      }
                      placeholder="Contoh: Administrasi Guru"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#133B6B] mb-1">
                      Kategori *
                    </label>
                    <input
                      type="text"
                      required
                      list="portal-categories"
                      value={item.category}
                      onChange={(e) =>
                        setLinks((prev) =>
                          prev.map((x, i) =>
                            i === idx ? { ...x, category: e.target.value } : x
                          )
                        )
                      }
                      placeholder="Guru & Staf / Wali Kelas"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#133B6B] mb-1">
                      Link URL Tujuan *
                    </label>
                    <input
                      type="url"
                      required
                      value={item.url}
                      onChange={(e) =>
                        setLinks((prev) =>
                          prev.map((x, i) =>
                            i === idx ? { ...x, url: e.target.value } : x
                          )
                        )
                      }
                      placeholder="https://guru.sekolahanda.sch.id"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#133B6B] mb-1">
                    Keterangan Singkat (Opsional)
                  </label>
                  <input
                    type="text"
                    value={item.description}
                    onChange={(e) =>
                      setLinks((prev) =>
                        prev.map((x, i) =>
                          i === idx ? { ...x, description: e.target.value } : x
                        )
                      )
                    }
                    placeholder="Contoh: Akses presensi, perangkat ajar, dan pelaporan guru."
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        <datalist id="portal-categories">
          {CATEGORY_SUGGESTIONS.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#133B6B] hover:bg-[#10325d] text-white text-sm font-bold shadow-lg cursor-pointer"
        >
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4 text-[#F5A623]" />
          )}
          <span>{saving ? "Menyimpan..." : "Simpan Tautan Portal"}</span>
        </button>
      </div>
    </form>
  );
}
