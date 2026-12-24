# Apna Salon — SEO & Local SEO Strategy

## 1. Technical SEO Foundation
- **Dynamic Metadata**: Unique `<title>`, `description`, `canonical`, Open Graph (`og:title`, `og:description`, `og:image`), and Twitter cards per route via Next.js Metadata API.
- **Crawlability**: Dynamic `src/app/sitemap.ts` (`/sitemap.xml`) and `src/app/robots.ts` (`/robots.txt`, disallowing `/admin` and `/api/admin`).
- **Semantic HTML**: Single `<h1>` per page, proper `<main>`, `<nav>`, `<article>`, `<section>`, `<header>`, `<footer>` landmarks, and descriptive `alt` attributes on all images.

## 2. Schema.org Structured Data (`BeautySalon`)
Injected via JSON-LD on public pages using live `business_settings` from the database:
- `@type`: `BeautySalon`
- `name`, `url`, `telephone`, `priceRange`, `currenciesAccepted` (`INR`)
- `address` (`PostalAddress` with configurable locality, city, state, postalCode, `IN`)
- `openingHoursSpecification` generated dynamically from configured business hours
- `sameAs` social links
- **Integrity Rule**: Zero fabricated `AggregateRating` or fake customer reviews in structured data.

## 3. Configurable Local SEO Strategy (India)
- All locality keywords (e.g., *"Hair salon in [Locality]"*, *"Facial services in [City]"*, *"Bridal makeup in [Locality]"*) pull dynamically from the Admin-editable `city` and `locality` fields in `business_settings`, ensuring accurate targeting once real salon coordinates are entered.
- Mobile-first speed optimization (Next.js `<Image>`, font preloading, minimal client JS) targeting Google's mobile-first local pack.

## 4. Google Search Console Setup Checklist
1. Deploy to Vercel and verify custom domain or `.vercel.app` property in Google Search Console via DNS TXT record or HTML meta tag.
2. Submit `https://<your-domain>/sitemap.xml`.
3. Inspect key URLs (`/`, `/services`, `/pricing`, `/book`) to confirm indexability.
4. Connect Google Business Profile with matching NAP (Name, Address, Phone) and link directly to `/book`.
