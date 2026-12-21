import { NextResponse } from "next/server";
import {
  createServerSupabaseClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { schoolVisitSchema } from "@/lib/validators/schemas";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`visit:${ip}`, 8, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Terlalu banyak pengajuan. Silakan coba lagi dalam 1 menit." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format payload tidak valid." }, { status: 400 });
  }

  const parsed = schoolVisitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Data kunjungan tidak valid.",
      },
      { status: 400 }
    );
  }

  if (!isSupabaseServerConfigured()) {
    return NextResponse.json({
      success: true,
      demo: true,
      message:
        "Mode Preview: Pengajuan jadwal kunjungan berhasil divalidasi. Hubungkan Supabase di .env.local untuk menyimpan data secara permanen.",
    });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Koneksi database tidak tersedia." },
      { status: 500 }
    );
  }

  const { error } = await supabase.from("school_visits").insert({
    visitor_name: parsed.data.visitor_name,
    visitor_phone: parsed.data.visitor_phone,
    visitor_email: parsed.data.visitor_email,
    preferred_date: parsed.data.preferred_date,
    preferred_time: parsed.data.preferred_time,
    notes: parsed.data.notes,
    status: "pending",
  });

  if (error) {
    return NextResponse.json(
      { error: "Gagal menyimpan jadwal kunjungan. Silakan coba lagi." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    success: true,
    message:
      "Jadwal kunjungan berhasil dikirim! Tim kami akan menghubungi Anda melalui WhatsApp untuk konfirmasi.",
  });
}
