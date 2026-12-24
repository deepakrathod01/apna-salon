import type { Metadata } from "next";
import { BusinessSettings } from "@/types/salon";
import { DAY_LABELS } from "@/config/salon.config";

export function getBaseUrl(): string {
  return process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
}

export function buildPageMetadata(params: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  const baseUrl = getBaseUrl();
  const url = `${baseUrl}${params.path}`;
  return {
    title: params.title,
    description: params.description,
    alternates: { canonical: url },
    openGraph: {
      title: params.title,
      description: params.description,
      url,
      siteName: "Apna Salon",
      type: "website",
      images: [
        {
          url: `${baseUrl}/brand/og-image.svg`,
          width: 1200,
          height: 630,
          alt: "Apna Salon — Hair, Skin & Bridal Studio",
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

export function buildBeautySalonJsonLd(settings: BusinessSettings) {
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
    "@type": "BeautySalon",
    name: settings.salon_name,
    description: settings.tagline,
    url: baseUrl,
    image: `${baseUrl}/images/hero-salon.jpg`,
    telephone: settings.phone,
    email: settings.email,
    priceRange: "₹₹",
    currenciesAccepted: settings.currency,
    paymentAccepted: "Cash, Credit Card, Debit Card, UPI",
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.address_line,
      addressLocality: settings.locality,
      addressRegion: settings.state,
      postalCode: settings.postal_code,
      addressCountry: "IN",
    },
    openingHoursSpecification,
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}
