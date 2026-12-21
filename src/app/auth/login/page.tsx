"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Loader2, LogIn, Shield } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawRedirect = searchParams.get("redirect") ?? "/ppdb/portal";
  const redirectTarget = rawRedirect.startsWith("/") ? rawRedirect : "/ppdb/portal";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const configured = isSupabaseConfigured();

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (!configured) {
      setError("Supabase belum dikonfigurasi di .env.local.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const supabase = createClient();
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError || !data.user) {
        setError(signInError?.message ?? "Email atau kata sandi salah.");
        setLoading(false);
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .maybeSingle();

      if (profileError) {
        setError(
          `Gagal membaca role akun (${profileError.message}). Jalankan 002_grant_data_api_permissions.sql di Supabase SQL Editor.`
        );
        setLoading(false);
        return;
      }

      if (profile?.role === "admin" && redirectTarget === "/ppdb/portal") {
        router.push("/admin");
      } else {
        router.push(redirectTarget);
      }
      router.refresh();
    } catch {
      setError("Terjadi kesalahan saat masuk. Coba lagi.");
      setLoading(false);
    }
  }

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-card space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-xl bg-[#133B6B] text-white flex items-center justify-center">
          <Shield className="w-6 h-6 text-[#F5A623]" />
        </div>
        <div>
          <h1 className="text-xl font-extrabold text-[#133B6B]">
            Masuk Portal Sekolah
          </h1>
          <p className="text-xs text-slate-500">
            Portal Pendaftar PPDB & Dashboard Admin
          </p>
        </div>
      </div>

      {!configured && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
          <p className="font-bold">Konfigurasi Supabase Diperlukan</p>
          <p>
            Salin <code>.env.example</code> menjadi <code>.env.local</code>{" "}
            lalu isi <code>NEXT_PUBLIC_SUPABASE_URL</code> dan{" "}
            <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> serta jalankan migrasi
            SQL di folder <code>supabase/migrations/</code>.
          </p>
        </div>
      )}

      <form onSubmit={handleLogin} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-[#133B6B] mb-1.5">
            Email Terdaftar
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
            Kata Sandi
          </label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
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
            <LogIn className="w-4 h-4 text-[#F5A623]" />
          )}
          <span>{loading ? "Memproses..." : "Masuk Sekarang"}</span>
        </button>
      </form>

      <p className="text-center text-xs text-slate-600">
        Calon siswa baru belum memiliki akun?{" "}
        <Link
          href="/auth/register"
          className="font-bold text-[#133B6B] hover:text-[#E09112]"
        >
          Daftar Akun PPDB
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-[#F4F7FC] flex flex-col justify-center py-10 px-4">
      <div className="max-w-md w-full mx-auto space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#133B6B] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Beranda
        </Link>

        <Suspense
          fallback={
            <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-card text-center text-sm text-slate-500">
              Memuat halaman masuk...
            </div>
          }
        >
          <LoginFormContent />
        </Suspense>
      </div>
    </div>
  );
}
