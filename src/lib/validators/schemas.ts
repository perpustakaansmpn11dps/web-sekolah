import { z } from "zod";

const optionalSafeUrl = z
  .string()
  .trim()
  .max(500)
  .refine(
    (val) =>
      val === "" ||
      val.startsWith("/") ||
      val.startsWith("https://") ||
      val.startsWith("http://"),
    "URL harus diawali https://, http://, atau path lokal /"
  );

export const schoolVisitSchema = z.object({
  visitor_name: z.string().trim().min(2, "Nama lengkap minimal 2 karakter").max(120),
  visitor_phone: z
    .string()
    .trim()
    .min(8, "Nomor WhatsApp/telepon tidak valid")
    .max(25),
  visitor_email: z
    .string()
    .trim()
    .email("Format email tidak valid")
    .or(z.literal("")),
  preferred_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pilih tanggal kunjungan"),
  preferred_time: z.string().trim().min(3).max(60),
  notes: z.string().trim().max(500).optional().default(""),
});

export const ppdbRegistrationSchema = z.object({
  entry_track: z.enum(["Reguler", "Prestasi", "Afirmasi"]),
  student_name: z.string().trim().min(3, "Nama siswa minimal 3 karakter").max(120),
  nisn: z.string().trim().max(20).optional().default(""),
  birth_place: z.string().trim().min(2, "Tempat lahir wajib diisi").max(80),
  birth_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Tanggal lahir wajib diisi"),
  gender: z.enum(["L", "P"]),
  previous_school: z.string().trim().min(3, "Asal sekolah wajib diisi").max(120),
  address: z.string().trim().min(5, "Alamat lengkap wajib diisi").max(400),
  parent_name: z.string().trim().min(3, "Nama orang tua/wali wajib diisi").max(120),
  parent_phone: z.string().trim().min(8, "Nomor HP/WA orang tua wajib diisi").max(25),
  parent_email: z.string().trim().email("Email orang tua tidak valid").or(z.literal("")),
  visit_schedule: z.string().trim().optional().nullable(),
  submit_now: z.boolean().optional().default(false),
});

export const schoolSettingsSchema = z.object({
  school_name: z.string().trim().min(2).max(120),
  school_level: z.enum(["SD", "SMP", "SMA", "SMK"]),
  tagline: z.string().trim().min(2).max(160),
  accreditation: z.string().trim().min(2).max(80),
  academic_year: z.string().trim().min(4).max(30),
  logo_url: optionalSafeUrl,
  principal_name: z.string().trim().min(2).max(120),
  principal_title: z.string().trim().min(2).max(80),
  principal_photo_url: optionalSafeUrl,
  principal_message: z.string().trim().min(10).max(2000),
  vision: z.string().trim().min(10).max(1000),
  mission: z.array(z.string().trim().min(3).max(400)).min(1).max(10),
  curriculum_summary: z.string().trim().min(10).max(1500),
  address: z.string().trim().min(5).max(300),
  maps_embed_url: optionalSafeUrl,
  maps_link_url: optionalSafeUrl,
  email: z.string().trim().email(),
  phone: z.string().trim().min(5).max(40),
  whatsapp_number: z.string().trim().min(8).max(25),
  service_hours: z.string().trim().min(3).max(160),
  instagram_url: optionalSafeUrl,
  youtube_url: optionalSafeUrl,
  facebook_url: optionalSafeUrl,
  tiktok_url: optionalSafeUrl,
  elearning_url: optionalSafeUrl,
  elearning_label: z.string().trim().min(2).max(80),
  ppdb_brochure_url: optionalSafeUrl,
  stats: z.object({
    years_experience: z.string().trim().min(1).max(20),
    active_students: z.string().trim().min(1).max(20),
    achievements_count: z.string().trim().min(1).max(20),
    professional_teachers: z.string().trim().min(1).max(20),
  }),
});

export const ppdbConfigSchema = z
  .object({
    academic_year: z.string().trim().min(4, "Tahun ajaran wajib diisi").max(30),
    ppdb_brochure_url: optionalSafeUrl,
    ppdb_registration_open: z.boolean(),
    ppdb_closed_message: z.string().trim().min(5, "Pesan penutupan minimal 5 karakter").max(500),
    ppdb_mode: z.enum(["internal", "external"]),
    ppdb_external_url: optionalSafeUrl,
    ppdb_external_label: z.string().trim().min(2, "Label tombol PPDB eksternal minimal 2 karakter").max(80),
    ppdb_requirements: z
      .array(z.string().trim().min(3, "Setiap syarat minimal 3 karakter").max(400))
      .min(1, "Minimal 1 syarat berkas pendaftaran")
      .max(20),
    ppdb_flow: z
      .array(z.string().trim().min(3, "Setiap langkah alur minimal 3 karakter").max(400))
      .min(1, "Minimal 1 langkah alur seleksi")
      .max(20),
    ppdb_required_docs: z
      .array(
        z.object({
          key: z.string().trim().min(2).max(50),
          label: z.string().trim().min(2, "Nama berkas minimal 2 karakter").max(120),
          required: z.boolean(),
        })
      )
      .min(1, "Minimal 1 slot berkas upload")
      .max(15),
  })
  .refine(
    (data) => data.ppdb_mode === "internal" || data.ppdb_external_url.trim().length > 0,
    {
      message: "Masukkan Link URL PPDB Daerah jika memilih mode PPDB Eksternal / Terpusat.",
      path: ["ppdb_external_url"],
    }
  );

