"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Clock, Search } from "lucide-react";
import { Offer, Service, ServiceCategory } from "@/types/salon";
import { MotionSpringCard } from "@/components/ui/MotionReveal";
import { scrollToSectionById } from "@/lib/utils/scroll";

interface ServicesDirectoryProps {
  categories: ServiceCategory[];
  services: Service[];
  offers?: Offer[];
  currencySymbol: string;
}

export function ServicesDirectory({
  categories,
  services,
  currencySymbol,
}: ServicesDirectoryProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c.name])),
    [categories]
  );

  const filtered = useMemo(() => {
    return services.filter((srv) => {
      if (selectedCategory !== "all" && srv.category_id !== selectedCategory) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          srv.name.toLowerCase().includes(q) ||
          srv.description.toLowerCase().includes(q) ||
          (categoryMap.get(srv.category_id) || "").toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [services, selectedCategory, searchQuery, categoryMap]);

  return (
    <div className="space-y-5">
      <div className="space-y-3 border-b border-[#1E293B] pb-4">
        <div className="relative max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search haircuts, fades, beard, facials..."
            aria-label="Search salon services"
            className="w-full border border-[#1E293B] bg-[#0F172A] pl-10 pr-4 py-3 text-sm text-white placeholder:text-[#64748B] focus:border-[#3B82F6] focus:outline-none"
          />
        </div>

        <div className="flex flex-nowrap overflow-x-auto no-scrollbar gap-2 pb-1">
          {[{ id: "all", name: "All Categories" }, ...categories].map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`relative shrink-0 whitespace-nowrap px-4 py-2 rounded-full text-xs font-semibold tracking-wide transition ${active ? "text-white" : "text-[#94A3B8] hover:text-white"
                  }`}
              >
                {active && (
                  <motion.span
                    layoutId="service-category-pill"
                    transition={{ type: "spring", stiffness: 360, damping: 28 }}
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-[#2563EB] to-[#3B82F6]"
                  />
                )}
                {!active && (
                  <span className="absolute inset-0 rounded-full border border-[#1E293B] bg-[#0F172A]" />
                )}
                <span className="relative z-10">{cat.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="border border-[#1E293B] bg-[#0F172A] p-12 text-center space-y-3">
          <p className="font-editorial text-2xl text-white">
            No matching services found
          </p>
          <p className="text-sm text-[#94A3B8]">
            Try clearing your search or selecting a different category.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("all");
              setSearchQuery("");
            }}
            className="mt-2 inline-block border border-[#3B82F6] text-[#60A5FA] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-7">
          {filtered.map((srv, idx) => (
            <MotionSpringCard key={srv.id} className="h-full">
              <article className="group flex flex-col h-full bg-gradient-to-b from-[#0F172A] to-[#05070B] border border-[#1E293B] hover:border-[#3B82F6] transition">
                <div className="relative w-full aspect-[16/10] overflow-hidden bg-[#0B1120]">
                  <Image
                    src={srv.image_url}
                    alt={srv.name}
                    fill
                    loading="eager"
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>

                <div className="flex flex-1 flex-col p-3 sm:p-6">
                  <div className="flex items-center justify-between gap-1 text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.14em] sm:tracking-[0.18em] text-[#60A5FA]">
                    <span className="truncate">{categoryMap.get(srv.category_id)}</span>
                    <span className="hidden sm:inline text-[#64748B]">Men&apos;s Lounge</span>
                  </div>
                  <h2 className="mt-1 sm:mt-2 font-editorial text-lg sm:text-2xl leading-tight text-white">
                    {srv.name}
                  </h2>
                  <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[#94A3B8] line-clamp-2 flex-1">
                    {srv.description}
                  </p>

                  <div className="mt-3 sm:mt-6 pt-2.5 sm:pt-4 border-t border-[#1E293B] flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs sm:text-base font-bold text-white">
                        {srv.price_type === "starting_from" ? "From " : ""}
                        {currencySymbol}
                        {srv.price.toLocaleString("en-IN")}
                      </p>
                      <p className="flex items-center gap-1 text-[10px] sm:text-xs text-[#64748B] mt-0.5">
                        <Clock className="h-2.5 w-2.5 sm:h-3 sm:w-3 text-[#3B82F6]" />
                        <span>{srv.duration_minutes}m</span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        window.dispatchEvent(
                          new CustomEvent("apna:select-service", {
                            detail: {
                              serviceId: srv.id,
                              categoryId: srv.category_id,
                            },
                          })
                        );
                        if (!scrollToSectionById("book", "smooth")) {
                          window.location.href = `/book?service=${srv.id}`;
                        }
                      }}
                      className="bg-gradient-to-r from-[#2563EB] to-[#3B82F6] text-white px-2.5 sm:px-4 py-1.5 sm:py-2.5 text-[10px] sm:text-xs font-bold uppercase tracking-[0.12em] hover:brightness-110 transition shrink-0"
                    >
                      Book
                    </button>
                  </div>
                </div>
              </article>
            </MotionSpringCard>
          ))}
        </div>
      )}
    </div>
  );
}
