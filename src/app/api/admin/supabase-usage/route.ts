import { NextResponse } from "next/server";
import { getCurrentUserAndProfile } from "@/lib/auth/require-auth";
import { getSupabaseQuotaMetrics } from "@/lib/data/supabase-usage";

export async function GET() {
  const auth = await getCurrentUserAndProfile();

  if (auth.configured) {
    if (!auth.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (auth.profile?.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  const metrics = await getSupabaseQuotaMetrics();
  return NextResponse.json(metrics);
}