export const newsEventSchema = z.object({
  id: z.string().uuid().optional(),
  type: z.enum(["berita", "pengumuman", "prestasi", "agenda"]),
  title: z.string().trim().min(4, "Judul minimal 4 karakter").max(180),
  slug: z.string().trim().min(3).max(200).optional(),
  excerpt: z.string().trim().min(10, "Ringkasan minimal 10 karakter").max(400),
  content: z.string().trim().min(10, "Konten minimal 10 karakter").max(10000),
  image_url: optionalSafeUrl,
  event_date: z.string().trim().min(4),
  location: z.string().trim().max(120).optional().default(""),
  is_published: z.boolean().default(true),
});

export const programSchema = z.object({
  id: z.string().uuid().optional(),
  type: z.enum(["unggulan", "ekstrakurikuler", "kurikulum"]),
  title: z.string().trim().min(3).max(120),
  summary: z.string().trim().min(5).max(300),
  description: z.string().trim().max(2000).optional().default(""),
  icon_name: z.string().trim().min(2).max(40).default("GraduationCap"),
  badge_color: z.enum(["blue", "gold", "green", "purple"]).default("blue"),
  image_url: optionalSafeUrl,
  schedule: z.string().trim().max(100).optional().default(""),
  coach_name: z.string().trim().max(100).optional().default(""),
  sort_order: z.number().int().min(0).max(999).default(0),
  is_active: z.boolean().default(true),
});

export const facilitySchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(3).max(120),
  category: z.string().trim().min(2).max(60),
  description: z.string().trim().min(5).max(500),
  icon_name: z.string().trim().min(2).max(40).default("BookOpen"),
  image_url: optionalSafeUrl,
  is_featured: z.boolean().default(true),
  sort_order: z.number().int().min(0).max(999).default(0),
  is_active: z.boolean().default(true),
});

export const gallerySchema = z.object({
  id: z.string().uuid().optional(),
  media_type: z.enum(["foto", "video"]),
  title: z.string().trim().min(3).max(140),
  category: z.string().trim().min(2).max(60),
  caption: z.string().trim().max(400).optional().default(""),
  media_url: optionalSafeUrl.refine((v) => v.length > 0, "URL media wajib diisi"),
  thumbnail_url: optionalSafeUrl,
  activity_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  is_active: z.boolean().default(true),
  sort_order: z.number().int().min(0).max(999).default(0),
});

export const heroSlideSchema = z.object({
  id: z.string().uuid().optional(),
  badge_text: z.string().trim().min(2).max(100),
  title: z.string().trim().min(4).max(140),
  highlight_text: z.string().trim().max(100).optional().default(""),
  subtitle: z.string().trim().min(10).max(400),
  image_url: optionalSafeUrl.refine((v) => v.length > 0, "Gambar slide wajib diisi"),
  cta_primary_label: z.string().trim().min(2).max(50),
  cta_primary_href: optionalSafeUrl,
  cta_secondary_label: z.string().trim().min(2).max(50),
  cta_secondary_href: optionalSafeUrl,
  sort_order: z.number().int().min(0).max(99).default(0),
  is_active: z.boolean().default(true),
});

export const portalLinksSchema = z.object({
  portal_links: z
    .array(
      z.object({
        id: z.string().trim().min(1).max(60),
        label: z.string().trim().min(2, "Nama menu minimal 2 karakter").max(80),
        category: z.string().trim().min(2, "Kategori minimal 2 karakter").max(50),
        description: z.string().trim().max(240).default(""),
        url: z
          .string()
          .trim()
          .min(1, "URL tujuan wajib diisi")
          .max(500)
          .refine(
            (val) =>
              val.startsWith("https://") ||
              val.startsWith("http://") ||
              val.startsWith("/"),
            "URL harus diawali https://, http://, atau /"
          ),
      })
    )
    .max(30),
});

export const searchQuerySchema = z.object({
  q: z.string().trim().min(2).max(80),
});
