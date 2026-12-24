import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ShieldCheck, Sparkles, Scissors } from "lucide-react";
import { getBusinessSettings, getStaff } from "@/lib/db/repository";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export const metadata = buildPageMetadata({
  title: "About Apna Salon",
  description:
    "Learn about Apna Salon's men's grooming philosophy, fresh-blade hygiene standards, and master barbers.",
  path: "/about",
});

export default async function AboutPage() {
  const [settings, staff] = await Promise.all([
    getBusinessSettings(),
    getStaff(false),
  ]);

  return (
    <div className="bg-[#05070B]">
      <section className="py-16 lg:py-24 border-b border-[#1E293B]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#60A5FA]">
                Our Story
              </p>
              <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl text-white">
                Built for Men Who Notice the Details
              </h1>
              <p className="text-base leading-relaxed text-[#CBD5E1]">
                {settings.about_story}
              </p>
              <p className="text-base leading-relaxed text-[#94A3B8]">
                {settings.about_philosophy}
              </p>
              <Link
                href="/book"
                className="inline-block bg-gradient-to-r from-[#2563EB] to-[#3B82F6] text-white px-7 py-4 text-xs font-bold uppercase tracking-[0.18em] hover:brightness-110 transition"
              >
                Book Your Chair
              </Link>
            </div>
            <div className="lg:col-span-6">
              <div className="relative aspect-[4/3] border border-[#1E293B] overflow-hidden">
                <Image
                  src="/images/mens-lounge-hero.jpg"
                  alt="Apna Salon men's grooming lounge"
                  fill
                  loading="eager"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-gradient-to-b from-[#0B1120] to-[#05070B] py-16 lg:py-20 border-b border-[#1E293B]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-[#0F172A] border border-[#1E293B] p-7 space-y-3">
            <ShieldCheck className="h-6 w-6 text-[#3B82F6]" />
            <h2 className="font-editorial text-2xl text-white">
              Blade &amp; UV Hygiene
            </h2>
            <p className="text-sm leading-relaxed text-[#94A3B8]">
              {settings.hygiene_promise}
            </p>
          </div>
          <div className="bg-[#0F172A] border border-[#1E293B] p-7 space-y-3">
            <Scissors className="h-6 w-6 text-[#3B82F6]" />
            <h2 className="font-editorial text-2xl text-white">
              Tailored Hair &amp; Beard Work
            </h2>
            <p className="text-sm leading-relaxed text-[#94A3B8]">
              Every cut and beard sculpt is customized to your jawline, hair
              density, and daily styling routine.
            </p>
          </div>
          <div className="bg-[#0F172A] border border-[#1E293B] p-7 space-y-3">
            <Sparkles className="h-6 w-6 text-[#3B82F6]" />
            <h2 className="font-editorial text-2xl text-white">
              Zero-Wait Lounge
            </h2>
            <p className="text-sm leading-relaxed text-[#94A3B8]">
              Online chair booking means you walk in, sit down on time, and leave
              looking sharp.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#60A5FA]">
              Master Barbers
            </p>
            <h2 className="mt-2 font-editorial text-4xl text-white">
              Our Grooming Team
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {staff.map((member) => (
              <div key={member.id} className="border border-[#1E293B] bg-[#0F172A]">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image
                    src={member.image_url}
                    alt={member.name}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="p-6 space-y-2">
                  <h3 className="font-editorial text-2xl text-white">
                    {member.name}
                  </h3>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#60A5FA]">
                    {member.role}
                  </p>
                  <p className="text-sm text-[#94A3B8] pt-1">{member.bio}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
