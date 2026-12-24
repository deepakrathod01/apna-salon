import React from "react";
import Link from "next/link";
import { MapPin, Phone, Mail, Share2, Globe } from "lucide-react";
import { SalonLogo } from "@/components/brand/SalonLogo";
import { BusinessSettings } from "@/types/salon";
import { DAY_LABELS, SALON_NAV_LINKS } from "@/config/salon.config";

interface SiteFooterProps {
  settings: BusinessSettings;
}

export function SiteFooter({ settings }: SiteFooterProps) {
  return (
    <footer className="bg-[#05070B] text-white border-t border-[#1E293B]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-5">
            <SalonLogo variant="light" />
            <p className="text-sm leading-relaxed text-[#94A3B8]">
              {settings.tagline} A modern men&apos;s grooming lounge built for sharp
              cuts, clean shaves, and effortless confidence.
            </p>
            <div className="flex items-center gap-3 pt-1">
              {settings.instagram_url && (
                <a
                  href={settings.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Apna Salon Instagram"
                  className="p-2 border border-[#1E293B] text-[#60A5FA] hover:bg-[#2563EB] hover:text-white transition"
                >
                  <Globe className="h-4 w-4" />
                </a>
              )}
              {settings.facebook_url && (
                <a
                  href={settings.facebook_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Apna Salon Facebook"
                  className="p-2 border border-[#1E293B] text-[#60A5FA] hover:bg-[#2563EB] hover:text-white transition"
                >
                  <Share2 className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#60A5FA] mb-5">
              Explore
            </h3>
            <ul className="space-y-3 text-sm text-[#94A3B8]">
              {SALON_NAV_LINKS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="hover:text-white transition">
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/#book" className="text-[#60A5FA] hover:underline font-medium">
                  Book a Chair
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#60A5FA] mb-5">
              Visit &amp; Contact
            </h3>
            <ul className="space-y-3.5 text-sm text-[#94A3B8]">
              <li className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-[#3B82F6] shrink-0 mt-1" />
                <span>
                  {settings.address_line}, {settings.locality}, {settings.city},{" "}
                  {settings.state} {settings.postal_code}
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-[#3B82F6] shrink-0" />
                <a
                  href={`tel:${settings.phone.replace(/\s+/g, "")}`}
                  className="hover:text-white"
                >
                  {settings.phone}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-[#3B82F6] shrink-0" />
                <a href={`mailto:${settings.email}`} className="hover:text-white">
                  {settings.email}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#60A5FA] mb-5">
              Lounge Hours
            </h3>
            <ul className="space-y-2 text-xs text-[#94A3B8]">
              {Object.entries(settings.weekly_hours).map(([day, slot]) => (
                <li
                  key={day}
                  className="flex justify-between border-b border-[#1E293B] pb-1.5"
                >
                  <span>{DAY_LABELS[day as keyof typeof DAY_LABELS]}</span>
                  <span className="text-white">
                    {slot.is_closed ? "Closed" : `${slot.open} – ${slot.close}`}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-[#1E293B] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#64748B]">
          <p>
            © {new Date().getFullYear()} {settings.salon_name}. Men&apos;s Grooming Lounge.
          </p>
          <div className="flex items-center gap-6">
            <span>Sample prices &amp; details editable via Admin</span>
            <Link href="/admin" className="hover:text-[#60A5FA] transition">
              Admin Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
