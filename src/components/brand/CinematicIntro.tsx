"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Image from "next/image";

const SESSION_KEY = "apna_salon_intro_seen_v2";
const BRAND_LETTERS = ["A", "P", "N", "A", " ", "S", "A", "L", "O", "N"];

export function CinematicIntro() {
  const prefersReducedMotion = useReducedMotion();
  const [stage, setStage] = useState<"idle" | "entrance" | "doors" | "reveal" | "done">("idle");

  useEffect(() => {
    if (prefersReducedMotion) {
      setStage("done");
      return;
    }

    try {
      const seen = sessionStorage.getItem(SESSION_KEY);
      if (seen === "1") {
        setStage("done");
        return;
      }
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // ignore storage errors
    }

    setStage("entrance");
    const t1 = window.setTimeout(() => setStage("doors"), 1300);
    const t2 = window.setTimeout(() => setStage("reveal"), 2550);
    const t3 = window.setTimeout(() => setStage("done"), 3400);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [prefersReducedMotion]);

  const handleSkip = () => {
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // ignore
    }
    setStage("done");
  };

  if (stage === "idle" || stage === "done") return null;

  const doorsOpen = stage === "doors" || stage === "reveal";

  return (
    <AnimatePresence>
      <motion.div
        key="cinematic-intro"
        initial={{ opacity: 1 }}
        animate={{ opacity: stage === "reveal" ? 0 : 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        className="fixed inset-0 z-[100] overflow-hidden bg-[#0D0D0F] select-none"
        role="dialog"
        aria-label="Welcome to Apna Salon"
      >
        {/* Scene 2 Background: Moody Salon Interior Camera Push-In */}
        <motion.div
          initial={{ scale: 1.14, opacity: 0.15 }}
          animate={{
            scale: doorsOpen ? 1.0 : 1.1,
            opacity: doorsOpen ? 0.9 : 0.2,
          }}
          transition={{ duration: 1.7, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0"
        >
          <Image
            src="/images/hero-salon.jpg"
            alt="Apna Salon Men's Grooming Lounge"
            fill
            priority
            className="object-cover brightness-[0.55] contrast-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0D0D0F] via-[#0D0D0F]/45 to-[#0D0D0F]/80" />
        </motion.div>

        {/* Central Bronze Light Seam */}
        <motion.div
          initial={{ scaleY: 0, opacity: 0 }}
          animate={{
            scaleY: stage === "entrance" ? 1 : 0,
            opacity: stage === "entrance" ? 0.85 : 0,
          }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-[2px] bg-gradient-to-b from-transparent via-[#C89B5B] to-transparent z-15 pointer-events-none"
        />

        {/* Left Heavy Obsidian Vault Door */}
        <motion.div
          initial={{ x: "0%" }}
          animate={{ x: doorsOpen ? "-100%" : "0%" }}
          transition={{ duration: 1.3, ease: [0.77, 0, 0.175, 1] }}
          className="absolute inset-y-0 left-0 w-1/2 bg-[#0D0D0F] border-r border-[#C89B5B]/45 z-10 shadow-[20px_0_60px_rgba(0,0,0,0.85)]"
        >
          <div className="h-full w-full bg-[radial-gradient(circle_at_right,rgba(200,155,91,0.12),transparent_65%)]" />
        </motion.div>

        {/* Right Heavy Obsidian Vault Door */}
        <motion.div
          initial={{ x: "0%" }}
          animate={{ x: doorsOpen ? "100%" : "0%" }}
          transition={{ duration: 1.3, ease: [0.77, 0, 0.175, 1] }}
          className="absolute inset-y-0 right-0 w-1/2 bg-[#0D0D0F] border-l border-[#C89B5B]/45 z-10 shadow-[-20px_0_60px_rgba(0,0,0,0.85)]"
        >
          <div className="h-full w-full bg-[radial-gradient(circle_at_left,rgba(200,155,91,0.12),transparent_65%)]" />
        </motion.div>

        {/* Scene 1: Precision SVG Stroke-Draw Monogram & Kinetic Wordmark */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{
            opacity: doorsOpen ? 0 : 1,
            scale: doorsOpen ? 1.06 : 1,
          }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-20 flex h-full flex-col items-center justify-center px-6 text-center pointer-events-none"
        >
          <div className="relative mb-7 p-5 border border-[#C89B5B]/40 bg-[#141417]/80 backdrop-blur-sm">
            <svg
              width="64"
              height="64"
              viewBox="0 0 64 64"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <motion.rect
                x="4"
                y="4"
                width="56"
                height="56"
                rx="2"
                stroke="#C89B5B"
                strokeWidth="1.5"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.9, ease: "easeInOut" }}
              />
              <motion.path
                d="M18 45L28 19H30.2L40.2 45H37.3L34.5 37.2H23.6L20.8 45H18ZM24.5 34.8H33.6L29.05 22.8L24.5 34.8Z"
                fill="#F5F2EB"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.35 }}
              />
              <motion.path
                d="M34.2 33.2C34.2 30.2 36.7 28.2 39.9 28.2C42.2 28.2 43.9 29.1 44.8 30.3L43.2 32C42.4 31 41.2 30.4 39.8 30.4C37.9 30.4 36.6 31.4 36.6 32.9C36.6 34.2 37.7 35 40.2 35.7C43.4 36.6 45.3 37.9 45.3 40.7C45.3 43.8 42.8 46 39.1 46C36.4 46 34.4 44.9 33.1 43.3L34.8 41.5C35.9 42.8 37.4 43.7 39.2 43.7C41.4 43.7 42.8 42.6 42.8 41C42.8 39.4 41.6 38.7 39 37.9C35.9 36.9 34.2 35.7 34.2 33.2Z"
                fill="#C89B5B"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.5 }}
              />
            </svg>
          </div>

          <div className="flex items-center justify-center overflow-hidden">
            {BRAND_LETTERS.map((char, idx) => (
              <motion.span
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.45,
                  delay: 0.25 + idx * 0.04,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={`font-editorial text-3xl sm:text-5xl tracking-[0.22em] text-[#F5F2EB] ${
                  char === " " ? "w-3 sm:w-5" : ""
                }`}
              >
                {char}
              </motion.span>
            ))}
          </div>

          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.7, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="mt-4 h-[1px] w-48 bg-gradient-to-r from-transparent via-[#C89B5B] to-transparent"
          />

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.7 }}
            className="mt-3 text-[11px] font-semibold tracking-[0.34em] uppercase text-[#C89B5B]"
          >
            Men&apos;s Grooming &amp; Styling Lounge
          </motion.p>
        </motion.div>

        {/* Scene 2 Entry Caption */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{
            opacity: stage === "doors" ? 1 : 0,
            y: stage === "doors" ? 0 : 12,
          }}
          transition={{ duration: 0.55, delay: 0.35 }}
          className="absolute inset-x-0 bottom-14 z-20 text-center px-6 pointer-events-none"
        >
          <p className="text-xs font-semibold tracking-[0.34em] uppercase text-[#C89B5B]">
            Sharp Cuts · Hot Towel Shaves · Precision Care
          </p>
        </motion.div>

        {/* Skip Intro */}
        <button
          type="button"
          onClick={handleSkip}
          className="absolute top-6 right-6 z-30 border border-[#C89B5B]/60 bg-[#141417]/85 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F5F2EB] backdrop-blur-sm transition hover:border-[#C89B5B] hover:bg-[#C89B5B] hover:text-[#0D0D0F]"
        >
          Skip Intro
        </button>
      </motion.div>
    </AnimatePresence>
  );
}
