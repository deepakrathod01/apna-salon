import React from "react";
import { getGalleryImages } from "@/lib/db/repository";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { GalleryShowcase } from "@/components/public/GalleryShowcase";

export const dynamic = "force-dynamic";

export const metadata = buildPageMetadata({
  title: "Men's Lounge Gallery & Lookbook",
  description:
    "View Apna Salon men's grooming lounge interiors, skin fades, beard styling, and skincare rituals.",
  path: "/gallery",
});

export default async function GalleryPage() {
  const images = await getGalleryImages(false);

  return (
    <section className="bg-[#05070B] py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-12 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#60A5FA]">
            Visual Lookbook
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl text-white">
            Salon Gallery
          </h1>
          <p className="text-base text-[#94A3B8]">
            Explore our men&apos;s grooming lounge and curated haircut &amp; beard
            inspiration. Upload real shop photography anytime via Admin.
          </p>
        </div>

        <GalleryShowcase images={images} />
      </div>
    </section>
  );
}
