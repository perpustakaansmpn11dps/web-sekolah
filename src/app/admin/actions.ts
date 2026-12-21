"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUserAndProfile } from "@/lib/auth/require-auth";

export async function revalidateSchoolPages(): Promise<{ ok: boolean }> {
  const auth = await getCurrentUserAndProfile();
  if (auth.configured && auth.profile?.role !== "admin") {
    return { ok: false };
  }

  revalidatePath("/");
  revalidatePath("/berita");
  revalidatePath("/fasilitas");
  revalidatePath("/galeri");
  revalidatePath("/portal");
  revalidatePath("/ppdb");
  return { ok: true };
}
