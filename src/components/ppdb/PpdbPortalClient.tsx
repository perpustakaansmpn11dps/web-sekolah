"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Eye,
  FileText,
  Loader2,
  LogOut,
  Save,
  Send,
  Trash2,
  Upload,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ppdbRegistrationSchema } from "@/lib/validators/schemas";
import type {
  DocType,
  PpdbDocument,
  PpdbRegistration,
  PpdbStatus,
  PpdbTrack,
  SchoolSettings,
} from "@/types/database";

const STATUS_BADGE: Record<PpdbStatus, { label: string; cls: string }> = {
  draft: { label: "Draft (Belum Dikirim)", cls: "bg-slate-100 text-slate-700" },
  submitted: { label: "Terkirim — Menunggu Verifikasi", cls: "bg-blue-100 text-blue-800" },
  verifying: { label: "Sedang Diverifikasi Panitia", cls: "bg-amber-100 text-amber-800" },
  accepted: { label: "Selamat! Diterima", cls: "bg-emerald-100 text-emerald-800" },
  rejected: { label: "Belum Memenuhi Syarat", cls: "bg-red-100 text-red-800" },
};

const DEFAULT_DOC_SLOTS = [
  { key: "kk", label: "Kartu Keluarga (KK)", required: true },
  { key: "akta", label: "Akta Kelahiran", required: true },
  { key: "rapor", label: "Rapor / SKL", required: true },
  { key: "foto", label: "Pas Foto 3x4", required: true },
  { key: "lainnya", label: "Sertifikat Prestasi / Lainnya", required: false },
];

