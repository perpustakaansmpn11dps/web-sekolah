"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Eye,
  FileCheck2,
  FileText,
  ListOrdered,
  Loader2,
  Plus,
  Save,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ppdbConfigSchema } from "@/lib/validators/schemas";
import { revalidateSchoolPages } from "@/app/admin/actions";
import type {
  DocVerificationStatus,
  PpdbDocument,
  PpdbMode,
  PpdbRegistration,
  PpdbRequiredDocItem,
  PpdbStatus,
  SchoolSettings,
  SchoolVisit,
  VisitStatus,
} from "@/types/database";

export interface RegistrationWithDocs extends PpdbRegistration {
  documents?: PpdbDocument[];
}

type PpdbSubTab = "applicants" | "visits" | "requirements";

export function AdminPpdbManager({
  initialRegistrations,
  initialVisits,
  initialSettings,
  isDemoMode,
  onSettingsSaved,
}: {
  initialRegistrations: RegistrationWithDocs[];
  initialVisits: SchoolVisit[];
  initialSettings: SchoolSettings;
  isDemoMode: boolean;
  onSettingsSaved?: (updated: SchoolSettings) => void;
}) {
  const [subTab, setSubTab] = useState<PpdbSubTab>("applicants");
  const [registrations, setRegistrations] = useState(initialRegistrations);
  const [visits, setVisits] = useState(initialVisits);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<RegistrationWithDocs | null>(null);
  const [adminNotes, setAdminNotes] = useState("");
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  // Syarat, Status & Jalur PPDB State
  const [academicYear, setAcademicYear] = useState(initialSettings.academic_year);
  const [brochureUrl, setBrochureUrl] = useState(initialSettings.ppdb_brochure_url);
  const [ppdbOpen, setPpdbOpen] = useState(initialSettings.ppdb_registration_open);
  const [ppdbClosedMessage, setPpdbClosedMessage] = useState(
    initialSettings.ppdb_closed_message
  );
  const [ppdbMode, setPpdbMode] = useState<PpdbMode>(initialSettings.ppdb_mode);
  const [ppdbExternalUrl, setPpdbExternalUrl] = useState(
    initialSettings.ppdb_external_url
  );
  const [ppdbExternalLabel, setPpdbExternalLabel] = useState(
    initialSettings.ppdb_external_label
  );
  const [requirements, setRequirements] = useState<string[]>(
    initialSettings.ppdb_requirements.length > 0
      ? initialSettings.ppdb_requirements
      : [""]
  );
  const [flowSteps, setFlowSteps] = useState<string[]>(
    initialSettings.ppdb_flow.length > 0 ? initialSettings.ppdb_flow : [""]
  );
  const [requiredDocs, setRequiredDocs] = useState<PpdbRequiredDocItem[]>(
    initialSettings.ppdb_required_docs && initialSettings.ppdb_required_docs.length > 0
      ? initialSettings.ppdb_required_docs
      : [
          { key: "kk", label: "Kartu Keluarga (KK)", required: true },
          { key: "akta", label: "Akta Kelahiran", required: true },
          { key: "rapor", label: "Rapor / SKL", required: true },
          { key: "foto", label: "Pas Foto 3x4", required: true },
          { key: "lainnya", label: "Sertifikat Prestasi / Lainnya", required: false },
        ]
  );
  const [savingConfig, setSavingConfig] = useState(false);
  const [uploadingBrochure, setUploadingBrochure] = useState(false);

  const filtered = registrations.filter((r) => {
    const q = search.toLowerCase();
    return (
      r.student_name.toLowerCase().includes(q) ||
      r.registration_code.toLowerCase().includes(q) ||
      r.previous_school.toLowerCase().includes(q)
    );
  });

  async function updatePpdbStatus(id: string, status: PpdbStatus) {
    if (isDemoMode) {
      setRegistrations((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status, admin_notes: adminNotes } : r))
      );
      setToast({ type: "ok", text: "Mode Preview: Status diperbarui di UI." });
      setSelected(null);
      return;
    }

    const supabase = createClient();
    const { error } = await supabase
      .from("ppdb_registrations")
      .update({
        status,
        admin_notes: adminNotes,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);

    if (!error) {
      setRegistrations((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status, admin_notes: adminNotes } : r))
      );
      setToast({ type: "ok", text: "Status pendaftar PPDB berhasil diperbarui." });
      setSelected(null);
    }
  }

  async function updateDocStatus(
    regId: string,
    docId: string,
    verification_status: DocVerificationStatus
  ) {
    if (isDemoMode) return;
    const supabase = createClient();
    const { error } = await supabase
      .from("ppdb_documents")
      .update({ verification_status })
      .eq("id", docId);

    if (!error) {
      setRegistrations((prev) =>
        prev.map((r) =>
          r.id === regId
            ? {
                ...r,
                documents: r.documents?.map((d) =>
                  d.id === docId ? { ...d, verification_status } : d
                ),
              }
            : r
        )
      );
      setSelected((prev) =>
        prev
          ? {
              ...prev,
              documents: prev.documents?.map((d) =>
                d.id === docId ? { ...d, verification_status } : d
              ),
            }
          : null
      );
    }
  }

  async function previewSignedDoc(storagePath: string) {
    const res = await fetch("/api/ppdb/signed-url", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ storagePath }),
    });
    const json = (await res.json()) as { signedUrl?: string };
    if (json.signedUrl) {
      window.open(json.signedUrl, "_blank", "noopener,noreferrer");
    }
  }

  async function updateVisitStatus(id: string, status: VisitStatus) {
    if (isDemoMode) {
      setVisits((prev) => prev.map((v) => (v.id === id ? { ...v, status } : v)));
      return;
    }
    const supabase = createClient();
    const { error } = await supabase
      .from("school_visits")
      .update({ status })
      .eq("id", id);
    if (!error) {
      setVisits((prev) => prev.map((v) => (v.id === id ? { ...v, status } : v)));
    }
  }

  function moveItem(
    list: string[],
    setter: (v: string[]) => void,
    index: number,
    dir: -1 | 1
  ) {
    const target = index + dir;
    if (target < 0 || target >= list.length) return;
    const copy = [...list];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    setter(copy);
  }

  async function handleBrochureUpload(file: File | undefined) {
    if (!file) return;
    if (isDemoMode) {
      setToast({
        type: "err",
        text: "Mode Preview: Hubungkan Supabase untuk mengunggah file PDF.",
      });
      return;
    }

    setUploadingBrochure(true);
    setToast(null);
    try {
      const supabase = createClient();
      const path = `settings/ppdb-brochure-${Date.now()}.pdf`;
      const { error } = await supabase.storage
        .from("public-media")
        .upload(path, file, { upsert: true });
      if (error) throw error;
      const { data } = supabase.storage.from("public-media").getPublicUrl(path);
      setBrochureUrl(data.publicUrl);
      setToast({ type: "ok", text: "Brosur PDF berhasil diunggah." });
    } catch (err) {
      setToast({
        type: "err",
        text: err instanceof Error ? err.message : "Gagal mengunggah brosur.",
      });
    } finally {
      setUploadingBrochure(false);
    }
  }

  async function handleSavePpdbConfig(e: React.FormEvent) {
    e.preventDefault();
    setToast(null);

    const cleanedReq = requirements.map((r) => r.trim()).filter(Boolean);
    const cleanedFlow = flowSteps.map((f) => f.trim()).filter(Boolean);
    const cleanedDocs = requiredDocs
      .map((d) => ({
        key:
          d.key.trim() ||
          d.label
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "_")
            .replace(/^_|_$/g, "")
            .slice(0, 30) ||
          `berkas_${Date.now()}`,
        label: d.label.trim(),
        required: d.required,
      }))
      .filter((d) => d.label.length > 0);

    const parsed = ppdbConfigSchema.safeParse({
      academic_year: academicYear,
      ppdb_brochure_url: brochureUrl,
      ppdb_registration_open: ppdbOpen,
      ppdb_closed_message: ppdbClosedMessage,
      ppdb_mode: ppdbMode,
      ppdb_external_url: ppdbExternalUrl,
      ppdb_external_label: ppdbExternalLabel,
      ppdb_requirements: cleanedReq,
      ppdb_flow: cleanedFlow,
      ppdb_required_docs: cleanedDocs,
    });

    if (!parsed.success) {
      setToast({
        type: "err",
        text: parsed.error.issues[0]?.message ?? "Periksa kembali isian syarat/alur PPDB.",
      });
      return;
    }

    if (isDemoMode) {
      setToast({
        type: "ok",
        text: "Mode Preview: Pengaturan, Syarat & Alur PPDB tervalidasi.",
      });
      return;
    }

    setSavingConfig(true);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("school_settings")
        .update({
          academic_year: parsed.data.academic_year,
          ppdb_brochure_url: parsed.data.ppdb_brochure_url,
          ppdb_registration_open: parsed.data.ppdb_registration_open,
          ppdb_closed_message: parsed.data.ppdb_closed_message,
          ppdb_mode: parsed.data.ppdb_mode,
          ppdb_external_url: parsed.data.ppdb_external_url,
          ppdb_external_label: parsed.data.ppdb_external_label,
          ppdb_requirements: parsed.data.ppdb_requirements,
          ppdb_flow: parsed.data.ppdb_flow,
          ppdb_required_docs: parsed.data.ppdb_required_docs,
          updated_at: new Date().toISOString(),
        })
        .eq("id", 1);

      if (error) throw error;
      await revalidateSchoolPages();
      setRequirements(parsed.data.ppdb_requirements);
      setFlowSteps(parsed.data.ppdb_flow);
      setRequiredDocs(parsed.data.ppdb_required_docs);
      onSettingsSaved?.({
        ...initialSettings,
        academic_year: parsed.data.academic_year,
        ppdb_brochure_url: parsed.data.ppdb_brochure_url,
        ppdb_registration_open: parsed.data.ppdb_registration_open,
        ppdb_closed_message: parsed.data.ppdb_closed_message,
        ppdb_mode: parsed.data.ppdb_mode,
        ppdb_external_url: parsed.data.ppdb_external_url,
        ppdb_external_label: parsed.data.ppdb_external_label,
        ppdb_requirements: parsed.data.ppdb_requirements,
        ppdb_flow: parsed.data.ppdb_flow,
        ppdb_required_docs: parsed.data.ppdb_required_docs,
      });
      setToast({
        type: "ok",
        text: "Pengaturan PPDB (status buka/tutup, jalur sistem, syarat & berkas) berhasil disimpan!",
      });
    } catch (err) {
      setToast({
        type: "err",
        text: err instanceof Error ? err.message : "Gagal menyimpan konfigurasi PPDB.",
      });
    } finally {
      setSavingConfig(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Sub-Tabs Navigation */}
      <div className="flex flex-wrap gap-2">
        {[
          {
            id: "applicants" as const,
            label: `Pendaftar PPDB (${registrations.length})`,
          },
          {
            id: "visits" as const,
            label: `Jadwal Kunjungan (${visits.length})`,
          },
          {
            id: "requirements" as const,
            label: "Pengaturan, Syarat & Alur PPDB",
          },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setSubTab(tab.id);
              setToast(null);
            }}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
              subTab === tab.id
                ? "bg-[#133B6B] text-white shadow-xs"
                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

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

      {/* Sub-Tab 1: Pendaftar PPDB */}
      {subTab === "applicants" && (
        <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-[#133B6B]">
                Daftar Pendaftar PPDB ({filtered.length})
              </h2>
              <p className="text-xs text-slate-500">
                Verifikasi biodata, berkas syarat, dan ubah status seleksi siswa
              </p>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama / kode PPDB..."
                className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>

          {filtered.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              Belum ada pendaftar PPDB yang masuk.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filtered.map((reg) => (
                <div
                  key={reg.id}
                  className="p-4 rounded-2xl border border-slate-200 bg-[#F7F9FC] flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-[#133B6B]">
                        {reg.registration_code} • {reg.entry_track}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase bg-white border border-slate-200 text-[#133B6B]">
                        {reg.status}
                      </span>
                    </div>
                    <h3 className="font-bold text-base text-[#0f294a]">
                      {reg.student_name}
                    </h3>
                    <p className="text-xs text-slate-600">
                      Asal: {reg.previous_school} • Wali: {reg.parent_name} (
                      {reg.parent_phone})
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-200/80">
                    <span className="text-xs text-slate-500">
                      Berkas: {reg.documents?.length ?? 0} file
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSelected(reg);
                        setAdminNotes(reg.admin_notes ?? "");
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-[#133B6B] text-white text-xs font-bold cursor-pointer"
                    >
                      Periksa & Verifikasi
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Sub-Tab 2: Jadwal Kunjungan Tamu */}
      {subTab === "visits" && (
        <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-xs space-y-4">
          <h2 className="text-lg font-extrabold text-[#133B6B]">
            Permintaan Jadwal Kunjungan Sekolah ({visits.length})
          </h2>
          {visits.length === 0 ? (
            <p className="text-sm text-slate-500 py-4 text-center">
              Belum ada pengajuan jadwal kunjungan.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {visits.map((v) => (
                <div
                  key={v.id}
                  className="p-4 rounded-2xl border border-slate-200 bg-[#F7F9FC] space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold text-sm text-[#133B6B]">
                      {v.visitor_name}
                    </p>
                    <select
                      value={v.status}
                      onChange={(e) =>
                        updateVisitStatus(v.id, e.target.value as VisitStatus)
                      }
                      className="px-2.5 py-1 rounded-lg border border-slate-300 text-xs font-bold bg-white"
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Dikonfirmasi</option>
                      <option value="completed">Selesai</option>
                      <option value="cancelled">Dibatalkan</option>
                    </select>
                  </div>
                  <p className="text-xs text-slate-600">
                    WA: {v.visitor_phone} • Tanggal: {v.preferred_date} (
                    {v.preferred_time})
                  </p>
                  {v.notes && (
                    <p className="text-xs text-slate-500 italic">{v.notes}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Sub-Tab 3: Pengaturan, Syarat Berkas & Alur Seleksi PPDB */}
      {subTab === "requirements" && (
        <form onSubmit={handleSavePpdbConfig} className="space-y-6">
          {/* Status Buka/Tutup Pembuatan Akun & Mode Sistem PPDB */}
          <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-xs space-y-5">
            <div>
              <h2 className="text-lg font-extrabold text-[#133B6B]">
                Status Pendaftaran & Sistem Jalur PPDB
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Atur apakah pembuatan akun PPDB sedang dibuka/ditutup, serta pilih menggunakan formulir bawaan atau mengarahkan ke link PPDB daerah.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* Toggle Buka / Tutup Akun PPDB */}
              <div className="p-4 rounded-2xl bg-[#F7F9FC] border border-slate-200 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-extrabold text-[#133B6B]">
                      Pembuatan Akun & Pendaftaran PPDB
                    </p>
                    <p className="text-xs text-slate-500">
                      Nonaktifkan saat di luar jadwal penerimaan siswa baru
                    </p>
                  </div>
                  <div className="inline-flex rounded-xl bg-white border border-slate-200 p-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => setPpdbOpen(true)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                        ppdbOpen
                          ? "bg-emerald-600 text-white"
                          : "text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      Aktif / Buka
                    </button>
                    <button
                      type="button"
                      onClick={() => setPpdbOpen(false)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                        !ppdbOpen
                          ? "bg-rose-600 text-white"
                          : "text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      Nonaktif / Tutup
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#133B6B] mb-1">
                    Pesan Informasi Saat Pendaftaran Ditutup
                  </label>
                  <textarea
                    rows={2}
                    value={ppdbClosedMessage}
                    onChange={(e) => setPpdbClosedMessage(e.target.value)}
                    placeholder="Pendaftaran PPDB Online saat ini sedang ditutup..."
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm"
                  />
                </div>
              </div>

              {/* Pilihan Mode: PPDB Bawaan vs Link Daerah */}
              <div className="p-4 rounded-2xl bg-[#F7F9FC] border border-slate-200 space-y-3">
                <p className="text-sm font-extrabold text-[#133B6B]">
                  Mode Sistem Pendaftaran PPDB
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPpdbMode("internal")}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      ppdbMode === "internal"
                        ? "bg-[#133B6B] text-white border-[#133B6B]"
                        : "bg-white text-slate-700 border-slate-200 hover:border-[#133B6B]/40"
                    }`}
                  >
                    <p className="text-xs font-extrabold">
                      PPDB Bawaan Website Ini
                    </p>
                    <p
                      className={`text-[11px] mt-0.5 ${
                        ppdbMode === "internal"
                          ? "text-white/80"
                          : "text-slate-500"
                      }`}
                    >
                      Buat akun, isi form & upload berkas langsung di web sekolah
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPpdbMode("external")}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      ppdbMode === "external"
                        ? "bg-[#133B6B] text-white border-[#133B6B]"
                        : "bg-white text-slate-700 border-slate-200 hover:border-[#133B6B]/40"
                    }`}
                  >
                    <p className="text-xs font-extrabold">
                      Link PPDB Daerah / Eksternal
                    </p>
                    <p
                      className={`text-[11px] mt-0.5 ${
                        ppdbMode === "external"
                          ? "text-white/80"
                          : "text-slate-500"
                      }`}
                    >
                      Arahkan pendaftar ke portal PPDB terpusat daerah/dinas
                    </p>
                  </button>
                </div>

                {ppdbMode === "external" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                    <div>
                      <label className="block text-[11px] font-bold text-[#133B6B] mb-1">
                        Link URL PPDB Daerah *
                      </label>
                      <input
                        type="url"
                        required={ppdbMode === "external"}
                        value={ppdbExternalUrl}
                        onChange={(e) => setPpdbExternalUrl(e.target.value)}
                        placeholder="https://spmb.daerah.go.id"
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#133B6B] mb-1">
                        Label Tombol Pendaftaran
                      </label>
                      <input
                        type="text"
                        value={ppdbExternalLabel}
                        onChange={(e) => setPpdbExternalLabel(e.target.value)}
                        placeholder="Daftar via Portal PPDB Daerah"
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-xs space-y-4">
            <h2 className="text-lg font-extrabold text-[#133B6B]">
              Pengaturan Umum PPDB & Brosur
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#133B6B] mb-1">
                  Tahun Ajaran PPDB
                </label>
                <input
                  type="text"
                  value={academicYear}
                  onChange={(e) => setAcademicYear(e.target.value)}
                  placeholder="2026/2027"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#133B6B] mb-1">
                  Link / File Brosur PPDB (PDF)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={brochureUrl}
                    onChange={(e) => setBrochureUrl(e.target.value)}
                    placeholder="https://... atau unggah PDF"
                    className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#EEF3FA] text-[#133B6B] text-xs font-bold cursor-pointer shrink-0">
                    <Upload className="w-4 h-4" />
                    <span>{uploadingBrochure ? "..." : "Upload PDF"}</span>
                    <input
                      type="file"
                      accept="application/pdf"
                      onChange={(e) =>
                        handleBrochureUpload(e.target.files?.[0])
                      }
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Syarat Berkas Pendaftaran */}
            <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <FileCheck2 className="w-5 h-5 text-[#E09112]" />
                  <h3 className="text-base sm:text-lg font-extrabold text-[#133B6B]">
                    Syarat Berkas Pendaftaran
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setRequirements((prev) => [...prev, ""])}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#EEF3FA] hover:bg-[#133B6B] text-[#133B6B] hover:text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Tambah Syarat
                </button>
              </div>

              <div className="space-y-2.5">
                {requirements.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={item}
                      onChange={(e) =>
                        setRequirements((prev) =>
                          prev.map((v, i) => (i === idx ? e.target.value : v))
                        )
                      }
                      placeholder={`Syarat ke-${idx + 1}...`}
                      className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() =>
                        moveItem(requirements, setRequirements, idx, -1)
                      }
                      className="p-2 rounded-lg border border-slate-200 text-slate-600 disabled:opacity-30 cursor-pointer"
                      title="Naikkan"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === requirements.length - 1}
                      onClick={() =>
                        moveItem(requirements, setRequirements, idx, 1)
                      }
                      className="p-2 rounded-lg border border-slate-200 text-slate-600 disabled:opacity-30 cursor-pointer"
                      title="Turunkan"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={requirements.length <= 1}
                      onClick={() =>
                        setRequirements((prev) =>
                          prev.filter((_, i) => i !== idx)
                        )
                      }
                      className="p-2 rounded-lg border border-slate-200 text-red-600 disabled:opacity-30 cursor-pointer"
                      title="Hapus"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Alur Seleksi PPDB Online */}
            <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ListOrdered className="w-5 h-5 text-[#133B6B]" />
                  <h3 className="text-base sm:text-lg font-extrabold text-[#133B6B]">
                    Alur Seleksi PPDB Online
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setFlowSteps((prev) => [...prev, ""])}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#EEF3FA] hover:bg-[#133B6B] text-[#133B6B] hover:text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Tambah Alur
                </button>
              </div>

              <div className="space-y-2.5">
                {flowSteps.map((step, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="w-7 h-7 rounded-full bg-[#133B6B] text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <input
                      type="text"
                      value={step}
                      onChange={(e) =>
                        setFlowSteps((prev) =>
                          prev.map((v, i) => (i === idx ? e.target.value : v))
                        )
                      }
                      placeholder={`Langkah ke-${idx + 1}...`}
                      className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveItem(flowSteps, setFlowSteps, idx, -1)}
                      className="p-2 rounded-lg border border-slate-200 text-slate-600 disabled:opacity-30 cursor-pointer"
                      title="Naikkan"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === flowSteps.length - 1}
                      onClick={() => moveItem(flowSteps, setFlowSteps, idx, 1)}
                      className="p-2 rounded-lg border border-slate-200 text-slate-600 disabled:opacity-30 cursor-pointer"
                      title="Turunkan"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={flowSteps.length <= 1}
                      onClick={() =>
                        setFlowSteps((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="p-2 rounded-lg border border-slate-200 text-red-600 disabled:opacity-30 cursor-pointer"
                      title="Hapus"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Daftar Berkas yang Harus Diupload di Portal Pendaftar */}
          <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <Upload className="w-5 h-5 text-[#E09112]" />
                  <h3 className="text-base sm:text-lg font-extrabold text-[#133B6B]">
                    Daftar Berkas yang Harus Diupload Calon Siswa
                  </h3>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Slot unggah ini tampil di halaman Portal Pendaftaran PPDB Online (/ppdb/portal).
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setRequiredDocs((prev) => [
                    ...prev,
                    {
                      key: `berkas_${Date.now().toString().slice(-5)}`,
                      label: "",
                      required: true,
                    },
                  ])
                }
                className="self-start sm:self-auto inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[#EEF3FA] hover:bg-[#133B6B] text-[#133B6B] hover:text-white text-xs font-bold transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Tambah Berkas Upload
              </button>
            </div>

            <div className="space-y-2.5">
              {requiredDocs.map((docItem, idx) => (
                <div
                  key={docItem.key + idx}
                  className="flex flex-col sm:flex-row sm:items-center gap-2 p-3 rounded-2xl bg-[#F7F9FC] border border-slate-200"
                >
                  <input
                    type="text"
                    value={docItem.label}
                    onChange={(e) =>
                      setRequiredDocs((prev) =>
                        prev.map((d, i) =>
                          i === idx ? { ...d, label: e.target.value } : d
                        )
                      )
                    }
                    placeholder="Nama berkas (mis. Kartu Keluarga / Ijazah)"
                    className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                  />
                  <div className="flex items-center gap-2 justify-end">
                    <select
                      value={docItem.required ? "wajib" : "opsional"}
                      onChange={(e) =>
                        setRequiredDocs((prev) =>
                          prev.map((d, i) =>
                            i === idx
                              ? { ...d, required: e.target.value === "wajib" }
                              : d
                          )
                        )
                      }
                      className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold text-[#133B6B]"
                    >
                      <option value="wajib">Wajib Upload</option>
                      <option value="opsional">Opsional</option>
                    </select>
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => {
                        if (idx === 0) return;
                        const copy = [...requiredDocs];
                        const [m] = copy.splice(idx, 1);
                        copy.splice(idx - 1, 0, m);
                        setRequiredDocs(copy);
                      }}
                      className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 disabled:opacity-30 cursor-pointer"
                      title="Naikkan"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === requiredDocs.length - 1}
                      onClick={() => {
                        if (idx === requiredDocs.length - 1) return;
                        const copy = [...requiredDocs];
                        const [m] = copy.splice(idx, 1);
                        copy.splice(idx + 1, 0, m);
                        setRequiredDocs(copy);
                      }}
                      className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 disabled:opacity-30 cursor-pointer"
                      title="Turunkan"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={requiredDocs.length <= 1}
                      onClick={() =>
                        setRequiredDocs((prev) =>
                          prev.filter((_, i) => i !== idx)
                        )
                      }
                      className="p-2 rounded-lg border border-slate-200 bg-white text-red-600 disabled:opacity-30 cursor-pointer"
                      title="Hapus"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingConfig}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#133B6B] hover:bg-[#10325d] text-white text-sm font-bold shadow-lg cursor-pointer"
            >
              {savingConfig ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4 text-[#F5A623]" />
              )}
              <span>
                {savingConfig
                  ? "Menyimpan..."
                  : "Simpan Syarat & Alur PPDB"}
              </span>
            </button>
          </div>
        </form>
      )}

      {/* Modal Detail & Verifikasi PPDB */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setSelected(null)}
          />
          <div className="relative z-10 w-full max-w-2xl max-h-[90vh] bg-white rounded-3xl shadow-2xl flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-[#E09112]">
                  {selected.registration_code}
                </p>
                <h3 className="text-lg font-extrabold text-[#133B6B]">
                  {selected.student_name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-y-auto p-6 space-y-5">
              <div className="grid grid-cols-2 gap-3 text-xs bg-[#F7F9FC] p-4 rounded-2xl">
                <div>
                  <span className="text-slate-500">Jalur:</span>{" "}
                  <strong>{selected.entry_track}</strong>
                </div>
                <div>
                  <span className="text-slate-500">NISN:</span>{" "}
                  <strong>{selected.nisn || "-"}</strong>
                </div>
                <div>
                  <span className="text-slate-500">Asal Sekolah:</span>{" "}
                  <strong>{selected.previous_school}</strong>
                </div>
                <div>
                  <span className="text-slate-500">Ortu/Wali:</span>{" "}
                  <strong>
                    {selected.parent_name} ({selected.parent_phone})
                  </strong>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-sm font-bold text-[#133B6B]">
                  Berkas Terunggah
                </h4>
                {!selected.documents || selected.documents.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Belum ada berkas diunggah.
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {selected.documents.map((doc) => (
                      <li
                        key={doc.id}
                        className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl border border-slate-200 text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-[#133B6B]" />
                          <span className="font-bold uppercase">
                            [{doc.doc_type}]
                          </span>
                          <span>{doc.file_name}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => previewSignedDoc(doc.storage_path)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EEF3FA] text-[#133B6B] font-bold cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Lihat
                          </button>
                          <select
                            value={doc.verification_status}
                            onChange={(e) =>
                              updateDocStatus(
                                selected.id,
                                doc.id,
                                e.target.value as DocVerificationStatus
                              )
                            }
                            className="px-2 py-1 rounded-lg border border-slate-300 font-bold"
                          >
                            <option value="pending">Pending</option>
                            <option value="valid">Valid</option>
                            <option value="invalid">Ditolak</option>
                          </select>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-[#133B6B] mb-1">
                  Catatan Panitia untuk Pendaftar
                </label>
                <textarea
                  rows={2}
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Contoh: Berkas lengkap, silakan hadir wawancara..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => updatePpdbStatus(selected.id, "verifying")}
                  className="px-4 py-2.5 rounded-xl bg-amber-500 text-white text-xs font-bold cursor-pointer"
                >
                  Tandai Sedang Diverifikasi
                </button>
                <button
                  type="button"
                  onClick={() => updatePpdbStatus(selected.id, "accepted")}
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                >
                  Terima Siswa (Lulus)
                </button>
                <button
                  type="button"
                  onClick={() => updatePpdbStatus(selected.id, "rejected")}
                  className="px-4 py-2.5 rounded-xl bg-red-600 text-white text-xs font-bold cursor-pointer"
                >
                  Tolak
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
