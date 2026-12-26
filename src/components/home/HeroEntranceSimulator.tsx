"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { ArrowRight, Calendar, ChevronDown, Scissors } from "lucide-react";

interface HeroEntranceSimulatorProps {
  locality: string;
  city: string;
}

export function HeroEntranceSimulator({
  locality,
  city,
}: HeroEntranceSimulatorProps) {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [isMobile, setIsMobile] = useState(false);
  const [mobileOpened, setMobileOpened] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // Desktop scroll-driven transforms
  const leftDoorX = useTransform(scrollYProgress, [0.02, 0.52], ["0%", "-104%"]);
  const rightDoorX = useTransform(scrollYProgress, [0.02, 0.52], ["0%", "104%"]);
  const leftDoorRotate = useTransform(scrollYProgress, [0.02, 0.52], [0, -16]);
  const rightDoorRotate = useTransform(scrollYProgress, [0.02, 0.52], [0, 16]);
  const doorBrandingOpacity = useTransform(scrollYProgress, [0, 0.22], [1, 0]);
  const doorBrandingScale = useTransform(scrollYProgress, [0, 0.26], [1, 0.9]);
  const doorSeamOpacity = useTransform(scrollYProgress, [0, 0.14, 0.32], [0.9, 1, 0]);
  const scrollPromptOpacity = useTransform(scrollYProgress, [0, 0.16], [1, 0]);
  const imageScale = useTransform(scrollYProgress, [0.02, 0.85], [1.24, 1.02]);
  const imageOverlayOpacity = useTransform(scrollYProgress, [0.02, 0.65], [0.75, 0.3]);
  const heroContentOpacity = useTransform(scrollYProgress, [0.42, 0.78], [0, 1]);
  const heroContentY = useTransform(scrollYProgress, [0.42, 0.78], [36, 0]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (prefersReducedMotion || isMobile) return;
    const x = (e.clientX / window.innerWidth - 0.5) * -14;
    const y = (e.clientY / window.innerHeight - 0.5) * -14;
    setParallax({ x, y });
  };

  if (prefersReducedMotion) {
    return (
      <section className="relative bg-gradient-to-b from-[#05070B] via-[#0B1120] to-[#05070B] border-b border-[#1E293B]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 border border-[#3B82F6]/40 bg-[#0F172A] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#60A5FA]">
              <Scissors className="h-3 w-3" />
              <span>Precision Barbering · Zero Wait</span>
            </div>
            <h1 className="font-editorial text-4xl sm:text-6xl leading-[1.02] text-white">
              Sharp Fades.{" "}
              <span className="italic bg-gradient-to-r from-[#3B82F6] to-white bg-clip-text text-transparent">
                Cold Steel.
              </span>{" "}
              Pure Craft.
            </h1>
            <p className="max-w-xl text-base text-[#94A3B8]">
              {locality}, {city}&apos;s dedicated men&apos;s grooming lounge.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/#book"
                className="inline-flex items-center gap-2 bg-[#2563EB] text-white px-6 py-3.5 text-xs font-bold uppercase tracking-[0.16em]"
              >
                <Calendar className="h-4 w-4" />
                <span>Book Chair</span>
              </Link>
              <Link
                href="/#services"
                className="inline-flex items-center gap-2 border border-[#1E293B] bg-[#0F172A] text-white px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em]"
              >
                <span>Services</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
          <div className="lg:col-span-6 relative aspect-[16/10] border border-[#1E293B] overflow-hidden">
            <Image
              src="/images/mens-lounge-hero.jpg"
              alt="Apna Salon Men's Grooming Lounge"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>
    );
  }

  // Mobile Tap-to-Open Experience (No scroll-trap on phones)
  if (isMobile) {
    return (
      <section
        onClick={() => {
          if (!mobileOpened) setMobileOpened(true);
        }}
        className="relative h-[calc(100svh-4rem)] min-h-[540px] max-h-[760px] w-full overflow-hidden bg-[#05070B]"
        aria-label="Tap to Step Inside Apna Salon"
      >
        <motion.div
          animate={{ scale: mobileOpened ? 1.02 : 1.16 }}
          transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0"
        >
          <Image
            src="/images/mens-lounge-hero.jpg"
            alt="Inside Apna Salon Men's Grooming Lounge"
            fill
            priority
            sizes="100vw"
            className="object-cover contrast-[1.06]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#05070B] via-[#05070B]/55 to-[#05070B]/40" />
        </motion.div>

        {/* Settled Hero Content on Mobile */}
        <motion.div
          initial={false}
          animate={{
            opacity: mobileOpened ? 1 : 0,
            y: mobileOpened ? 0 : 28,
          }}
          transition={{ duration: 0.7, delay: mobileOpened ? 0.25 : 0, ease: [0.22, 1, 0.36, 1] }}
          className={`relative z-10 flex h-full items-center px-5 ${
            mobileOpened ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 border border-[#3B82F6]/45 bg-[#0F172A]/90 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#60A5FA]">
              <Scissors className="h-3 w-3" />
              <span>Men&apos;s Grooming · Zero Wait</span>
            </div>
            <h1 className="font-editorial text-4xl sm:text-5xl leading-[1.03] text-white">
              Sharp Fades. <br />
              <span className="italic bg-gradient-to-r from-[#60A5FA] via-[#3B82F6] to-white bg-clip-text text-transparent">
                Cold Steel.
              </span>{" "}
              <br />
              Pure Craft.
            </h1>
            <p className="text-sm leading-relaxed text-[#CBD5E1] max-w-sm">
              {locality}, {city}&apos;s dedicated men&apos;s grooming lounge. Clean
              skin fades, straight-razor shaves, and honest everyday rates.
            </p>
            <div className="flex flex-col gap-3 pt-1">
              <Link
                href="/#book"
                className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#2563EB] to-[#3B82F6] text-white px-6 py-3.5 text-xs font-bold uppercase tracking-[0.16em]"
              >
                <Calendar className="h-4 w-4" />
                <span>Book Your Chair</span>
              </Link>
              <Link
                href="/#services"
                className="inline-flex items-center justify-center gap-2 border border-white/25 bg-[#0F172A]/85 text-white px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em]"
              >
                <span>Explore Services</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </motion.div>

        {/* Left & Right 3D Doors (Tap to Open) */}
        <motion.div
          initial={false}
          animate={{
            x: mobileOpened ? "-104%" : "0%",
            rotateY: mobileOpened ? -14 : 0,
          }}
          transition={{ duration: 0.95, ease: [0.76, 0, 0.24, 1] }}
          style={{ transformOrigin: "left center" }}
          className="absolute inset-y-0 left-0 w-1/2 z-20 bg-gradient-to-br from-[#05070B] to-[#0B1120] border-r border-[#3B82F6]/50 pointer-events-none"
        />
        <motion.div
          initial={false}
          animate={{
            x: mobileOpened ? "104%" : "0%",
            rotateY: mobileOpened ? 14 : 0,
          }}
          transition={{ duration: 0.95, ease: [0.76, 0, 0.24, 1] }}
          style={{ transformOrigin: "right center" }}
          className="absolute inset-y-0 right-0 w-1/2 z-20 bg-gradient-to-bl from-[#05070B] to-[#0B1120] border-l border-[#3B82F6]/50 pointer-events-none"
        />

        {/* Mobile Tap Prompt */}
        <motion.div
          initial={false}
          animate={{ opacity: mobileOpened ? 0 : 1, scale: mobileOpened ? 0.92 : 1 }}
          transition={{ duration: 0.4 }}
          className={`absolute inset-0 z-30 flex flex-col items-center justify-center px-6 text-center ${
            mobileOpened ? "pointer-events-none" : "pointer-events-auto"
          }`}
        >
          <div className="mb-4 border border-[#3B82F6]/50 bg-[#0B1120]/90 p-4 shadow-[0_0_30px_rgba(37,99,235,0.25)]">
            <Scissors className="h-8 w-8 text-[#60A5FA]" />
          </div>
          <p className="font-editorial text-4xl tracking-[0.2em] uppercase text-white">
            Apna Salon
          </p>
          <p className="mt-2 text-[10px] font-semibold tracking-[0.3em] uppercase text-[#60A5FA]">
            Men&apos;s Grooming Lounge
          </p>
          <button
            type="button"
            onClick={() => setMobileOpened(true)}
            className="mt-8 border border-[#3B82F6] bg-[#2563EB]/20 px-6 py-3 text-[11px] font-bold uppercase tracking-[0.24em] text-white animate-pulse"
          >
            Tap to Enter
          </button>
        </motion.div>
      </section>
    );
  }

  // Desktop Scroll-Driven 3D Entrance Simulator
  return (
    <section
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className="relative h-[175vh] bg-[#05070B]"
      aria-label="Step Inside Apna Salon"
    >
      <div
        className="sticky top-16 h-[calc(100vh-4rem)] w-full overflow-hidden"
        style={{ perspective: "1400px" }}
      >
        <motion.div
          style={{
            scale: imageScale,
            x: parallax.x,
            y: parallax.y,
            transition: "transform 220ms ease-out",
          }}
          className="absolute inset-0 will-change-transform"
        >
          <Image
            src="/images/mens-lounge-hero.jpg"
            alt="Inside Apna Salon Men's Grooming Lounge"
            fill
            priority
            sizes="100vw"
            className="object-cover contrast-[1.06]"
          />
          <motion.div
            style={{ opacity: imageOverlayOpacity }}
            className="absolute inset-0 bg-[#05070B]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#05070B]/95 via-[#0B1120]/60 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#05070B] via-transparent to-[#05070B]/40" />
        </motion.div>

        <div className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-[#2563EB]/20 blur-3xl z-5" />

        <motion.div
          style={{ opacity: heroContentOpacity, y: heroContentY }}
          className="relative z-10 mx-auto flex h-full max-w-7xl items-center px-4 sm:px-6 lg:px-8"
        >
          <div className="max-w-2xl space-y-5">
            <div className="inline-flex items-center gap-2 border border-[#3B82F6]/45 bg-[#0F172A]/90 backdrop-blur-md px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#60A5FA]">
              <Scissors className="h-3 w-3" />
              <span>Precision Barbering · Hot Towel Rituals · Zero Wait</span>
            </div>

            <h1 className="font-editorial text-5xl sm:text-6xl lg:text-[4.65rem] leading-[1.01] tracking-[-0.02em] text-white">
              Sharp Fades. <br />
              <span className="italic font-normal bg-gradient-to-r from-[#60A5FA] via-[#3B82F6] to-white bg-clip-text text-transparent">
                Cold Steel.
              </span>{" "}
              <br />
              Pure Craft.
            </h1>

            <p className="max-w-lg text-base leading-relaxed text-[#CBD5E1]">
              {locality}, {city}&apos;s dedicated men&apos;s grooming lounge. Clean
              skin fades, straight-razor shaves, and honest everyday rates.
            </p>

            <div className="flex flex-col sm:flex-row gap-3.5 pt-1">
              <Link
                href="/#book"
                className="inline-flex items-center justify-center gap-2.5 bg-gradient-to-r from-[#2563EB] to-[#3B82F6] text-white px-7 py-3.5 text-xs font-bold uppercase tracking-[0.18em] shadow-[0_8px_30px_rgba(37,99,235,0.35)] transition hover:brightness-110"
              >
                <Calendar className="h-4 w-4" />
                <span>Book Your Chair</span>
              </Link>
              <Link
                href="/#services"
                className="inline-flex items-center justify-center gap-2.5 border border-white/25 bg-[#0F172A]/80 backdrop-blur-sm text-white px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] transition hover:border-[#3B82F6] hover:text-[#60A5FA]"
              >
                <span>Explore Services</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </motion.div>

        <motion.div
          style={{ x: leftDoorX, rotateY: leftDoorRotate, transformOrigin: "left center" }}
          className="absolute inset-y-0 left-0 w-1/2 z-20 bg-gradient-to-br from-[#05070B] to-[#0B1120] border-r border-[#3B82F6]/50 shadow-[24px_0_70px_rgba(0,0,0,0.95)] will-change-transform pointer-events-none"
        >
          <div className="h-full w-full bg-[radial-gradient(circle_at_right,rgba(59,130,246,0.14),transparent_65%)]" />
          <div className="absolute right-5 top-1/2 -translate-y-1/2 h-24 w-1 bg-gradient-to-b from-white/40 via-[#3B82F6] to-white/40 rounded-full" />
        </motion.div>

        <motion.div
          style={{ x: rightDoorX, rotateY: rightDoorRotate, transformOrigin: "right center" }}
          className="absolute inset-y-0 right-0 w-1/2 z-20 bg-gradient-to-bl from-[#05070B] to-[#0B1120] border-l border-[#3B82F6]/50 shadow-[-24px_0_70px_rgba(0,0,0,0.95)] will-change-transform pointer-events-none"
        >
          <div className="h-full w-full bg-[radial-gradient(circle_at_left,rgba(59,130,246,0.14),transparent_65%)]" />
          <div className="absolute left-5 top-1/2 -translate-y-1/2 h-24 w-1 bg-gradient-to-b from-white/40 via-[#3B82F6] to-white/40 rounded-full" />
        </motion.div>

        <motion.div
          style={{ opacity: doorSeamOpacity }}
          className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-[2px] bg-gradient-to-b from-transparent via-[#3B82F6] to-transparent z-25 pointer-events-none"
        />

        <motion.div
          style={{ opacity: doorBrandingOpacity, scale: doorBrandingScale }}
          className="absolute inset-0 z-30 flex flex-col items-center justify-center px-6 text-center pointer-events-none"
        >
          <div className="mb-5 border border-[#3B82F6]/50 bg-[#0B1120]/90 p-4 shadow-[0_0_40px_rgba(37,99,235,0.2)]">
            <svg
              width="52"
              height="52"
              viewBox="0 0 64 64"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <rect x="4" y="4" width="56" height="56" rx="2" stroke="#3B82F6" strokeWidth="1.5" />
              <path
                d="M18 45L28 19H30.2L40.2 45H37.3L34.5 37.2H23.6L20.8 45H18ZM24.5 34.8H33.6L29.05 22.8L24.5 34.8Z"
                fill="#FFFFFF"
              />
              <path
                d="M34.2 33.2C34.2 30.2 36.7 28.2 39.9 28.2C42.2 28.2 43.9 29.1 44.8 30.3L43.2 32C42.4 31 41.2 30.4 39.8 30.4C37.9 30.4 36.6 31.4 36.6 32.9C36.6 34.2 37.7 35 40.2 35.7C43.4 36.6 45.3 37.9 45.3 40.7C45.3 43.8 42.8 46 39.1 46C36.4 46 34.4 44.9 33.1 43.3L34.8 41.5C35.9 42.8 37.4 43.7 39.2 43.7C41.4 43.7 42.8 42.6 42.8 41C42.8 39.4 41.6 38.7 39 37.9C35.9 36.9 34.2 35.7 34.2 33.2Z"
                fill="#3B82F6"
              />
            </svg>
          </div>
          <p className="font-editorial text-4xl sm:text-5xl tracking-[0.22em] uppercase text-white">
            Apna Salon
          </p>
          <p className="mt-2.5 text-[11px] font-semibold tracking-[0.32em] uppercase text-[#60A5FA]">
            Men&apos;s Grooming Lounge
          </p>
        </motion.div>

        <motion.div
          style={{ opacity: scrollPromptOpacity }}
          className="absolute inset-x-0 bottom-8 z-30 flex flex-col items-center gap-1.5 pointer-events-none"
        >
          <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#60A5FA]">
            Scroll to Step Inside
          </span>
          <ChevronDown className="h-5 w-5 text-white animate-bounce" />
        </motion.div>
      </div>
    </section>
  );
}
