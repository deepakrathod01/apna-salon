"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Calendar, Phone } from "lucide-react";
import { scrollToSectionById } from "@/lib/utils/scroll";

interface MobileQuickBarProps {
  phone: string;
}

export function MobileQuickBar({ phone }: MobileQuickBarProps) {
  const pathname = usePathname();
  const [hideForBooking, setHideForBooking] = useState(false);

  useEffect(() => {
    if (pathname !== "/") return;
    const bookEl = document.getElementById("book");
    if (!bookEl) return;

    const observer = new IntersectionObserver(
      (entries) => {
        setHideForBooking(entries[0]?.isIntersecting ?? false);
      },
      { threshold: 0.15 }
    );
    observer.observe(bookEl);
    return () => observer.disconnect();
  }, [pathname]);

  if (pathname !== "/" || hideForBooking) return null;

  const scrollToBook = () => {
    scrollToSectionById("book", "smooth");
  };

  return (
    <div className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[#1E293B] bg-[#05070B]/95 backdrop-blur-md px-4 py-2.5 flex items-center gap-3">
      <a
        href={`tel:${phone.replace(/\s+/g, "")}`}
        className="flex-1 inline-flex items-center justify-center gap-2 border border-[#1E293B] bg-[#0F172A] text-white py-2.5 text-xs font-semibold uppercase tracking-[0.14em]"
      >
        <Phone className="h-3.5 w-3.5 text-[#3B82F6]" />
        <span>Call</span>
      </a>
      <button
        type="button"
        onClick={scrollToBook}
        className="flex-[1.5] inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#2563EB] to-[#3B82F6] text-white py-2.5 text-xs font-bold uppercase tracking-[0.14em]"
      >
        <Calendar className="h-3.5 w-3.5" />
        <span>Book Chair</span>
      </button>
    </div>
  );
}