export function PpdbPortalClient({
  userId,
  userEmail,
  settings,
  initialRegistration,
  initialDocuments,
}: {
  userId: string;
  userEmail: string;
  settings: SchoolSettings;
  initialRegistration: PpdbRegistration | null;
  initialDocuments: PpdbDocument[];
}) {
  const router = useRouter();
  const [reg, setReg] = useState<PpdbRegistration | null>(initialRegistration);
  const [docs, setDocs] = useState<PpdbDocument[]>(initialDocuments);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<DocType | null>(null);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [form, setForm] = useState({
    entry_track: (initialRegistration?.entry_track ?? "Reguler") as PpdbTrack,
    student_name: initialRegistration?.student_name ?? "",
    nisn: initialRegistration?.nisn ?? "",
    birth_place: initialRegistration?.birth_place ?? "",
    birth_date: initialRegistration?.birth_date ?? "",
    gender: (initialRegistration?.gender ?? "L") as "L" | "P",
    previous_school: initialRegistration?.previous_school ?? "",
    address: initialRegistration?.address ?? "",
    parent_name: initialRegistration?.parent_name ?? "",
    parent_phone: initialRegistration?.parent_phone ?? "",
    parent_email: initialRegistration?.parent_email ?? userEmail,
    visit_schedule: initialRegistration?.visit_schedule
      ? initialRegistration.visit_schedule.slice(0, 16)
      : "",
  });

  const registrationBlocked =
    !reg && (!settings.ppdb_registration_open || settings.ppdb_mode === "external");
  const isLocked =
    registrationBlocked ||
    reg?.status === "accepted" ||
    reg?.status === "rejected" ||
    reg?.status === "verifying";

  const docSlots =
    settings.ppdb_required_docs && settings.ppdb_required_docs.length > 0
      ? settings.ppdb_required_docs
      : DEFAULT_DOC_SLOTS;

  async function saveRegistration(submitNow: boolean) {
    setMessage(null);
    const parsed = ppdbRegistrationSchema.safeParse({
      ...form,
      visit_schedule: form.visit_schedule || null,
      submit_now: submitNow,
    });

    if (!parsed.success) {
      setMessage({
        type: "err",
        text: parsed.error.issues[0]?.message ?? "Periksa kembali isian formulir.",
      });
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();
      const nextStatus: PpdbStatus = submitNow
        ? "submitted"
        : reg?.status ?? "draft";

      if (reg) {
        const { data, error } = await supabase
          .from("ppdb_registrations")
          .update({
            entry_track: parsed.data.entry_track,
            student_name: parsed.data.student_name,
            nisn: parsed.data.nisn,
            birth_place: parsed.data.birth_place,
            birth_date: parsed.data.birth_date,
            gender: parsed.data.gender,
            previous_school: parsed.data.previous_school,
            address: parsed.data.address,
            parent_name: parsed.data.parent_name,
            parent_phone: parsed.data.parent_phone,
            parent_email: parsed.data.parent_email,
            visit_schedule: parsed.data.visit_schedule
              ? new Date(parsed.data.visit_schedule).toISOString()
              : null,
            status: nextStatus,
            submitted_at: submitNow
              ? reg.submitted_at ?? new Date().toISOString()
              : reg.submitted_at,
            updated_at: new Date().toISOString(),
          })
          .eq("id", reg.id)
          .select()
          .single();

        if (error) throw error;
        setReg(data as PpdbRegistration);
      } else {
        const year = new Date().getFullYear();
        const code = `PPDB-${year}-${Math.floor(1000 + Math.random() * 9000)}`;

        const { data, error } = await supabase
          .from("ppdb_registrations")
          .insert({
            user_id: userId,
            registration_code: code,
            academic_year: settings.academic_year,
            entry_track: parsed.data.entry_track,
            student_name: parsed.data.student_name,
            nisn: parsed.data.nisn,
            birth_place: parsed.data.birth_place,
            birth_date: parsed.data.birth_date,
            gender: parsed.data.gender,
            previous_school: parsed.data.previous_school,
            address: parsed.data.address,
            parent_name: parsed.data.parent_name,
            parent_phone: parsed.data.parent_phone,
            parent_email: parsed.data.parent_email,
            visit_schedule: parsed.data.visit_schedule
              ? new Date(parsed.data.visit_schedule).toISOString()
              : null,
            status: nextStatus,
            submitted_at: submitNow ? new Date().toISOString() : null,
          })
          .select()
          .single();

        if (error) throw error;
        setReg(data as PpdbRegistration);
      }

      setMessage({
        type: "ok",
        text: submitNow
          ? "Pendaftaran PPDB berhasil dikirim ke panitia! Silakan lengkapi berkas jika belum."
          : "Draft formulir PPDB berhasil disimpan.",
      });
      router.refresh();
    } catch (err) {
      setMessage({
        type: "err",
        text:
          err instanceof Error
            ? err.message
            : "Gagal menyimpan data pendaftaran.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleUploadDoc(docType: DocType, file: File | undefined) {
    if (!file) return;
    if (!reg) {
      setMessage({
        type: "err",
        text: "Simpan formulir biodata terlebih dahulu sebelum mengunggah berkas.",
      });
      return;
    }

    const allowed = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
    if (!allowed.includes(file.type)) {
      setMessage({
        type: "err",
        text: "Format berkas harus JPG, PNG, WebP, atau PDF.",
      });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setMessage({ type: "err", text: "Ukuran berkas maksimal 5 MB." });
      return;
    }

    setUploading(docType);
    setMessage(null);

    try {
      const supabase = createClient();
      const ext = file.name.split(".").pop()?.toLowerCase() ?? "pdf";
      const storagePath = `${userId}/${reg.id}/${docType}-${crypto.randomUUID()}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("ppdb-documents")
        .upload(storagePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: docRow, error: dbError } = await supabase
        .from("ppdb_documents")
        .insert({
          registration_id: reg.id,
          user_id: userId,
          doc_type: docType,
          file_name: file.name,
          storage_path: storagePath,
          mime_type: file.type,
          file_size: file.size,
        })
        .select()
        .single();

      if (dbError) throw dbError;
      setDocs((prev) => [docRow as PpdbDocument, ...prev]);
      setMessage({ type: "ok", text: `Berkas ${file.name} berhasil diunggah.` });
    } catch (err) {
      setMessage({
        type: "err",
        text: err instanceof Error ? err.message : "Gagal mengunggah berkas.",
      });
    } finally {
      setUploading(null);
    }
  }

  async function handlePreviewDoc(storagePath: string) {
    const res = await fetch("/api/ppdb/signed-url", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ storagePath }),
    });
    const json = (await res.json()) as { signedUrl?: string; error?: string };
    if (json.signedUrl) {
      window.open(json.signedUrl, "_blank", "noopener,noreferrer");
    } else {
      setMessage({ type: "err", text: json.error ?? "Gagal membuka berkas." });
    }
  }

  async function handleDeleteDoc(doc: PpdbDocument) {
    const supabase = createClient();
    await supabase.storage.from("ppdb-documents").remove([doc.storage_path]);
    await supabase.from("ppdb_documents").delete().eq("id", doc.id);
    setDocs((prev) => prev.filter((d) => d.id !== doc.id));
  }

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  const badge = reg ? STATUS_BADGE[reg.status] : STATUS_BADGE.draft;

  return (
    <div className="space-y-6">
      {/* Top Status Banner */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`px-3 py-1 rounded-full text-xs font-bold ${badge.cls}`}>
              {badge.label}
            </span>
            {reg && (
              <span className="px-3 py-1 rounded-full bg-[#EEF3FA] text-[#133B6B] text-xs font-extrabold">
                No. Reg: {reg.registration_code}
              </span>
            )}
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#133B6B]">
            Portal Pendaftaran PPDB Online
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Akun aktif: {userEmail} • Tahun Ajaran {settings.academic_year}
          </p>
          {reg?.admin_notes && (
            <p className="text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 mt-2">
              Catatan Panitia: {reg.admin_notes}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          className="self-start sm:self-center inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          Keluar
        </button>
      </div>

      {registrationBlocked && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-sm text-amber-900 space-y-2">
          <p className="font-bold">
            {settings.ppdb_mode === "external"
              ? "Pendaftaran PPDB Dialihkan ke Portal Daerah"
              : "Pendaftaran PPDB Baru Sedang Ditutup"}
          </p>
          <p className="text-xs leading-relaxed">
            {settings.ppdb_mode === "external"
              ? "Pendaftaran peserta didik baru dilakukan melalui link resmi PPDB daerah."
              : settings.ppdb_closed_message}
          </p>
          {settings.ppdb_mode === "external" && settings.ppdb_external_url && (
            <a
              href={settings.ppdb_external_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#133B6B] text-white text-xs font-bold"
            >
              {settings.ppdb_external_label}
            </a>
          )}
        </div>
      )}

      {message && (
        <div
          className={`p-4 rounded-2xl text-sm flex items-center gap-2 ${
            message.type === "ok"
              ? "bg-emerald-50 border border-emerald-200 text-emerald-800"
              : "bg-red-50 border border-red-200 text-red-800"
          }`}
        >
          {message.type === "ok" && <CheckCircle2 className="w-4 h-4 shrink-0" />}
          <span>{message.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Biodata Form */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-card space-y-5">
          <h2 className="text-lg font-extrabold text-[#133B6B]">
            1. Formulir Biodata Calon Siswa
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#133B6B] mb-1">
                Jalur Pendaftaran *
              </label>
              <select
                disabled={isLocked}
                value={form.entry_track}
                onChange={(e) =>
                  setForm({ ...form, entry_track: e.target.value as PpdbTrack })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option value="Reguler">Reguler</option>
                <option value="Prestasi">Prestasi</option>
                <option value="Afirmasi">Afirmasi</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#133B6B] mb-1">
                NISN (Jika Ada)
              </label>
              <input
                type="text"
                disabled={isLocked}
                value={form.nisn}
                onChange={(e) => setForm({ ...form, nisn: e.target.value })}
                placeholder="Nomor Induk Siswa Nasional"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#133B6B] mb-1">
                Nama Lengkap Calon Siswa *
              </label>
              <input
                type="text"
                disabled={isLocked}
                value={form.student_name}
                onChange={(e) => setForm({ ...form, student_name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#133B6B] mb-1">
                Jenis Kelamin *
              </label>
              <select
                disabled={isLocked}
                value={form.gender}
                onChange={(e) =>
                  setForm({ ...form, gender: e.target.value as "L" | "P" })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option value="L">Laki-laki</option>
                <option value="P">Perempuan</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#133B6B] mb-1">
                Tempat Lahir *
              </label>
              <input
                type="text"
                disabled={isLocked}
                value={form.birth_place}
                onChange={(e) => setForm({ ...form, birth_place: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#133B6B] mb-1">
                Tanggal Lahir *
              </label>
              <input
                type="date"
                disabled={isLocked}
                value={form.birth_date}
                onChange={(e) => setForm({ ...form, birth_date: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#133B6B] mb-1">
              Asal Sekolah Sebelumnya *
            </label>
            <input
              type="text"
              disabled={isLocked}
              value={form.previous_school}
              onChange={(e) => setForm({ ...form, previous_school: e.target.value })}
              placeholder="Contoh: SMP Negeri 1 Jakarta"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#133B6B] mb-1">
              Alamat Lengkap *
            </label>
            <textarea
              rows={2}
              disabled={isLocked}
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#133B6B] mb-1">
                Nama Orang Tua / Wali *
              </label>
              <input
                type="text"
                disabled={isLocked}
                value={form.parent_name}
                onChange={(e) => setForm({ ...form, parent_name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#133B6B] mb-1">
                No. HP / WhatsApp Orang Tua *
              </label>
              <input
                type="tel"
                disabled={isLocked}
                value={form.parent_phone}
                onChange={(e) => setForm({ ...form, parent_phone: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#133B6B] mb-1">
                Email Orang Tua
              </label>
              <input
                type="email"
                disabled={isLocked}
                value={form.parent_email}
                onChange={(e) => setForm({ ...form, parent_email: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#133B6B] mb-1">
                Jadwal Kunjungan Sekolah (Opsional)
              </label>
              <input
                type="datetime-local"
                disabled={isLocked}
                value={form.visit_schedule}
                onChange={(e) =>
                  setForm({ ...form, visit_schedule: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>

          {!isLocked && (
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="button"
                disabled={saving}
                onClick={() => saveRegistration(false)}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-[#133B6B] text-[#133B6B] hover:bg-[#EEF3FA] text-sm font-bold cursor-pointer"
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                Simpan Draft
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => saveRegistration(true)}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#133B6B] hover:bg-[#10325d] text-white text-sm font-bold cursor-pointer"
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4 text-[#F5A623]" />
                )}
                Kirim Pendaftaran Final
              </button>
            </div>
          )}
        </div>

        {/* Upload Berkas Persyaratan */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-card space-y-5">
          <div>
            <h2 className="text-lg font-extrabold text-[#133B6B]">
              2. Unggah Berkas Persyaratan
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Format PDF / JPG / PNG maksimal 5 MB. Berkas disimpan aman di
              penyimpanan privat terenkripsi.
            </p>
          </div>

          {!reg && (
            <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
              Simpan draft biodata di sebelah kiri terlebih dahulu untuk
              mengaktifkan unggah berkas.
            </div>
          )}

          <div className="space-y-3">
            {docSlots.map((item) => {
              const existing = docs.filter((d) => d.doc_type === item.key);
              return (
                <div
                  key={item.key}
                  className="p-3.5 rounded-2xl border border-slate-200 bg-[#F7F9FC] space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-[#133B6B]">
                        {item.label}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          item.required
                            ? "bg-amber-100 text-amber-800"
                            : "bg-slate-200 text-slate-600"
                        }`}
                      >
                        {item.required ? "Wajib" : "Opsional"}
                      </span>
                    </div>
                    <label
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors shrink-0 ${
                        reg && !isLocked
                          ? "bg-[#133B6B] text-white hover:bg-[#10325d] cursor-pointer"
                          : "bg-slate-200 text-slate-500 cursor-not-allowed"
                      }`}
                    >
                      {uploading === item.key ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Upload className="w-3.5 h-3.5 text-[#F5A623]" />
                      )}
                      <span>Unggah</span>
                      <input
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png,.webp"
                        disabled={!reg || isLocked || uploading !== null}
                        onChange={(e) =>
                          handleUploadDoc(item.key, e.target.files?.[0])
                        }
                        className="hidden"
                      />
                    </label>
                  </div>

                  {existing.length > 0 && (
                    <ul className="space-y-1.5">
                      {existing.map((doc) => (
                        <li
                          key={doc.id}
                          className="flex items-center justify-between gap-2 bg-white px-3 py-2 rounded-xl border border-slate-200 text-xs"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <FileText className="w-4 h-4 text-[#133B6B] shrink-0" />
                            <span className="truncate font-medium">
                              {doc.file_name}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                doc.verification_status === "valid"
                                  ? "bg-emerald-100 text-emerald-700"
                                  : doc.verification_status === "invalid"
                                  ? "bg-red-100 text-red-700"
                                  : "bg-slate-100 text-slate-600"
                              }`}
                            >
                              {doc.verification_status}
                            </span>
                            <button
                              type="button"
                              onClick={() => handlePreviewDoc(doc.storage_path)}
                              title="Lihat Berkas"
                              className="p-1 text-[#133B6B] hover:bg-slate-100 rounded cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            {!isLocked && (
                              <button
                                type="button"
                                onClick={() => handleDeleteDoc(doc)}
                                title="Hapus Berkas"
                                className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
