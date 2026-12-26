"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Calendar, Clock, MessageCircle, Scissors, Sparkles, UserCheck } from "lucide-react";
import { BusinessSettings, Service, StaffMember } from "@/types/salon";
import { scrollToSectionById } from "@/lib/utils/scroll";

interface StyleLook {
  id: string;
  name: string;
  group: "cuts" | "beard";
  image: string;
  spec: string;
  bestFor: string;
  serviceId: string;
  serviceLabel: string;
  price: number;
}

const STYLE_LOOKS: StyleLook[] = [
  {
    id: "mid-skin-fade",
    name: "Mid Skin Fade",
    group: "cuts",
    image: "/images/10-fade-mid-skin.jpg",
    spec: "0 → 1.5 Mid Fade · Textured Matte Crown",
    bestFor: "Sharp jawline contrast & clean everyday look",
    serviceId: "srv-haircut",
    serviceLabel: "Haircut",
    price: 120,
  },
  {
    id: "low-taper-fade",
    name: "Low Taper Fade",
    group: "cuts",
    image: "/images/11-fade-low-taper.jpg",
    spec: "Low Temple & Nape Taper · Natural Volume",
    bestFor: "Thick hair & clean office-to-weekend styling",
    serviceId: "srv-haircut",
    serviceLabel: "Haircut",
    price: 120,
  },
  {
    id: "french-crop",
    name: "Textured French Crop",
    group: "cuts",
    image: "/images/12-cut-french-crop.jpg",
    spec: "Cropped Fringe · Matte Clay Texture",
    bestFor: "Low-maintenance sharp front texture",
    serviceId: "srv-haircut",
    serviceLabel: "Haircut",
    price: 120,
  },
  {
    id: "executive-sidepart",
    name: "Executive Side Part",
    group: "cuts",
    image: "/images/13-cut-executive-sidepart.jpg",
    spec: "Scissor Taper · Crisp Defined Part",
    bestFor: "Classic, polished professional silhouette",
    serviceId: "srv-wash-haircut",
    serviceLabel: "Hair Wash + Haircut",
    price: 150,
  },
  {
    id: "curly-drop-fade",
    name: "Curly Drop Fade",
    group: "cuts",
    image: "/images/14-cut-curly-drop-fade.jpg",
    spec: "Defined Natural Curls · Curved Drop Fade",
    bestFor: "Wavy or curly hair with clean side contour",
    serviceId: "srv-haircut",
    serviceLabel: "Haircut",
    price: 120,
  },
  {
    id: "modern-pompadour",
    name: "Modern Pompadour",
    group: "cuts",
    image: "/images/15-cut-modern-pompadour.jpg",
    spec: "Volume Front Lift · High Taper Sides",
    bestFor: "Adding height & lengthening rounder face shapes",
    serviceId: "srv-wash-haircut",
    serviceLabel: "Hair Wash + Haircut",
    price: 150,
  },
  {
    id: "buzz-lineup",
    name: "Buzz & Razor Line-Up",
    group: "cuts",
    image: "/images/16-cut-buzz-lineup.jpg",
    spec: "Uniform Guard · Sharp Forehead Line-Up",
    bestFor: "Zero-fuss sharp athletic finish",
    serviceId: "srv-haircut",
    serviceLabel: "Haircut",
    price: 120,
  },
  {
    id: "boxed-beard",
    name: "Fade + Boxed Beard",
    group: "beard",
    image: "/images/26-beard-boxed-portrait.jpg",
    spec: "Skin Fade · Straight-Razor Cheek & Jaw Line",
    bestFor: "Full beard symmetry & bold jawline structure",
    serviceId: "srv-haircut-beard",
    serviceLabel: "Haircut + Beard",
    price: 170,
  },
  {
    id: "stubble-fade",
    name: "Designer Stubble Fade",
    group: "beard",
    image: "/images/27-beard-stubble-fade.jpg",
    spec: "3-Day Stubble · Blended Sideburns",
    bestFor: "Clean sculpted shadow without heavy bulk",
    serviceId: "srv-beard",
    serviceLabel: "Beard",
    price: 70,
  },
  {
    id: "grey-blending",
    name: "Natural Grey Blending",
    group: "beard",
    image: "/images/39-colour-grey-blending.jpg",
    spec: "Ammonia-Free Natural Tone · Hair & Beard",
    bestFor: "Subtle natural coverage with zero harsh lines",
    serviceId: "srv-hair-beard-colour",
    serviceLabel: "Hair + Beard Colour",
    price: 350,
  },
];

