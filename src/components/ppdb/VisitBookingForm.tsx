"use client";

import { useState } from "react";
import { CalendarCheck, CheckCircle2, Loader2 } from "lucide-react";

export function VisitBookingForm() {
  const [form, setForm] = useState({
    visitor_name: "",
    visitor_phone: "",
    visitor_email: "",
    preferred_date: "",
    preferred_time: "09:00 - 11:00 WIB",
    notes: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);

    try {
      const res = await fetch("/api/visits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = (await res.json()) as {
        success?: boolean;
        message?: string;
        error?: string;
      };
      if (!res.ok) {
        setStatus({
          type: "error",
          text: json.error ?? "Gagal mengirim jadwal kunjungan.",
        });
      } else {
        setStatus({
          type: "success",
          text: json.message ?? "Jadwal kunjungan berhasil dikirim!",
        });
        setForm({
          visitor_name: "",
          visitor_phone: "",
          visitor_email: "",
          preferred_date: "",
          preferred_time: "09:00 - 11:00 WIB",
          notes: "",
        });
      }
    } catch {
      setStatus({
        type: "error",
        text: "Terjadi gangguan jaringan. Silakan coba kembali.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-[#133B6B] mb-1.5">
            Nama Orang Tua / Tamu *
          </label>
          <input
            type="text"
            required
            value={form.visitor_name}
            onChange={(e) => setForm({ ...form, visitor_name: e.target.value })}
            placeholder="Contoh: Ibu Dewi Anggraini"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#133B6B]"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-[#133B6B] mb-1.5">
            Nomor WhatsApp Aktif *
          </label>
          <input
            type="tel"
            required
            value={form.visitor_phone}
            onChange={(e) => setForm({ ...form, visitor_phone: e.target.value })}
            placeholder="0812xxxxxxxx"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#133B6B]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-bold text-[#133B6B] mb-1.5">
            Email (Opsional)
          </label>
          <input
            type="email"
            value={form.visitor_email}
            onChange={(e) => setForm({ ...form, visitor_email: e.target.value })}
            placeholder="nama@email.com"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#133B6B]"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-[#133B6B] mb-1.5">
            Tanggal Kunjungan *
          </label>
          <input
            type="date"
            required
            value={form.preferred_date}
            onChange={(e) =>
              setForm({ ...form, preferred_date: e.target.value })
            }
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#133B6B]"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-[#133B6B] mb-1.5">
            Sesi Waktu *
          </label>
          <select
            value={form.preferred_time}
            onChange={(e) =>
              setForm({ ...form, preferred_time: e.target.value })
            }
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#133B6B]"
          >
            <option value="09:00 - 11:00 WIB">09:00 - 11:00 WIB</option>
            <option value="11:00 - 13:00 WIB">11:00 - 13:00 WIB</option>
            <option value="13:30 - 15:00 WIB">13:30 - 15:00 WIB</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-[#133B6B] mb-1.5">
          Catatan / Keperluan Kunjungan
        </label>
        <textarea
          rows={2}
          value={form.notes}
          onChange={(e) => setForm({ ...form, notes: e.target.value })}
          placeholder="Ingin tur ruang kelas, lab, dan konsultasi kurikulum..."
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#133B6B]"
        />
      </div>

      {status && (
        <div
          className={`p-3.5 rounded-xl text-xs sm:text-sm flex items-start gap-2 ${
            status.type === "success"
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
              : "bg-red-50 text-red-800 border border-red-200"
          }`}
        >
          {status.type === "success" && (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          )}
          <span>{status.text}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#133B6B] hover:bg-[#10325d] disabled:opacity-60 text-white text-sm font-bold cursor-pointer"
      >
        {submitting ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <CalendarCheck className="w-4 h-4 text-[#F5A623]" />
        )}
        <span>
          {submitting ? "Mengirim..." : "Ajukan Jadwal Kunjungan"}
        </span>
      </button>
    </form>
  );
}
