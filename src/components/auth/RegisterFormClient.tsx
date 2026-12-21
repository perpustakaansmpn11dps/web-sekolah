"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, UserPlus } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export function RegisterFormClient() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const configured = isSupabaseConfigured();

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    if (!configured) {
      setError("Supabase belum dikonfigurasi di .env.local.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccessMsg("");

    try {
      const supabase = createClient();
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
            phone: phone.trim(),
          },
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/ppdb/portal`,
        },
      });

      if (signUpError) {
        setError(signUpError.message);
        setLoading(false);
        return;
      }

      if (data.session) {
        router.push("/ppdb/portal");
        router.refresh();
      } else {
        setSuccessMsg(
          "Akun berhasil dibuat! Silakan periksa inbox email Anda untuk tautan verifikasi, lalu masuk ke Portal PPDB."
        );
        setLoading(false);
      }
    } catch {
      setError("Gagal membuat akun. Silakan coba lagi.");
      setLoading(false);
    }
  }

  return (
    <>
      {!configured && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
          Supabase belum dikonfigurasi di <code>.env.local</code>.
        </div>
      )}

      {successMsg ? (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800 space-y-3">
          <div className="flex items-start gap-2">
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
            <p>{successMsg}</p>
          </div>
          <Link
            href="/auth/login"
            className="block text-center px-4 py-2.5 rounded-xl bg-[#133B6B] text-white font-bold text-xs"
          >
            Lanjut ke Halaman Login
          </Link>
        </div>
      ) : (
        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#133B6B] mb-1.5">
              Nama Lengkap Orang Tua / Calon Siswa *
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Nama lengkap"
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
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0812xxxxxxxx"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#133B6B]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#133B6B] mb-1.5">
              Email Aktif *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#133B6B]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#133B6B] mb-1.5">
              Kata Sandi (min. 8 karakter) *
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 8 karakter"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#133B6B]"
            />
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !configured}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#133B6B] hover:bg-[#10325d] disabled:opacity-50 text-white font-bold text-sm cursor-pointer"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <UserPlus className="w-4 h-4 text-[#F5A623]" />
            )}
            <span>{loading ? "Mendaftarkan..." : "Buat Akun PPDB"}</span>
          </button>
        </form>
      )}
    </>
  );
}
