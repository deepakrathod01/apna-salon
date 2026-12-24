import React from "react";
import {
  getBusinessSettings,
  getCategories,
  getServices,
  getStaff,
} from "@/lib/db/repository";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { BookingWizard } from "@/components/booking/BookingWizard";

export const dynamic = "force-dynamic";

export const metadata = buildPageMetadata({
  title: "Book Your Chair",
  description:
    "Reserve your haircut, skin fade, beard sculpt, hot-towel shave, or facial online at Apna Salon.",
  path: "/book",
});

export default async function BookPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const params = await searchParams;
  const [settings, categories, services, staff] = await Promise.all([
    getBusinessSettings(),
    getCategories(false),
    getServices(false),
    getStaff(false),
  ]);

  return (
    <section className="bg-[#05070B] py-14 lg:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#60A5FA]">
            Online Reservations
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl text-white">
            Book Your Chair
          </h1>
          <p className="text-sm sm:text-base text-[#94A3B8]">
            Choose your service, master barber, and preferred slot. Instant booking
            reference generated on confirmation.
          </p>
        </div>

        <BookingWizard
          categories={categories}
          services={services}
          staff={staff}
          settings={settings}
          initialServiceId={params.service}
        />
      </div>
    </section>
  );
}
