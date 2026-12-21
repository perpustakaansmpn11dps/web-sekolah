import {
  createServerSupabaseClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";
import { DEFAULT_SCHOOL_DATA } from "@/lib/data/default-school";
import type {
  Facility,
  GalleryItem,
  HeroSlide,
  LandingPageData,
  NewsEvent,
  ProgramItem,
  SchoolSettings,
  Testimonial,
} from "@/types/database";

const LEGACY_IMAGE_MAP: Record<string, string> = {
  "/images/hero-students.png": "/images/hero-students.jpg",
  "/images/campus-banner.png": "/images/campus-banner.jpg",
  "/images/principal.png": "/images/principal.jpg",
  "/images/facility-lab.png": "/images/facility-lab.jpg",
};

export function normalizeImageUrl(url: string | null | undefined, fallback: string): string {
  if (!url || !url.trim()) return fallback;
  const trimmed = url.trim();
  return LEGACY_IMAGE_MAP[trimmed] ?? trimmed;
}

export async function getLandingPageData(): Promise<LandingPageData> {
  if (!isSupabaseServerConfigured()) {
    return DEFAULT_SCHOOL_DATA;
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return DEFAULT_SCHOOL_DATA;
  }

  try {
    const [
      settingsRes,
      slidesRes,
      facilitiesRes,
      programsRes,
      newsRes,
      galleryRes,
      testimonialsRes,
    ] = await Promise.all([
      supabase
        .from("school_settings")
        .select(
          "id, school_name, school_level, tagline, accreditation, academic_year, logo_url, principal_name, principal_title, principal_photo_url, principal_message, vision, mission, curriculum_summary, address, maps_embed_url, maps_link_url, email, phone, whatsapp_number, service_hours, instagram_url, youtube_url, facebook_url, tiktok_url, elearning_url, elearning_label, ppdb_brochure_url, ppdb_requirements, ppdb_flow, stats"
        )
        .eq("id", 1)
        .maybeSingle(),
      supabase
        .from("hero_slides")
        .select(
          "id, badge_text, title, highlight_text, subtitle, image_url, cta_primary_label, cta_primary_href, cta_secondary_label, cta_secondary_href, sort_order, is_active"
        )
        .eq("is_active", true)
        .order("sort_order", { ascending: true })
        .limit(10),
      supabase
        .from("facilities")
        .select(
          "id, name, category, description, icon_name, image_url, is_featured, sort_order, is_active"
        )
        .eq("is_active", true)
        .order("sort_order", { ascending: true })
        .limit(24),
      supabase
        .from("programs")
        .select(
          "id, type, title, summary, description, icon_name, badge_color, image_url, schedule, coach_name, sort_order, is_active"
        )
        .eq("is_active", true)
        .order("sort_order", { ascending: true })
        .limit(30),
      supabase
        .from("news_events")
        .select(
          "id, type, slug, title, excerpt, content, image_url, event_date, location, is_published, published_at"
        )
        .eq("is_published", true)
        .order("published_at", { ascending: false })
        .limit(18),
      supabase
        .from("gallery_items")
        .select(
          "id, media_type, title, category, caption, media_url, thumbnail_url, activity_date, is_active, sort_order"
        )
        .eq("is_active", true)
        .order("sort_order", { ascending: true })
        .limit(24),
      supabase
        .from("testimonials")
        .select("id, author_name, author_role, quote, avatar_url, is_active, sort_order")
        .eq("is_active", true)
        .order("sort_order", { ascending: true })
        .limit(10),
    ]);

    const rawSettings =
      (settingsRes.data as Omit<
        SchoolSettings,
        | "ppdb_required_docs"
        | "portal_links"
        | "ppdb_registration_open"
        | "ppdb_closed_message"
        | "ppdb_mode"
        | "ppdb_external_url"
        | "ppdb_external_label"
      > | null) ?? DEFAULT_SCHOOL_DATA.settings;

    // Fetch optional JSONB / extension config columns safely so older schemas don't fail
    let ppdbRequiredDocs = DEFAULT_SCHOOL_DATA.settings.ppdb_required_docs;
    try {
      const docsConfigRes = await supabase
        .from("school_settings")
        .select("ppdb_required_docs")
        .eq("id", 1)
        .maybeSingle();
      if (
        docsConfigRes.data &&
        Array.isArray(docsConfigRes.data.ppdb_required_docs) &&
        docsConfigRes.data.ppdb_required_docs.length > 0
      ) {
        ppdbRequiredDocs = docsConfigRes.data.ppdb_required_docs;
      }
    } catch {
      // Keep default required docs list until migration 003 is applied
    }

    let portalLinks = DEFAULT_SCHOOL_DATA.settings.portal_links;
    try {
      const portalRes = await supabase
        .from("school_settings")
        .select("portal_links")
        .eq("id", 1)
        .maybeSingle();
      if (portalRes.data && Array.isArray(portalRes.data.portal_links)) {
        portalLinks = portalRes.data.portal_links;
      }
    } catch {
      // Keep default portal links until migration 004 is applied
    }

    let ppdbToggle = {
      ppdb_registration_open: DEFAULT_SCHOOL_DATA.settings.ppdb_registration_open,
      ppdb_closed_message: DEFAULT_SCHOOL_DATA.settings.ppdb_closed_message,
      ppdb_mode: DEFAULT_SCHOOL_DATA.settings.ppdb_mode,
      ppdb_external_url: DEFAULT_SCHOOL_DATA.settings.ppdb_external_url,
      ppdb_external_label: DEFAULT_SCHOOL_DATA.settings.ppdb_external_label,
    };
    try {
      const toggleRes = await supabase
        .from("school_settings")
        .select(
          "ppdb_registration_open, ppdb_closed_message, ppdb_mode, ppdb_external_url, ppdb_external_label"
        )
        .eq("id", 1)
        .maybeSingle();
      if (toggleRes.data && typeof toggleRes.data.ppdb_registration_open === "boolean") {
        ppdbToggle = {
          ppdb_registration_open: toggleRes.data.ppdb_registration_open,
          ppdb_closed_message:
            toggleRes.data.ppdb_closed_message ??
            DEFAULT_SCHOOL_DATA.settings.ppdb_closed_message,
          ppdb_mode:
            toggleRes.data.ppdb_mode === "external" ? "external" : "internal",
          ppdb_external_url: toggleRes.data.ppdb_external_url ?? "",
          ppdb_external_label:
            toggleRes.data.ppdb_external_label ??
            DEFAULT_SCHOOL_DATA.settings.ppdb_external_label,
        };
      }
    } catch {
      // Keep defaults until migration 006 is applied
    }

    const settings: SchoolSettings = {
      ...rawSettings,
      ...ppdbToggle,
      ppdb_required_docs: ppdbRequiredDocs,
      portal_links: portalLinks,
      principal_photo_url: normalizeImageUrl(
        rawSettings.principal_photo_url,
        "/images/principal.jpg"
      ),
    };

    const heroSlides = (
      slidesRes.data && slidesRes.data.length > 0
        ? (slidesRes.data as HeroSlide[])
        : DEFAULT_SCHOOL_DATA.heroSlides
    ).map((s) => ({
      ...s,
      image_url: normalizeImageUrl(s.image_url, "/images/hero-students.jpg"),
    }));

    const facilities = (
      facilitiesRes.data && facilitiesRes.data.length > 0
        ? (facilitiesRes.data as Facility[])
        : DEFAULT_SCHOOL_DATA.facilities
    ).map((f) => ({
      ...f,
      image_url: normalizeImageUrl(f.image_url, "/images/campus-banner.jpg"),
    }));

    const programs = (
      programsRes.data && programsRes.data.length > 0
        ? (programsRes.data as ProgramItem[])
        : DEFAULT_SCHOOL_DATA.programs
    ).map((p) => ({
      ...p,
      image_url: normalizeImageUrl(p.image_url, "/images/facility-lab.jpg"),
    }));

    const newsEvents = (
      newsRes.data && newsRes.data.length > 0
        ? (newsRes.data as NewsEvent[])
        : DEFAULT_SCHOOL_DATA.newsEvents
    ).map((n) => ({
      ...n,
      image_url: normalizeImageUrl(n.image_url, "/images/hero-students.jpg"),
    }));

    const galleryItems = (
      galleryRes.data && galleryRes.data.length > 0
        ? (galleryRes.data as GalleryItem[])
        : DEFAULT_SCHOOL_DATA.galleryItems
    ).map((g) => ({
      ...g,
      media_url: normalizeImageUrl(g.media_url, "/images/campus-banner.jpg"),
      thumbnail_url: normalizeImageUrl(
        g.thumbnail_url,
        "/images/campus-banner.jpg"
      ),
    }));

    return {
      isDemoMode: false,
      settings,
      heroSlides,
      facilities,
      programs,
      newsEvents,
      galleryItems,
      testimonials:
        testimonialsRes.data && testimonialsRes.data.length > 0
          ? (testimonialsRes.data as Testimonial[])
          : DEFAULT_SCHOOL_DATA.testimonials,
    };
  } catch {
    return DEFAULT_SCHOOL_DATA;
  }
}

export async function getNewsBySlug(slug: string): Promise<NewsEvent | null> {
  if (!isSupabaseServerConfigured()) {
    return DEFAULT_SCHOOL_DATA.newsEvents.find((n) => n.slug === slug) ?? null;
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return DEFAULT_SCHOOL_DATA.newsEvents.find((n) => n.slug === slug) ?? null;
  }

  const { data } = await supabase
    .from("news_events")
    .select(
      "id, type, slug, title, excerpt, content, image_url, event_date, location, is_published, published_at"
    )
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();

  const item =
    (data as NewsEvent | null) ??
    DEFAULT_SCHOOL_DATA.newsEvents.find((n) => n.slug === slug) ??
    null;

  if (!item) return null;
  return {
    ...item,
    image_url: normalizeImageUrl(item.image_url, "/images/hero-students.jpg"),
  };
}
