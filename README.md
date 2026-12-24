# Apna Salon — Complete Website, Booking System & Admin Backstage

**Apna Salon** is a production-quality salon digital flagship, online appointment booking engine, and protected `/admin` operations dashboard built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **Recharts**, and **Supabase** (with a zero-config local JSON database fallback for instant local development).

---

## 1. Key Features Implemented
- **Cinematic Opening Experience ("Step Into Apna Salon")**: 3-scene architectural door reveal on first session visit with `Skip Intro`, `sessionStorage` memory, and `prefers-reduced-motion` support.
- **Customer-Facing Website**:
  - `/` — Editorial Homepage with Hero, Featured Services, Philosophy, Why Choose Us, Popular Treatments & Pricing, Gallery Preview, Team, Offers, Guest Commitment, FAQ, Location & Final CTA.
  - `/services` — Searchable, category- and gender-filterable service directory.
  - `/pricing` — Transparent rate card grouped by category with active offers.
  - `/gallery` — Filterable lookbook with keyboard-accessible Lightbox.
  - `/about` — Brand story, hygiene standards, and team profiles.
  - `/contact` — Editable address, hours, WhatsApp link, Google Maps directions, and validated Contact Form.
- **8-Step Online Appointment Booking (`/book`)**:
  - Category → Service → Specialist (or Any Available) → Date → Live Time Slots → Guest Details → Review → Confirmation (`AS-YYYY-XXXXX` reference + WhatsApp share).
  - Enforces operating hours, staff schedules, configurable buffer minutes, advance booking limits, closed dates, and double-booking prevention.
- **Protected Admin Backstage (`/admin`)**:
  - Server-side authenticated dashboard (`/admin/login`).
  - Live database analytics & Recharts revenue trends, Appointments (List & Schedule views + Confirm/Complete/Cancel/Reschedule), Services CRUD, Staff CRUD, Customers directory, Offers CRUD, Gallery CRUD, Business Settings, and CSV Report Export.
- **SEO & Local SEO**: Dynamic metadata, Open Graph, Twitter cards, `/sitemap.xml`, `/robots.txt`, and dynamic `BeautySalon` JSON-LD structured data.

---

## 2. Local Setup & Running

### Prerequisites
- Node.js 20+ and npm 10+

### Step-by-Step Local Run
1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **Configure environment variables**:
   ```bash
   cp .env.example .env.local
   ```
   > **Note**: In local mode, leaving `NEXT_PUBLIC_SUPABASE_URL` blank automatically runs the application against `data/local-db.json`, pre-seeded with clearly marked sample data.
3. **Start the development server**:
   ```bash
   npm run dev
   ```
4. **Open in browser**:
   - Public Website: `http://localhost:3000`
   - Booking Engine: `http://localhost:3000/book`
   - Admin Backstage: `http://localhost:3000/admin`

### Default Local Admin Credentials
Set in `.env.example` / `.env.local` (change before deploying):
- **Email**: `admin@apnasalon.in`
- **Password**: `ApnaSalonAdmin!2026`

### Resetting Demonstration Data
- In `/admin` → **Settings** → click **Reset Local Demo Data**, or delete `data/local-db.json` and refresh any page.

---

## 3. Supabase Production Setup
1. Create a free project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** and execute:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/seed.sql`
3. **Create your first Admin user securely**:
   - In Supabase Dashboard → **Authentication → Users → Add User**, create your admin email & password.
   - Copy the user's `UUID` and run in SQL Editor:
     ```sql
     INSERT INTO admin_users (id, email, full_name, role)
     VALUES ('<PASTE-AUTH-USER-UUID>', 'admin@apnasalon.in', 'Salon Owner', 'admin');
     ```
4. Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` (server-only) to your `.env.local` or Vercel Environment Variables.

---

## 4. Deployment & Domain Guide (Free-Tier Friendly)
1. Push your repository to GitHub/GitLab/Bitbucket.
2. Import the project in **Vercel** (Free Hobby tier).
3. Add all environment variables from `.env.example` in Vercel Project Settings (update `NEXT_PUBLIC_SITE_URL` to your deployed URL).
4. **Hosting vs. Domains**:
   - **Free Hosting & Free Subdomain**: Vercel provides free hosting and a free `*.vercel.app` subdomain (e.g., `apna-salon.vercel.app`) with automatic HTTPS.
   - **Paid Custom Domains**: Domains such as `apnasalon.in`, `apnasalon.com`, or `apnasalon.salon` are **not free** and must be purchased from a domain registrar (e.g., Cloudflare Registrar, Namecheap, GoDaddy) and connected to Vercel via DNS. Always verify live availability on a registrar before purchasing.
5. **Google Search Console**: Verify your deployed domain in Google Search Console and submit `https://<your-domain>/sitemap.xml`.

---

## 5. Testing Commands
- **Production Build**:
  ```bash
  npm run build
  npm run start
  ```
- **Playwright End-to-End Tests**:
  ```bash
  npx playwright install chromium
  npm run test:e2e
  ```

---

## 6. Real Salon Information Still To Configure (via `/admin` → Settings)
All seeded items are clearly marked sample content. Before launching to real customers, update:
- Real salon street address, locality, city, state, and PIN code
- Real phone number, WhatsApp number, and email
- Google Maps embed & directions links
- Actual service menu, prices, and durations
- Real staff profiles, photos, and working hours
- Real salon interior and portfolio photographs
# apna-salon
