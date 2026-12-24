# Apna Salon — Project Plan & Architecture

## 1. Executive Summary
**Apna Salon** is a production-grade digital flagship, online appointment booking engine, and salon operations management system. Designed with an editorial luxury aesthetic (warm ivory, deep espresso, muted champagne), it balances refined brand storytelling with frictionless booking conversion and a high-density `/admin` backstage.

## 2. Architecture Overview
- **Framework**: Next.js 16 (App Router) with React 19 & TypeScript
- **Styling**: Tailwind CSS v4 + custom CSS design tokens (`src/app/globals.css`)
- **Typography**: `Cormorant Garamond` (editorial display serif) + `Plus Jakarta Sans` (clean UI sans-serif) via `next/font/google`
- **Icons**: `lucide-react`
- **Animations**: Lightweight CSS keyframes + `framer-motion` (respecting `prefers-reduced-motion`)
- **Validation**: `zod` + `react-hook-form`
- **Charts**: `recharts` (Admin analytics)
- **Database & Auth**:
  - **Primary (Production)**: Supabase PostgreSQL + Supabase Auth + Supabase Storage + Row Level Security (RLS)
  - **Local Development Fallback**: File-backed JSON store (`data/local-db.json`) with identical domain interfaces, allowing immediate local execution, testing, and demo resets without requiring external cloud credentials on day one. When `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are configured, the data layer seamlessly uses Supabase.

## 3. Modular Directory Structure
```text
apna_salon/
├── public/
│   ├── brand/                 # SVG logos, monogram, favicon, OG image
│   └── images/                # Optimized editorial salon photography
├── supabase/
│   ├── migrations/            # SQL schema, indexes, RLS policies
│   └── seed.sql               # Clearly marked demonstration seed data
├── src/
│   ├── app/
│   │   ├── (public)/          # Customer-facing pages (Home, Services, Pricing, Gallery, About, Contact, Book)
│   │   ├── admin/             # Protected Admin Backstage (/admin, /admin/login)
│   │   ├── api/               # Route handlers (booking, availability, admin CRUD, auth, export)
│   │   ├── sitemap.ts         # Dynamic XML sitemap
│   │   └── robots.ts          # Search engine crawl rules
│   ├── components/
│   │   ├── brand/             # Logo, Monogram, CinematicIntro ("Step Into Apna Salon")
│   │   ├── layout/            # AnnouncementBar, Navbar, Footer
│   │   ├── home/              # Homepage editorial sections
│   │   ├── booking/           # 8-step interactive booking engine
│   │   ├── admin/             # Sidebar, Topbar, DataTables, Charts, CRUD modals
│   │   └── ui/                # Reusable primitives (Button, Input, Badge, Modal, EmptyState)
│   ├── config/
│   │   └── salon.config.ts    # Editable default business configuration & placeholders
│   ├── lib/
│   │   ├── db/                # Unified repository (Supabase + Local JSON fallback)
│   │   ├── booking/           # Slot generation, conflict detection, buffer & holiday rules
│   │   ├── auth/              # Admin session verification (Supabase Auth + signed local cookie)
│   │   ├── seo/               # Metadata builders & JSON-LD BeautySalon schema
│   │   └── validations/       # Zod schemas for booking, services, staff, offers, settings
│   └── types/                 # Shared TypeScript domain models
└── tests/                     # Playwright E2E test suite
```

## 4. Implementation Phases
1. **Phase 1 — Research & Planning**: Complete `PROJECT_PLAN.md`, `DESIGN_SYSTEM.md`, `DATABASE_SCHEMA.md`, `FEATURES.md`, `SEO_STRATEGY.md`.
2. **Phase 2 — Brand & Foundation**: Original SVG logo suite (`AP`/`AS` monogram, primary/secondary logos, favicon, OG card), Next.js scaffold, design tokens, reusable UI primitives.
3. **Phase 3 — Public Website & Cinematic Entrance**: "Step Into Apna Salon" 3-scene opening experience + Homepage (20 curated sections), Services directory, Pricing menu, Gallery with lightbox, About, Contact.
4. **Phase 4 — Booking Engine**: 8-step customer booking flow, real-time slot availability, double-booking prevention, buffer rules, unique booking reference, WhatsApp confirmation.
5. **Phase 5 — Admin Backstage**: Protected `/admin` with live DB analytics, Appointments (list & calendar), Services, Staff, Customers, Offers, Gallery, Business Settings, and CSV Reports.
6. **Phase 6 — SEO & Performance**: Dynamic metadata, `BeautySalon` JSON-LD, XML sitemap, `robots.txt`, image optimization, keyboard accessibility.
7. **Phase 7 — Testing & Deployment**: Playwright E2E suite across desktop & mobile viewports, production build verification, and step-by-step README/deployment guide.
