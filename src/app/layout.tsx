import type { Metadata } from "next";
import "./globals.css";
import { getBaseUrl } from "@/lib/seo/metadata";

export const metadata: Metadata = {
  metadataBase: new URL(getBaseUrl()),
  title: {
    default: "Apna Salon Nallasopara | Men's Hair Salon & Grooming in Vasai-Virar",
    template: "%s | Apna Salon Nallasopara",
  },
  description:
    "Best men's hair salon in Nallasopara, Vasai-Virar. Precision skin fades, haircuts, beard sculpting, hot-towel shaves, and men's skincare.",
  icons: {
    icon: "/brand/favicon.svg",
    apple: "/brand/monogram.svg",
  },
  openGraph: {
    type: "website",
    siteName: "Apna Salon",
    images: ["/brand/og-image.svg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#05070B] text-white antialiased selection:bg-[#2563EB] selection:text-white">
        {children}
      </body>
    </html>
  );
}