interface StyleAndSalonStudioProps {
  services: Service[];
  staff: StaffMember[];
  settings: BusinessSettings;
}

export function StyleAndSalonStudio({
  services,
  staff,
  settings,
}: StyleAndSalonStudioProps) {
  const [groupFilter, setGroupFilter] = useState<"all" | "cuts" | "beard">("all");
  const [selectedStyleId, setSelectedStyleId] = useState<string>(STYLE_LOOKS[0].id);
  const [selectedBarberId, setSelectedBarberId] = useState<string>(
    staff[0]?.id || "any"
  );
  const [nextSlots, setNextSlots] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const visibleLooks = useMemo(
    () =>
      groupFilter === "all"
        ? STYLE_LOOKS
        : STYLE_LOOKS.filter((l) => l.group === groupFilter),
    [groupFilter]
  );

  const activeLook = useMemo(
    () => STYLE_LOOKS.find((l) => l.id === selectedStyleId) || STYLE_LOOKS[0],
    [selectedStyleId]
  );

  const matchedService = useMemo(
    () =>
      services.find((s) => s.id === activeLook.serviceId) ||
      services.find((s) => s.id === "srv-haircut") ||
      services[0],
    [services, activeLook.serviceId]
  );

  const activeBarber = useMemo(
    () => staff.find((m) => m.id === selectedBarberId) || null,
    [staff, selectedBarberId]
  );

  useEffect(() => {
    if (!matchedService?.id) return;
    let cancelled = false;
    setLoadingSlots(true);
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dateStr = tomorrow.toISOString().slice(0, 10);

    fetch(
      `/api/availability?date=${encodeURIComponent(dateStr)}&serviceId=${encodeURIComponent(
        matchedService.id
      )}&staffId=${encodeURIComponent(selectedBarberId)}`
    )
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        const open = Array.isArray(data.slots)
          ? data.slots
              .filter((s: { available: boolean; label: string }) => s.available)
              .slice(0, 4)
              .map((s: { label: string }) => s.label)
          : [];
        setNextSlots(open);
      })
      .catch(() => {
        if (!cancelled) setNextSlots([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingSlots(false);
      });

    return () => {
      cancelled = true;
    };
  }, [matchedService?.id, selectedBarberId]);

  const handleBookLook = () => {
    if (matchedService) {
      window.dispatchEvent(
        new CustomEvent("apna:select-service", {
          detail: {
            serviceId: matchedService.id,
            categoryId: matchedService.category_id,
          },
        })
      );
    }
    scrollToSectionById("book");
  };

  const whatsappText = encodeURIComponent(
    `Hi Apna Salon! I'd like to book the "${activeLook.name}" (${activeLook.serviceLabel} - ${settings.currency_symbol}${
      matchedService?.price ?? activeLook.price
    })${activeBarber ? ` with ${activeBarber.name}` : ""}.`
  );

  return (
    <div className="space-y-5">
      {/* Filter Pills + Style Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {[
            { id: "all", label: "All Looks" },
            { id: "cuts", label: "Fades & Cuts" },
            { id: "beard", label: "Beard & Colour" },
          ].map((tab) => {
            const active = groupFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  const nextGroup = tab.id as "all" | "cuts" | "beard";
                  setGroupFilter(nextGroup);
                  const first =
                    nextGroup === "all"
                      ? STYLE_LOOKS[0]
                      : STYLE_LOOKS.find((l) => l.group === nextGroup);
                  if (first) setSelectedStyleId(first.id);
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold uppercase tracking-[0.14em] transition ${
                  active
                    ? "bg-[#2563EB] text-white"
                    : "border border-[#1E293B] bg-[#0F172A] text-[#94A3B8] hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
        <span className="text-[11px] text-[#94A3B8]">
          Tap any style to preview barber specs &amp; live slots
        </span>
      </div>

      {/* Horizontal Thumbnail Strip */}
      <div className="flex gap-2.5 overflow-x-auto pb-1">
        {visibleLooks.map((look) => {
          const isSelected = look.id === activeLook.id;
          return (
            <button
              key={look.id}
              type="button"
              onClick={() => setSelectedStyleId(look.id)}
              className={`shrink-0 w-32 sm:w-36 text-left border transition overflow-hidden ${
                isSelected
                  ? "border-[#3B82F6] bg-[#1E293B]/60"
                  : "border-[#1E293B] bg-[#0F172A] hover:border-[#3B82F6]/60"
              }`}
            >
              <div className="relative aspect-[4/5] w-full bg-[#05070B]">
                <Image
                  src={look.image}
                  alt={look.name}
                  fill
                  sizes="144px"
                  className="object-cover object-top"
                />
              </div>
              <div className="p-2">
                <p className="text-xs font-semibold text-white truncate">{look.name}</p>
                <p className="text-[10px] text-[#60A5FA]">
                  {settings.currency_symbol}
                  {look.price}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Interactive Split Studio: Selected Style + Barber & Live Slot Match */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <motion.div
          key={activeLook.id}
          initial={{ opacity: 0.7 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25 }}
          className="lg:col-span-5 border border-[#1E293B] bg-[#0F172A] overflow-hidden flex flex-col"
        >
          <div className="relative aspect-[4/5] w-full bg-[#05070B]">
            <Image
              src={activeLook.image}
              alt={activeLook.name}
              fill
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="object-cover object-top"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#05070B] via-[#05070B]/70 to-transparent p-4">
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#60A5FA]">
                <Scissors className="h-3 w-3" /> {activeLook.serviceLabel} ·{" "}
                {settings.currency_symbol}
                {matchedService?.price ?? activeLook.price}
              </span>
              <h3 className="font-editorial text-2xl sm:text-3xl text-white mt-0.5">
                {activeLook.name}
              </h3>
            </div>
          </div>
          <div className="p-4 space-y-2 text-xs border-t border-[#1E293B]">
            <p className="text-[#CBD5E1]">
              <span className="text-[#60A5FA] font-semibold">Barber Spec:</span>{" "}
              {activeLook.spec}
            </p>
            <p className="text-[#94A3B8]">
              <span className="text-white font-semibold">Best For:</span>{" "}
              {activeLook.bestFor}
            </p>
          </div>
        </motion.div>

        <div className="lg:col-span-7 border border-[#1E293B] bg-[#0F172A] p-5 sm:p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#60A5FA]">
                <UserCheck className="h-4 w-4" /> Choose Your Barber
              </p>
              <span className="text-[11px] text-[#94A3B8]">
                {settings.locality}, {settings.city}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {staff.map((barber) => {
                const selected = selectedBarberId === barber.id;
                return (
                  <button
                    key={barber.id}
                    type="button"
                    onClick={() => setSelectedBarberId(barber.id)}
                    className={`text-left p-3.5 border transition flex items-center gap-3.5 ${
                      selected
                        ? "border-[#3B82F6] bg-[#1E293B]/70"
                        : "border-[#1E293B] bg-[#05070B] hover:border-[#3B82F6]/60"
                    }`}
                  >
                    {barber.image_url && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={barber.image_url}
                        alt={barber.name}
                        className="h-16 w-14 shrink-0 object-cover object-top border border-[#1E293B]"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-[#60A5FA] truncate">
                        {barber.role}
                      </p>
                      <p className="font-editorial text-xl text-white truncate">
                        {barber.name}
                      </p>
                      <p className="text-[11px] text-[#94A3B8] line-clamp-1">
                        {barber.bio}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="border-t border-[#1E293B] pt-4 space-y-2.5">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#94A3B8]">
                <Clock className="h-3.5 w-3.5 text-[#3B82F6]" /> Next Open Chair Times (Tomorrow)
              </p>
              {loadingSlots ? (
                <p className="text-xs text-[#64748B]">Checking live slots...</p>
              ) : nextSlots.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {nextSlots.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={handleBookLook}
                      className="px-3 py-1.5 text-xs font-semibold border border-[#1E293B] bg-[#05070B] text-emerald-300 hover:border-[#3B82F6] transition"
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#94A3B8]">
                  Tap Book This Style to inspect all 14 days of open slots.
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2 border-t border-[#1E293B]">
            <button
              type="button"
              onClick={handleBookLook}
              className="flex-1 min-w-[180px] inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#2563EB] to-[#3B82F6] text-white px-5 py-3 text-xs font-bold uppercase tracking-[0.16em] hover:brightness-110 transition"
            >
              <Calendar className="h-4 w-4" />
              <span>Book This Style ({settings.currency_symbol}{matchedService?.price ?? activeLook.price})</span>
            </button>
            <a
              href={`https://wa.me/${settings.whatsapp_number.replace(/\D/g, "")}?text=${whatsappText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 border border-emerald-500/40 bg-emerald-500/10 text-emerald-300 px-4 py-3 text-xs font-semibold uppercase tracking-[0.14em] hover:bg-emerald-500/20 transition"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Ask on WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
