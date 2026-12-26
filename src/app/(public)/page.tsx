import React from "react";
import Image from "next/image";
import { Clock, MapPin, Phone, Mail, MessageCircle } from "lucide-react";
import {
  getBusinessSettings,
  getCategories,
  getGalleryImages,
  getServices,
  getStaff,
} from "@/lib/db/repository";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { HeroEntranceSimulator } from "@/components/home/HeroEntranceSimulator";
import {
  MotionClipReveal,
  MotionReveal,
  SplitTextHeadline,
} from "@/components/ui/MotionReveal";
import { Tilt3DCard } from "@/components/ui/Tilt3DCard";
import { ServicesDirectory } from "@/components/public/ServicesDirectory";
import { StyleAndSalonStudio } from "@/components/public/StyleAndSalonStudio";
import { GalleryShowcase } from "@/components/public/GalleryShowcase";
import { BookingWizard } from "@/components/booking/BookingWizard";
import { ContactForm } from "@/components/public/ContactForm";
import { DAY_LABELS } from "@/config/salon.config";
import { formatTime12h } from "@/lib/booking/slots";

export const dynamic = "force-dynamic";

export const metadata = buildPageMetadata({
  title: "Apna Salon Nallasopara | Best Men's Hair Salon & Grooming in Vasai-Virar",
  description:
    "Best men's hair salon in Nallasopara, Vasai-Virar. Book precision skin fades, haircuts from ₹120, beard ₹70, hair spa, and hydra facials online.",
  path: "/",
});

