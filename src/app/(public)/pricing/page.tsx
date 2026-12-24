import React from "react";
import Link from "next/link";
import { Clock } from "lucide-react";
import {
  getBusinessSettings,
  getCategories,
  getServices,
} from "@/lib/db/repository";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export const metadata = buildPageMetadata({
  title: "Men's Pricing & Rate Card",
  description:
    "Transparent men's salon pricing for haircuts, skin fades, beard sculpting, hot-towel shaves, scalp spa, and facials at Apna Salon.",
  path: "/pricing",
});

export default async function PricingPage() {
  const [settings, categories, services] = await Promise.all([
    getBusinessSettings(),
    getCategories(false),
    getServices(false),
  ]);

  return (
    <section className="bg-[#05070B] py-16 lg:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-14 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#60A5FA]">
            Transparent Rate Card
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl text-white">
            Men&apos;s Service Pricing
          </h1>
          <p className="text-base text-[#94A3B8]">
            Honest, upfront pricing with zero hidden charges.{" "}
            <span className="text-[#64748B]">
              (Sample Indian men&apos;s salon rates — editable in Admin.)
            </span>
          </p>
        </div>

        <div className="space-y-14">
          {categories.map((cat) => {
            const catServices = services.filter((s) => s.category_id === cat.id);
            if (catServices.length === 0) return null;

            return (
              <div key={cat.id} className="space-y-4">
                <div className="border-b border-[#3B82F6]/60 pb-3 flex items-baseline justify-between">
                  <h2 className="font-editorial text-3xl text-white">
                    {cat.name}
                  </h2>
                  <span className="text-xs text-[#64748B]">
                    {catServices.length} {catServices.length === 1 ? "service" : "services"}
                  </span>
                </div>

                <div className="divide-y divide-[#1E293B]">
                  {catServices.map((srv) => (
                    <div
                      key={srv.id}
                      className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1 max-w-2xl">
                        <h3 className="font-editorial text-2xl text-white">
                          {srv.name}
                        </h3>
                        <p className="text-sm text-[#94A3B8]">{srv.description}</p>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-6 shrink-0">
                        <div className="text-left sm:text-right">
                          <p className="text-lg font-bold text-white">
                            {srv.price_type === "starting_from" ? "From " : ""}
                            {settings.currency_symbol}
                            {srv.price.toLocaleString("en-IN")}
                          </p>
                          <p className="flex items-center sm:justify-end gap-1 text-xs text-[#64748B]">
                            <Clock className="h-3 w-3 text-[#3B82F6]" />
                            {srv.duration_minutes} mins
                          </p>
                        </div>
                        <Link
                          href={`/book?service=${srv.id}`}
                          className="border border-[#3B82F6] px-4 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-[#60A5FA] hover:bg-[#2563EB] hover:text-white transition"
                        >
                          Book Now
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
