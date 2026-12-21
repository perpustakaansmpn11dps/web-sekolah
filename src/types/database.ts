export type SchoolLevel = "SD" | "SMP" | "SMA" | "SMK";
export type UserRole = "applicant" | "admin";
export type ProgramType = "unggulan" | "ekstrakurikuler" | "kurikulum";
export type BadgeColor = "blue" | "gold" | "green" | "purple";
export type NewsType = "berita" | "pengumuman" | "prestasi" | "agenda";
export type GalleryMediaType = "foto" | "video";
export type PpdbTrack = "Reguler" | "Prestasi" | "Afirmasi";
export type PpdbMode = "internal" | "external";
export type PpdbStatus = "draft" | "submitted" | "verifying" | "accepted" | "rejected";
export type DocType = string;
export type DocVerificationStatus = "pending" | "valid" | "invalid";
export type VisitStatus = "pending" | "confirmed" | "completed" | "cancelled";

export interface PpdbRequiredDocItem {
  key: string;
  label: string;
  required: boolean;
}

export interface SchoolPortalLink {
  id: string;
  label: string;
  category: string;
  description: string;
  url: string;
}

export interface SchoolStats {
  years_experience: string;
  active_students: string;
  achievements_count: string;
  professional_teachers: string;
}

export interface SchoolSettings {
  id: number;
  school_name: string;
  school_level: SchoolLevel;
  tagline: string;
  accreditation: string;
  academic_year: string;
  logo_url: string;
  principal_name: string;
  principal_title: string;
  principal_photo_url: string;
  principal_message: string;
  vision: string;
  mission: string[];
  curriculum_summary: string;
  address: string;
  maps_embed_url: string;
  maps_link_url: string;
  email: string;
  phone: string;
  whatsapp_number: string;
  service_hours: string;
  instagram_url: string;
  youtube_url: string;
  facebook_url: string;
  tiktok_url: string;
  elearning_url: string;
  elearning_label: string;
  ppdb_brochure_url: string;
  ppdb_requirements: string[];
  ppdb_flow: string[];
  ppdb_required_docs: PpdbRequiredDocItem[];
  ppdb_registration_open: boolean;
  ppdb_closed_message: string;
  ppdb_mode: PpdbMode;
  ppdb_external_url: string;
  ppdb_external_label: string;
  portal_links: SchoolPortalLink[];
  stats: SchoolStats;
  updated_at?: string;
}

export interface HeroSlide {
  id: string;
  badge_text: string;
  title: string;
  highlight_text: string;
  subtitle: string;
  image_url: string;
  cta_primary_label: string;
  cta_primary_href: string;
  cta_secondary_label: string;
  cta_secondary_href: string;
  sort_order: number;
  is_active: boolean;
}

export interface Facility {
  id: string;
  name: string;
  category: string;
  description: string;
  icon_name: string;
  image_url: string;
  is_featured: boolean;
  sort_order: number;
  is_active: boolean;
}

export interface ProgramItem {
  id: string;
  type: ProgramType;
  title: string;
  summary: string;
  description: string;
  icon_name: string;
  badge_color: BadgeColor;
  image_url: string;
  schedule: string;
  coach_name: string;
  sort_order: number;
  is_active: boolean;
}

export interface NewsEvent {
  id: string;
  type: NewsType;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  image_url: string;
  event_date: string;
  location: string;
  is_published: boolean;
  published_at: string;
}

export interface GalleryItem {
  id: string;
  media_type: GalleryMediaType;
  title: string;
  category: string;
  caption: string;
  media_url: string;
  thumbnail_url: string;
  activity_date: string;
  is_active: boolean;
  sort_order: number;
}

export interface Testimonial {
  id: string;
  author_name: string;
  author_role: string;
  quote: string;
  avatar_url: string;
  is_active: boolean;
  sort_order: number;
}

export interface Profile {
  id: string;
  full_name: string;
  phone: string;
  role: UserRole;
  created_at: string;
}

export interface PpdbRegistration {
  id: string;
  user_id: string;
  registration_code: string;
  academic_year: string;
  entry_track: PpdbTrack;
  student_name: string;
  nisn: string;
  birth_place: string;
  birth_date: string | null;
  gender: "L" | "P";
  previous_school: string;
  address: string;
  parent_name: string;
  parent_phone: string;
  parent_email: string;
  visit_schedule: string | null;
  status: PpdbStatus;
  admin_notes: string;
  submitted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface PpdbDocument {
  id: string;
  registration_id: string;
  user_id: string;
  doc_type: DocType;
  file_name: string;
  storage_path: string;
  mime_type: string;
  file_size: number;
  verification_status: DocVerificationStatus;
  notes: string;
  created_at: string;
}

export interface SchoolVisit {
  id: string;
  visitor_name: string;
  visitor_phone: string;
  visitor_email: string;
  preferred_date: string;
  preferred_time: string;
  notes: string;
  status: VisitStatus;
  created_at: string;
}

export interface LandingPageData {
  settings: SchoolSettings;
  heroSlides: HeroSlide[];
  facilities: Facility[];
  programs: ProgramItem[];
  newsEvents: NewsEvent[];
  galleryItems: GalleryItem[];
  testimonials: Testimonial[];
  isDemoMode: boolean;
}
