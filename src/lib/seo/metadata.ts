import type { Metadata } from "next";
import { BusinessSettings, Service } from "@/types/salon";
import { DAY_LABELS } from "@/config/salon.config";

export function getBaseUrl(): string {
  return process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
}

export const LOCAL_SEO_KEYWORDS = [
  "Apna Salon Nallasopara",
  "Best men's salon in Nallasopara",
  "Hair salon in Nallasopara",
  "Barber shop in Vasai Virar",
  "Men's grooming lounge Vasai Virar",
  "Skin fade haircut Nallasopara",
  "Beard styling Nallasopara",
  "Hot towel shave Vasai Virar",
  "Men's facial and de-tan Nallasopara",
  "Grooming salon near Nallasopara station",
  "Haircut price in Nallasopara",
  "Salon in Nallasopara East",
  "Salon in Nallasopara West",
];

export function buildPageMetadata(params: {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
}): Metadata {
  const baseUrl = getBaseUrl();
  const url = `${baseUrl}${params.path}`;
  return {
    title: params.title,
    description: params.description,
    keywords: params.keywords || LOCAL_SEO_KEYWORDS,
    alternates: { canonical: url },
    openGraph: {
      title: params.title,
      description: params.description,
      url,
      siteName: "Apna Salon — Nallasopara & Vasai-Virar",
      locale: "en_IN",
      type: "website",
      images: [
        {
          url: `${baseUrl}/brand/og-image.svg`,
          width: 1200,
          height: 630,
          alt: "Apna Salon — Men's Haircut, Beard & Grooming in Nallasopara, Vasai-Virar",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: params.title,
      description: params.description,
      images: [`${baseUrl}/brand/og-image.svg`],
    },
  };
}

export function buildBeautySalonJsonLd(
  settings: BusinessSettings,
  services: Service[] = []
) {
  const baseUrl = getBaseUrl();
  const openingHoursSpecification = Object.entries(settings.weekly_hours)
    .filter(([, slot]) => !slot.is_closed)
    .map(([day, slot]) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: DAY_LABELS[day as keyof typeof DAY_LABELS],
      opens: slot.open,
      closes: slot.close,
    }));

  const sameAs = [settings.instagram_url, settings.facebook_url].filter(Boolean);

  return {
    "@context": "https://schema.org",
    "@type": "HairSalon",
    name: `${settings.salon_name} — Men's Grooming Lounge`,
    description:
      "Premium men's hair salon and grooming lounge in Nallasopara, Vasai-Virar offering precision skin fades, haircuts, beard sculpting, hot-towel shaves, and men's facials.",
    url: baseUrl,
    image: `${baseUrl}/images/mens-lounge-hero.jpg`,
    telephone: settings.phone,
    email: settings.email,
    priceRange: "₹250 - ₹5500",
    currenciesAccepted: settings.currency,
    paymentAccepted: "Cash, UPI, GPay, PhonePe, Paytm, Credit Card, Debit Card",
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.address_line,
      addressLocality: settings.locality,
      addressRegion: settings.state,
      postalCode: settings.postal_code,
      addressCountry: "IN",
    },
    areaServed: [
      { "@type": "City", name: "Nallasopara" },
      { "@type": "Place", name: "Nallasopara East" },
      { "@type": "Place", name: "Nallasopara West" },
      { "@type": "City", name: "Vasai-Virar" },
      { "@type": "Place", name: "Vasai" },
      { "@type": "Place", name: "Virar" },
    ],
    openingHoursSpecification,
    ...(services.length > 0
      ? {
          hasOfferCatalog: {
            "@type": "OfferCatalog",
            name: "Men's Grooming Services in Nallasopara & Vasai-Virar",
            itemListElement: services.map((s) => ({
              "@type": "Offer",
              priceCurrency: settings.currency,
              price: s.price,
              itemOffered: {
                "@type": "Service",
                name: s.name,
                description: s.description,
              },
            })),
          },
        }
      : {}),
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}
