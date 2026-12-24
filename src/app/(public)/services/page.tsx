import React from "react";
import {
  getBusinessSettings,
  getCategories,
  getServices,
} from "@/lib/db/repository";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { ServicesDirectory } from "@/components/public/ServicesDirectory";

export const dynamic = "force-dynamic";

export const metadata = buildPageMetadata({
  title: "Men's Grooming Services",
  description:
    "Explore men's haircuts, skin fades, beard sculpting, hot-towel shaves, scalp spa, keratin, and facials at Apna Salon.",
  path: "/services",
});

export default async function ServicesPage() {
  const [settings, categories, services] = await Promise.all([
    getBusinessSettings(),
    getCategories(false),
    getServices(false),
  ]);

  return (
    <section className="bg-[#05070B] py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-12 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#60A5FA]">
            Men&apos;s Grooming Menu
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl text-white">
            Salon Services
          </h1>
          <p className="text-base text-[#94A3B8] leading-relaxed">
            Precision haircuts, fades, beard sculpting, and skincare built specifically
            for men. All prices shown are editable sample rates in Admin.
          </p>
        </div>

        <ServicesDirectory
          categories={categories}
          services={services}
          currencySymbol={settings.currency_symbol}
        />
      </div>
    </section>
  );
}
