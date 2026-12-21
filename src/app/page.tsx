import { getLandingPageData } from "@/lib/data/school-queries";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { HeroSection } from "@/components/landing/HeroSection";
import { PrincipalSection } from "@/components/landing/PrincipalSection";
import { FacilitiesSection } from "@/components/landing/FacilitiesSection";
import { ProgramsSection } from "@/components/landing/ProgramsSection";
import { NewsEventsSection } from "@/components/landing/NewsEventsSection";
import { GallerySection } from "@/components/landing/GallerySection";
import { StatsTestimonialsSection } from "@/components/landing/StatsTestimonialsSection";
import { ContactLocationSection } from "@/components/landing/ContactLocationSection";

export const revalidate = 60;

export default async function HomePage() {
  const data = await getLandingPageData();

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <SiteHeader settings={data.settings} activePath="/" />
      <main className="flex-1">
        <HeroSection slides={data.heroSlides} settings={data.settings} />
        <PrincipalSection settings={data.settings} />
        <FacilitiesSection facilities={data.facilities} />
        <ProgramsSection programs={data.programs} settings={data.settings} />
        <NewsEventsSection items={data.newsEvents} />
        <GallerySection items={data.galleryItems} />
        <StatsTestimonialsSection
          settings={data.settings}
          testimonials={data.testimonials}
        />
        <ContactLocationSection settings={data.settings} />
      </main>
      <SiteFooter settings={data.settings} />
    </div>
  );
}
