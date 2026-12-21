import {
  createServerSupabaseClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";
import type { Profile } from "@/types/database";

export async function getCurrentUserAndProfile(): Promise<{
  configured: boolean;
  user: { id: string; email: string } | null;
  profile: Profile | null;
  profileError: string | null;
}> {
  if (!isSupabaseServerConfigured()) {
    return { configured: false, user: null, profile: null, profileError: null };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { configured: false, user: null, profile: null, profileError: null };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { configured: true, user: null, profile: null, profileError: null };
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("id, full_name, phone, role, created_at")
    .eq("id", user.id)
    .maybeSingle();

  return {
    configured: true,
    user: { id: user.id, email: user.email ?? "" },
    profile: (profile as Profile | null) ?? null,
    profileError: error?.message ?? null,
  };
}
