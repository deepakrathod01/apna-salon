"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { GalleryImage } from "@/types/salon";
import { GALLERY_CATEGORY_LABELS } from "@/config/salon.config";
import { MotionSpringCard } from "@/components/ui/MotionReveal";

export function GalleryShowcase({ images }: { images: GalleryImage[] }) {
  const prefersReducedMotion = useReducedMotion();
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { stiffness: 200, damping: 30 });
  const skewY = useTransform(smoothVelocity, [-1800, 0, 1800], [-2.5, 0, 2.5]);

  const filtered =
    activeCategory === "all"
      ? images
      : images.filter((img) => img.category === activeCategory);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowRight") {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev + 1) % filtered.length
        );
      }
      if (e.key === "ArrowLeft") {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev - 1 + filtered.length) % filtered.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIdx, filtered.length]);

  const activeItem = lightboxIdx !== null ? filtered[lightboxIdx] : null;

  return (
    <div className="space-y-5">
      <div className="flex flex-nowrap overflow-x-auto no-scrollbar gap-2 border-b border-[#1E293B] pb-3">
        {Object.entries(GALLERY_CATEGORY_LABELS).map(([key, label]) => {
          const active = activeCategory === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => {
                setActiveCategory(key);
                setLightboxIdx(null);
              }}
              className={`relative shrink-0 whitespace-nowrap px-4 py-2 rounded-full text-xs font-semibold tracking-wide transition ${
                active ? "text-white" : "text-[#94A3B8] hover:text-white"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="gallery-category-pill"
                  transition={{ type: "spring", stiffness: 360, damping: 28 }}
                  className="absolute inset-0 rounded-full bg-gradient-to-r from-[#2563EB] to-[#3B82F6]"
                />
              )}
              {!active && (
                <span className="absolute inset-0 rounded-full border border-[#1E293B] bg-[#0F172A]" />
              )}
              <span className="relative z-10">{label}</span>
            </button>
          );
        })}
      </div>

      {/* Scroll-Velocity Masonry Grid (zero cropping for portrait & landscape) */}
      <motion.div
        style={prefersReducedMotion ? undefined : { skewY }}
        className="columns-2 lg:columns-3 gap-3 sm:gap-5 space-y-3 sm:space-y-5 will-change-transform"
      >
        {filtered.map((item, idx) => (
          <MotionSpringCard key={item.id} className="break-inside-avoid">
            <motion.button
              type="button"
              layoutId={`gallery-card-${item.id}`}
              onClick={() => setLightboxIdx(idx)}
              className="group w-full text-left border border-[#1E293B] bg-[#0F172A] overflow-hidden focus:outline-none hover:border-[#3B82F6] transition block"
            >
              <div className="relative w-full overflow-hidden bg-[#0B1120]">
                <Image
                  src={item.image_url}
                  alt={item.title}
                  width={1280}
                  height={960}
                  loading="eager"
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 33vw"
                  className="w-full h-auto block transition duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-2.5 sm:p-4 space-y-0.5 sm:space-y-1">
                <p className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.14em] sm:tracking-[0.18em] text-[#60A5FA]">
                  {GALLERY_CATEGORY_LABELS[item.category] || item.category}
                </p>
                <h2 className="font-editorial text-base sm:text-2xl leading-tight text-white">
                  {item.title}
                </h2>
                {item.caption && (
                  <p className="hidden sm:block text-xs text-[#94A3B8]">{item.caption}</p>
                )}
              </div>
            </motion.button>
          </MotionSpringCard>
        ))}
      </motion.div>

      {/* Shared-Element layoutId Lightbox */}
      <AnimatePresence>
        {activeItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#05070B]/95 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-label={activeItem.title}
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Close gallery preview"
              className="absolute top-6 right-6 p-2 text-white hover:text-[#60A5FA] transition"
            >
              <X className="h-7 w-7" />
            </button>

            {filtered.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx(
                      ((lightboxIdx ?? 0) - 1 + filtered.length) % filtered.length
                    )
                  }
                  aria-label="Previous image"
                  className="absolute left-4 sm:left-8 p-2 text-white hover:text-[#60A5FA] transition"
                >
                  <ChevronLeft className="h-8 w-8" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx(((lightboxIdx ?? 0) + 1) % filtered.length)
                  }
                  aria-label="Next image"
                  className="absolute right-4 sm:right-8 p-2 text-white hover:text-[#60A5FA] transition"
                >
                  <ChevronRight className="h-8 w-8" />
                </button>
              </>
            )}

            <motion.div
              layoutId={`gallery-card-${activeItem.id}`}
              transition={{ type: "spring", stiffness: 260, damping: 26 }}
              className="max-w-4xl w-full space-y-4"
            >
              <div className="relative aspect-[16/10] w-full bg-[#05070B] border border-[#3B82F6]/45 overflow-hidden">
                <Image
                  src={activeItem.image_url}
                  alt={activeItem.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 896px"
                  className="object-contain"
                />
              </div>
              <div className="text-center text-white">
                <h3 className="font-editorial text-2xl">{activeItem.title}</h3>
                {activeItem.caption && (
                  <p className="mt-1 text-sm text-[#94A3B8]">{activeItem.caption}</p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
