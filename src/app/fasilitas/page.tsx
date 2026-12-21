import { getLandingPageData } from "@/lib/data/school-queries";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { FacilitiesSection } from "@/components/landing/FacilitiesSection";

export const revalidate = 60;

export default async function FasilitasPage() {
  const data = await getLandingPageData();

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <SiteHeader settings={data.settings} activePath="/fasilitas" />
      <main className="flex-1">
        <FacilitiesSection facilities={data.facilities} defaultShowAll />
      </main>
      <SiteFooter settings={data.settings} />
    </div>
  );
}
