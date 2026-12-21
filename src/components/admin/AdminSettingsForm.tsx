"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Save, Trash2, Upload } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { schoolSettingsSchema } from "@/lib/validators/schemas";
import { revalidateSchoolPages } from "@/app/admin/actions";
import { SchoolLogo } from "@/components/ui/SchoolLogo";
import type { SchoolLevel, SchoolSettings } from "@/types/database";

export function AdminSettingsForm({
  initialSettings,
  isDemoMode,
  onSettingsSaved,
}: {
  initialSettings: SchoolSettings;
  isDemoMode: boolean;
  onSettingsSaved?: (updated: SchoolSettings) => void;
}) {
  const [form, setForm] = useState<SchoolSettings>(initialSettings);
  const [missionText, setMissionText] = useState(
    initialSettings.mission.join("\n")
  );
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  async function handlePublicUpload(
    field: "logo_url" | "principal_photo_url" | "ppdb_brochure_url",
    file: File | undefined
  ) {
    if (!file) return;
    if (isDemoMode) {
      setToast({
        type: "err",
        text: "Mode Preview: Hubungkan Supabase di .env.local untuk mengunggah file.",
      });
      return;
    }

    setUploadingField(field);
    setToast(null);
    try {
      const supabase = createClient();
      const ext = file.name.split(".").pop()?.toLowerCase() ?? "bin";
      const path = `settings/${field}-${Date.now()}.${ext}`;
      const { error } = await supabase.storage
        .from("public-media")
        .upload(path, file, { upsert: true });
      if (error) throw error;

      const { data } = supabase.storage.from("public-media").getPublicUrl(path);
      setForm((prev) => ({ ...prev, [field]: data.publicUrl }));
      setToast({ type: "ok", text: "File berhasil diunggah ke Supabase Storage." });
    } catch (err) {
      setToast({
        type: "err",
        text: err instanceof Error ? err.message : "Gagal mengunggah file.",
      });
    } finally {
      setUploadingField(null);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setToast(null);

    const missionArr = missionText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

    const parsed = schoolSettingsSchema.safeParse({
      ...form,
      mission: missionArr,
    });

    if (!parsed.success) {
      setToast({
        type: "err",
        text: parsed.error.issues[0]?.message ?? "Periksa kembali input pengaturan.",
      });
      return;
    }

    if (isDemoMode) {
      setToast({
        type: "ok",
        text: "Mode Preview: Pengaturan tervalidasi. Hubungkan Supabase di .env.local untuk menyimpan permanen.",
      });
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("school_settings")
        .update({
          ...parsed.data,
          updated_at: new Date().toISOString(),
        })
        .eq("id", 1);

      if (error) throw error;
      await revalidateSchoolPages();
      onSettingsSaved?.({
        ...form,
        ...parsed.data,
      });
      setToast({
        type: "ok",
        text: "Pengaturan sekolah & landing page berhasil diperbarui!",
      });
    } catch (err) {
      setToast({
        type: "err",
        text: err instanceof Error ? err.message : "Gagal menyimpan pengaturan.",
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

      {/* Identitas Sekolah */}
      <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-xs space-y-4">
        <h2 className="text-lg font-extrabold text-[#133B6B]">
          Identitas & Profil Sekolah
        </h2>

        {/* Logo Sekolah Upload & Preview */}
        <div className="p-4 rounded-2xl bg-[#F7F9FC] border border-slate-200/80 flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex items-center gap-3 shrink-0">
            <SchoolLogo
              logoUrl={form.logo_url}
              schoolName={form.school_name}
              size="lg"
            />
            <div>
              <p className="text-xs font-bold text-[#133B6B]">Logo Sekolah</p>
              <p className="text-[11px] text-slate-500">
                PNG / JPG / WebP (disarankan rasio 1:1)
              </p>
            </div>
          </div>

          <div className="flex-1 flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={form.logo_url}
              onChange={(e) => setForm({ ...form, logo_url: e.target.value })}
              placeholder="URL logo sekolah atau klik Unggah Logo..."
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
            />
            <div className="flex gap-2 shrink-0">
              <label className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#133B6B] hover:bg-[#10325d] text-white text-xs font-bold cursor-pointer">
                <Upload className="w-4 h-4 text-[#F5A623]" />
                <span>
                  {uploadingField === "logo_url" ? "Mengunggah..." : "Unggah Logo"}
                </span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) =>
                    handlePublicUpload("logo_url", e.target.files?.[0])
                  }
                  className="hidden"
                />
              </label>
              {form.logo_url && (
                <button
                  type="button"
                  onClick={() => setForm({ ...form, logo_url: "" })}
                  title="Kembalikan ke ikon default"
                  className="inline-flex items-center justify-center px-3 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-red-50 text-red-600 text-xs font-bold cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-[#133B6B] mb-1">
              Nama Sekolah
            </label>
            <input
              type="text"
              value={form.school_name}
              onChange={(e) => setForm({ ...form, school_name: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#133B6B] mb-1">
              Jenjang Pendidikan
            </label>
            <select
              value={form.school_level}
              onChange={(e) =>
                setForm({
                  ...form,
                  school_level: e.target.value as SchoolLevel,
                })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
            >
              <option value="SD">SD</option>
              <option value="SMP">SMP</option>
              <option value="SMA">SMA</option>
              <option value="SMK">SMK</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-[#133B6B] mb-1">
              Akreditasi
            </label>
            <input
              type="text"
              value={form.accreditation}
              onChange={(e) =>
                setForm({ ...form, accreditation: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#133B6B] mb-1">
              Tahun Ajaran PPDB
            </label>
            <input
              type="text"
              value={form.academic_year}
              onChange={(e) =>
                setForm({ ...form, academic_year: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-[#133B6B] mb-1">
              Tagline Sekolah
            </label>
            <input
              type="text"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Sambutan Kepsek & Visi Misi */}
      <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-xs space-y-4">
        <h2 className="text-lg font-extrabold text-[#133B6B]">
          Sambutan Kepala Sekolah, Visi & Misi
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-[#133B6B] mb-1">
              Nama Kepala Sekolah
            </label>
            <input
              type="text"
              value={form.principal_name}
              onChange={(e) =>
                setForm({ ...form, principal_name: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#133B6B] mb-1">
              Foto Kepala Sekolah (URL atau Unggah)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={form.principal_photo_url}
                onChange={(e) =>
                  setForm({ ...form, principal_photo_url: e.target.value })
                }
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
              <label className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#EEF3FA] text-[#133B6B] text-xs font-bold cursor-pointer shrink-0">
                <Upload className="w-4 h-4" />
                <span>
                  {uploadingField === "principal_photo_url" ? "..." : "Upload"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    handlePublicUpload("principal_photo_url", e.target.files?.[0])
                  }
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#133B6B] mb-1">
            Sambutan Kepala Sekolah
          </label>
          <textarea
            rows={3}
            value={form.principal_message}
            onChange={(e) =>
              setForm({ ...form, principal_message: e.target.value })
            }
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-[#133B6B] mb-1">
              Visi Sekolah
            </label>
            <textarea
              rows={3}
              value={form.vision}
              onChange={(e) => setForm({ ...form, vision: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#133B6B] mb-1">
              Misi Sekolah (1 baris per poin)
            </label>
            <textarea
              rows={3}
              value={missionText}
              onChange={(e) => setMissionText(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#133B6B] mb-1">
            Ringkasan Kurikulum
          </label>
          <textarea
            rows={2}
            value={form.curriculum_summary}
            onChange={(e) =>
              setForm({ ...form, curriculum_summary: e.target.value })
            }
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
        </div>
      </div>

      {/* Kontak, Maps, Media Sosial & E-Learning */}
      <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-xs space-y-4">
        <h2 className="text-lg font-extrabold text-[#133B6B]">
          Kontak, Google Maps, Media Sosial & E-Learning
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-[#133B6B] mb-1">
              Alamat Lengkap Sekolah
            </label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#133B6B] mb-1">
              Nomor WhatsApp Admin (diawali 62...)
            </label>
            <input
              type="text"
              value={form.whatsapp_number}
              onChange={(e) =>
                setForm({ ...form, whatsapp_number: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#133B6B] mb-1">
              Telepon Sekolah
            </label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#133B6B] mb-1">
              Email Resmi
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#133B6B] mb-1">
              Jam Layanan
            </label>
            <input
              type="text"
              value={form.service_hours}
              onChange={(e) =>
                setForm({ ...form, service_hours: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#133B6B] mb-1">
              URL Google Maps Embed (iframe src)
            </label>
            <input
              type="url"
              value={form.maps_embed_url}
              onChange={(e) =>
                setForm({ ...form, maps_embed_url: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#133B6B] mb-1">
              Link Pin Google Maps
            </label>
            <input
              type="url"
              value={form.maps_link_url}
              onChange={(e) =>
                setForm({ ...form, maps_link_url: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#133B6B] mb-1">
              Tautan E-Learning / LMS Siswa
            </label>
            <input
              type="url"
              value={form.elearning_url}
              onChange={(e) =>
                setForm({ ...form, elearning_url: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#133B6B] mb-1">
              Label Tombol E-Learning
            </label>
            <input
              type="text"
              value={form.elearning_label}
              onChange={(e) =>
                setForm({ ...form, elearning_label: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#133B6B] mb-1">
              Instagram URL
            </label>
            <input
              type="url"
              value={form.instagram_url}
              onChange={(e) =>
                setForm({ ...form, instagram_url: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#133B6B] mb-1">
              YouTube URL
            </label>
            <input
              type="url"
              value={form.youtube_url}
              onChange={(e) => setForm({ ...form, youtube_url: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-[#133B6B] mb-1">
              File Brosur PPDB PDF (URL atau Unggah)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={form.ppdb_brochure_url}
                onChange={(e) =>
                  setForm({ ...form, ppdb_brochure_url: e.target.value })
                }
                placeholder="https://... atau upload PDF"
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
              <label className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#EEF3FA] text-[#133B6B] text-xs font-bold cursor-pointer shrink-0">
                <Upload className="w-4 h-4" />
                <span>
                  {uploadingField === "ppdb_brochure_url" ? "..." : "Upload PDF"}
                </span>
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={(e) =>
                    handlePublicUpload("ppdb_brochure_url", e.target.files?.[0])
                  }
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Statistik */}
      <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-xs space-y-4">
        <h2 className="text-lg font-extrabold text-[#133B6B]">
          Statistik Prestasi Sekolah
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-bold text-[#133B6B] mb-1">
              Tahun Pengalaman
            </label>
            <input
              type="text"
              value={form.stats.years_experience}
              onChange={(e) =>
                setForm({
                  ...form,
                  stats: { ...form.stats, years_experience: e.target.value },
                })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#133B6B] mb-1">
              Siswa Aktif
            </label>
            <input
              type="text"
              value={form.stats.active_students}
              onChange={(e) =>
                setForm({
                  ...form,
                  stats: { ...form.stats, active_students: e.target.value },
                })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#133B6B] mb-1">
              Prestasi Diraih
            </label>
            <input
              type="text"
              value={form.stats.achievements_count}
              onChange={(e) =>
                setForm({
                  ...form,
                  stats: { ...form.stats, achievements_count: e.target.value },
                })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#133B6B] mb-1">
              Guru Profesional
            </label>
            <input
              type="text"
              value={form.stats.professional_teachers}
              onChange={(e) =>
                setForm({
                  ...form,
                  stats: {
                    ...form.stats,
                    professional_teachers: e.target.value,
                  },
                })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
        </div>
      </div>

      <div className="sticky bottom-4 z-10 flex justify-end">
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
          <span>{saving ? "Menyimpan..." : "Simpan Pengaturan Sekolah"}</span>
        </button>
      </div>
    </form>
  );
}
