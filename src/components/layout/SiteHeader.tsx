"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Menu, X, Calendar, Phone } from "lucide-react";
import { SalonLogo } from "@/components/brand/SalonLogo";
import { SALON_NAV_LINKS } from "@/config/salon.config";
import { BusinessSettings } from "@/types/salon";
import { scrollToSectionById } from "@/lib/utils/scroll";

interface SiteHeaderProps {
  settings: BusinessSettings;
}

export function SiteHeader({ settings }: SiteHeaderProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("");

  useEffect(() => {
    if (pathname !== "/") {
      setActiveSection("");
      return;
    }

    const ids = ["services", "gallery", "book", "contact"];
    let rafId = 0;

    const updateActive = () => {
      rafId = 0;
      const atBottom =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 40;
      if (atBottom) {
        setActiveSection("/#contact");
        return;
      }

      let current = "";
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= 180) {
          current = `/#${id}`;
        }
      }
      setActiveSection(current);
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateActive);
      }
    };

    updateActive();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  // Ensure arriving on "/" with a hash (from any other screen) lands at the exact start of that component
  useEffect(() => {
    if (pathname !== "/") return;
    const hash = window.location.hash;
    if (!hash || hash.length < 2) return;
    const id = hash.slice(1);
    const timer = window.setTimeout(() => {
      scrollToSectionById(id, "smooth");
    }, 100);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  const isLinkActive = (href: string) => {
    if (pathname === "/") return activeSection === href;
    return pathname === href;
  };

  const handleNavClick = (href: string) => {
    const id = href.slice(2);
    setActiveSection(href);
    setMobileOpen(false);
    if (scrollToSectionById(id, "smooth")) {
      window.history.replaceState(null, "", href);
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-[#05070B]/92 backdrop-blur-md border-b border-[#1E293B]">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8 h-16">
        <Link href="/" aria-label={`${settings.salon_name} Home`}>
          <motion.div
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: "spring", stiffness: 360, damping: 22 }}
          >
            <SalonLogo variant="light" />
          </motion.div>
        </Link>

        {/* Desktop Nav with Live Scroll-Spy Indicator */}
        <nav className="hidden lg:flex items-center gap-7" aria-label="Main Navigation">
          {SALON_NAV_LINKS.map((link) => {
            const active = isLinkActive(link.href);
            if (pathname === "/" && link.href.startsWith("/#")) {
              return (
                <button
                  key={link.href}
                  type="button"
                  onClick={() => handleNavClick(link.href)}
                  className={`relative py-1.5 text-xs font-semibold uppercase tracking-[0.18em] transition-all duration-200 hover:-translate-y-0.5 ${
                    active ? "text-white" : "text-[#94A3B8] hover:text-white"
                  }`}
                >
                  <span>{link.label}</span>
                  {active && (
                    <motion.span
                      layoutId="nav-active-underline"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      className="absolute left-0 right-0 -bottom-0.5 h-[2px] bg-gradient-to-r from-[#2563EB] via-[#60A5FA] to-white"
                    />
                  )}
                </button>
              );
            }
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`relative py-1.5 text-xs font-semibold uppercase tracking-[0.18em] transition-all duration-200 hover:-translate-y-0.5 ${
                  active ? "text-white" : "text-[#94A3B8] hover:text-white"
                }`}
              >
                <span>{link.label}</span>
                {active && (
                  <motion.span
                    layoutId="nav-active-underline"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className="absolute left-0 right-0 -bottom-0.5 h-[2px] bg-gradient-to-r from-[#2563EB] via-[#60A5FA] to-white"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden lg:flex items-center gap-4">
          <a
            href={`tel:${settings.phone.split("/")[0].replace(/\s+/g, "")}`}
            className="inline-flex items-center gap-2 text-xs font-medium text-[#94A3B8] hover:text-white transition"
          >
            <Phone className="h-3.5 w-3.5 text-[#3B82F6]" />
            <span>{settings.phone.split("/")[0].trim()}</span>
          </a>
          <Link
            href="/#book"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-[#2563EB] to-[#3B82F6] text-white px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] transition-all duration-200 hover:brightness-110 hover:-translate-y-0.5 active:scale-95 shadow-[0_4px_20px_rgba(37,99,235,0.3)]"
          >
            <Calendar className="h-3.5 w-3.5" />
            <span>Book Chair</span>
          </Link>
        </div>

        {/* Mobile Actions + Toggle */}
        <div className="flex lg:hidden items-center gap-2">
          <button
            type="button"
            onClick={() => handleNavClick("/#book")}
            className="inline-flex items-center gap-1.5 bg-gradient-to-r from-[#2563EB] to-[#3B82F6] text-white px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em]"
          >
            <Calendar className="h-3.5 w-3.5" />
            <span>Book</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="p-2 text-white hover:text-[#60A5FA]"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#1E293B] bg-[#0B1120] px-6 py-5 space-y-3">
          <nav className="flex flex-col space-y-2.5" aria-label="Mobile Navigation">
            {SALON_NAV_LINKS.map((link) =>
              pathname === "/" && link.href.startsWith("/#") ? (
                <button
                  key={link.href}
                  type="button"
                  onClick={() => handleNavClick(link.href)}
                  className={`py-2 text-left text-sm font-semibold uppercase tracking-[0.16em] border-b border-[#1E293B] ${
                    isLinkActive(link.href) ? "text-[#60A5FA]" : "text-white"
                  }`}
                >
                  {link.label}
                </button>
              ) : (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`py-2 text-sm font-semibold uppercase tracking-[0.16em] border-b border-[#1E293B] ${
                    isLinkActive(link.href) ? "text-[#60A5FA]" : "text-white"
                  }`}
                >
                  {link.label}
                </Link>
              )
            )}
          </nav>
          <div className="pt-2 flex flex-col gap-2.5">
            <Link
              href="/#book"
              onClick={() => setMobileOpen(false)}
              className="w-full text-center bg-gradient-to-r from-[#2563EB] to-[#3B82F6] text-white px-5 py-3 text-xs font-bold uppercase tracking-[0.16em]"
            >
              Book Chair
            </Link>
            <a
              href={`tel:${settings.phone.replace(/\s+/g, "")}`}
              className="w-full text-center border border-[#1E293B] text-white px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em]"
            >
              Call {settings.phone}
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