export default async function HomePage() {
  const [settings, categories, services, staff, gallery] = await Promise.all([
    getBusinessSettings(),
    getCategories(false),
    getServices(false),
    getStaff(false),
    getGalleryImages(false),
  ]);

  return (
    <>
      {/* 1. SCROLL-DRIVEN 3D SALON ENTRANCE -> HERO */}
      <HeroEntranceSimulator
        locality={settings.locality}
        city={settings.city}
      />

      {/* 2. SERVICES & TRANSPARENT PRICING (#services) */}
      <section
        id="services"
        className="scroll-mt-16 bg-[#05070B] py-8 lg:py-10 border-t border-[#1E293B]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <MotionClipReveal>
            <div className="max-w-2xl mb-4 space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#60A5FA]">
                Services &amp; Pricing
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl lg:text-5xl text-white">
                <SplitTextHeadline text="Cuts, Fades & Grooming" />
              </h2>
            </div>
          </MotionClipReveal>

          <ServicesDirectory
            categories={categories}
            services={services}
            currencySymbol={settings.currency_symbol}
          />
        </div>
      </section>

      {/* 3. INTERACTIVE STYLE & SALON STUDIO (#try-on) */}
      <section
        id="try-on"
        className="scroll-mt-16 bg-gradient-to-b from-[#0B1120] to-[#05070B] py-8 lg:py-10 border-y border-[#1E293B]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <MotionClipReveal>
            <div className="max-w-2xl mb-5 space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#60A5FA]">
                Style &amp; Chair Studio
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl lg:text-5xl text-white">
                <SplitTextHeadline text="Pick Your Cut, Meet Your Barber" />
              </h2>
              <p className="text-sm text-[#94A3B8]">
                Explore real cuts, beard styles, and barber specs—then check live chair
                times with Abdullah Shaikh or Aazad Shaikh in one tap.
              </p>
            </div>
          </MotionClipReveal>

          <StyleAndSalonStudio
            services={services}
            staff={staff}
            settings={settings}
          />
        </div>
      </section>

      {/* 4. LOOKBOOK GALLERY & TEAM (#gallery) */}
      <section id="gallery" className="scroll-mt-16 bg-[#05070B] py-8 lg:py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div>
            <MotionClipReveal>
              <div className="max-w-2xl mb-4 space-y-1">
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#60A5FA]">
                  Lookbook
                </p>
                <h2 className="font-editorial text-3xl sm:text-4xl lg:text-5xl text-white">
                  <SplitTextHeadline text="Inside Apna Salon" />
                </h2>
              </div>
            </MotionClipReveal>
            <GalleryShowcase images={gallery} />
          </div>

          <div className="pt-6 border-t border-[#1E293B]">
            <MotionClipReveal>
              <div className="max-w-2xl mb-4 space-y-1">
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#60A5FA]">
                  Barbers
                </p>
                <h3 className="font-editorial text-3xl sm:text-4xl text-white">
                  Meet the Team
                </h3>
              </div>
            </MotionClipReveal>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6">
              {staff.map((member, idx) => (
                <MotionReveal key={member.id} delay={idx * 0.06}>
                  <Tilt3DCard>
                    <div className="border border-[#1E293B] bg-[#0F172A] hover:border-[#3B82F6] transition">
                      <div className="relative w-full aspect-[4/3] overflow-hidden bg-[#05070B]">
                        <Image
                          src={member.image_url}
                          alt={member.name}
                          fill
                          loading="eager"
                          sizes="(max-width: 768px) 50vw, 33vw"
                          className="object-cover"
                        />
                      </div>
                      <div className="p-3 sm:p-4 space-y-1">
                        <h4 className="font-editorial text-lg sm:text-2xl text-white">
                          {member.name}
                        </h4>
                        <p className="text-[9px] sm:text-[11px] font-semibold uppercase tracking-[0.12em] sm:tracking-[0.16em] text-[#60A5FA] line-clamp-1">
                          {member.role}
                        </p>
                      </div>
                    </div>
                  </Tilt3DCard>
                </MotionReveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. BOOK YOUR CHAIR (#book) */}
      <section
        id="book"
        className="scroll-mt-16 bg-gradient-to-b from-[#0B1120] to-[#05070B] py-8 lg:py-10 border-y border-[#1E293B]"
      >
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <MotionClipReveal>
            <div className="mb-4 space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#60A5FA]">
                Reservations
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl lg:text-5xl text-white">
                <SplitTextHeadline text="Book Your Chair" />
              </h2>
            </div>
          </MotionClipReveal>

          <div className="p-[1px] cobalt-beam-border">
            <div className="bg-[#05070B] p-5 sm:p-7">
              <BookingWizard
                categories={categories}
                services={services}
                staff={staff}
                settings={settings}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 6. MINIMAL CONTACT & HOURS (#contact) */}
      <section id="contact" className="scroll-mt-16 bg-[#05070B] py-8 lg:py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <MotionReveal direction="left" className="lg:col-span-5 space-y-5">
            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#60A5FA]">
                Visit Us
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl text-white">
                Location &amp; Hours
              </h2>
            </div>

            <div className="border border-[#1E293B] bg-[#0F172A] p-5 space-y-3.5 text-sm transition hover:border-[#3B82F6]/60">
              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-[#3B82F6] shrink-0 mt-1" />
                <div>
                  <span className="text-[#CBD5E1] block">
                    {settings.address_line}, {settings.locality}, {settings.city}
                  </span>
                  <span className="text-[11px] text-[#60A5FA]">
                    Serving Nallasopara East &amp; West · Vasai · Virar
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-[#3B82F6]" />
                <span>{settings.phone}</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-[#3B82F6]" />
                <span>{settings.email}</span>
              </div>
              <a
                href={`https://wa.me/${settings.whatsapp_number.replace(/\D/g, "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 bg-[#2563EB] text-white px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] transition-all hover:bg-[#3B82F6] hover:-translate-y-0.5 active:scale-[0.98]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp</span>
              </a>
            </div>

            <div className="border border-[#1E293B] bg-[#0F172A] p-5 space-y-2 text-xs transition hover:border-[#3B82F6]/60">
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2 text-[#60A5FA] font-semibold uppercase tracking-wider">
                  <Clock className="h-3.5 w-3.5" />
                  <span>Shop Open Time Table</span>
                </div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
                  Live Schedule
                </span>
              </div>
              {Object.entries(settings.weekly_hours).map(([day, slot]) => (
                <div key={day} className="flex justify-between items-center border-b border-[#1E293B] pb-1.5">
                  <span className="text-[#94A3B8]">
                    {DAY_LABELS[day as keyof typeof DAY_LABELS]}
                  </span>
                  <span
                    className={`font-medium ${
                      slot.is_closed ? "text-rose-400" : "text-emerald-300"
                    }`}
                  >
                    {slot.is_closed
                      ? "Closed"
                      : `${formatTime12h(slot.open)} – ${formatTime12h(slot.close)}`}
                  </span>
                </div>
              ))}
            </div>
          </MotionReveal>

          <MotionReveal direction="right" delay={0.1} className="lg:col-span-7 border border-[#1E293B] bg-[#0F172A] p-6 sm:p-7 transition hover:border-[#3B82F6]/50">
            <h3 className="font-editorial text-2xl sm:text-3xl text-white mb-5">
              Send a Message
            </h3>
            <ContactForm />
          </MotionReveal>
        </div>
      </section>
    </>
  );
}
