import React from "react";
import { getBusinessSettings, getServices } from "@/lib/db/repository";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { MobileQuickBar } from "@/components/layout/MobileQuickBar";
import { ScrollProgressBar } from "@/components/ui/MotionReveal";
import { buildBeautySalonJsonLd } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, services] = await Promise.all([
    getBusinessSettings(),
    getServices(false),
  ]);
  const jsonLd = buildBeautySalonJsonLd(settings, services);

  return (
    <div className="relative flex min-h-screen flex-col bg-[#05070B] text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ScrollProgressBar />
      <div className="relative z-10 flex min-h-screen flex-col">
        <SiteHeader settings={settings} />
        <main className="flex-1">{children}</main>
        <SiteFooter settings={settings} />
        <MobileQuickBar phone={settings.phone} />
      </div>
    </div>
  );
}
