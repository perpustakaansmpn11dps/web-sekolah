import type { Metadata } from "next";
import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sekolah Berprestasi — Portal Resmi & PPDB Online",
  description:
    "Website resmi sekolah: profil kurikulum, program unggulan, ekstrakurikuler, sarana prasarana, berita, galeri kegiatan, serta PPDB Online.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen antialiased bg-white text-[#0f294a]">
        {children}
      </body>
    </html>
  );
}
