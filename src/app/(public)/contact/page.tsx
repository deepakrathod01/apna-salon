import React from "react";
import { MapPin, Phone, Mail, Clock, ExternalLink, MessageCircle } from "lucide-react";
import { getBusinessSettings } from "@/lib/db/repository";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { DAY_LABELS } from "@/config/salon.config";
import { ContactForm } from "@/components/public/ContactForm";

export const dynamic = "force-dynamic";

export const metadata = buildPageMetadata({
  title: "Contact & Directions",
  description:
    "Visit Apna Salon Men's Grooming Lounge, view opening hours, get directions, or message us on WhatsApp.",
  path: "/contact",
});

export default async function ContactPage() {
  const settings = await getBusinessSettings();

  return (
    <section className="bg-[#05070B] py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-14 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#60A5FA]">
            Get in Touch
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl text-white">
            Contact Apna Salon
          </h1>
          <p className="text-base text-[#94A3B8]">
            Questions about groom packages, group bookings, or consultations? Reach out
            or drop by during lounge hours.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 space-y-8">
            <div className="border border-[#1E293B] bg-[#0F172A] p-7 space-y-6">
              <div className="flex items-start gap-3.5">
                <MapPin className="h-5 w-5 text-[#3B82F6] shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#64748B]">
                    Lounge Address
                  </h2>
                  <p className="mt-1 text-sm text-white">
                    {settings.address_line}, {settings.locality}, {settings.city},{" "}
                    {settings.state} {settings.postal_code}
                  </p>
                  {settings.google_maps_directions_url && (
                    <a
                      href={settings.google_maps_directions_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#60A5FA] hover:text-white"
                    >
                      <span>Get Directions</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Phone className="h-5 w-5 text-[#3B82F6] shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#64748B]">
                    Telephone
                  </h2>
                  <a
                    href={`tel:${settings.phone.replace(/\s+/g, "")}`}
                    className="mt-1 block text-sm text-white hover:text-[#60A5FA]"
                  >
                    {settings.phone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Mail className="h-5 w-5 text-[#3B82F6] shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#64748B]">
                    Email
                  </h2>
                  <a
                    href={`mailto:${settings.email}`}
                    className="mt-1 block text-sm text-white hover:text-[#60A5FA]"
                  >
                    {settings.email}
                  </a>
                </div>
              </div>

              <a
                href={`https://wa.me/${settings.whatsapp_number.replace(/\D/g, "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 bg-[#2563EB] text-white px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#3B82F6] transition"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Chat on WhatsApp</span>
              </a>
            </div>

            <div className="border border-[#1E293B] bg-[#0F172A] p-7 space-y-4">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#3B82F6]" />
                <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-white">
                  Opening Hours
                </h2>
              </div>
              <ul className="space-y-2 text-sm">
                {Object.entries(settings.weekly_hours).map(([day, slot]) => (
                  <li
                    key={day}
                    className="flex justify-between border-b border-[#1E293B] pb-1.5"
                  >
                    <span className="text-[#94A3B8]">
                      {DAY_LABELS[day as keyof typeof DAY_LABELS]}
                    </span>
                    <span className="font-medium text-white">
                      {slot.is_closed ? "Closed" : `${slot.open} – ${slot.close}`}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-8">
            <div className="border border-[#1E293B] bg-[#0F172A] p-8">
              <h2 className="font-editorial text-3xl text-white mb-6">
                Send Us a Message
              </h2>
              <ContactForm />
            </div>

            {settings.google_maps_embed_url && (
              <div className="border border-[#1E293B] bg-[#0F172A] overflow-hidden h-72">
                <iframe
                  title="Apna Salon Location Map"
                  src={settings.google_maps_embed_url}
                  className="w-full h-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
