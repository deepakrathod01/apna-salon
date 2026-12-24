# Apna Salon — Database Schema

## 1. Entity Relationship Overview
- `admin_users`: Authenticated salon administrators (linked to Supabase Auth `auth.users`).
- `service_categories`: Editable service groupings (Haircuts & Styling, Hair Treatments, Hair Colouring, etc.).
- `services`: Individual salon offerings with duration, starting/fixed price, gender applicability, and active state.
- `staff`: Stylists, aestheticians, and bridal artists with assigned services and working hours.
- `staff_availability`: Per-day working hours and custom time-off overrides.
- `customers`: Client profiles created during booking or added by admin.
- `appointments`: Core booking records with unique `booking_reference` (e.g. `AS-2026-8492`), status lifecycle, and snapshot pricing.
- `offers`: Promotional discounts (percentage or fixed INR amount) with expiry dates and service associations.
- `gallery_images`: Curated salon interior and work showcase items with category and sort order.
- `business_settings`: Single-row editable configuration (salon name, address, phone, WhatsApp, operating hours, closed days, booking policies, currency).
- `contact_messages`: Customer inquiries submitted via the Contact page.

## 2. Constraints & Indexes
- Unique index on `appointments(booking_reference)`.
- Composite index on `appointments(appointment_date, staff_id, status)` for fast conflict & slot availability checks.
- Foreign keys with `ON DELETE RESTRICT` for appointments referencing services/customers to preserve historical revenue integrity, and `ON DELETE SET NULL` where appropriate for optional staff assignment.
- Row Level Security (RLS) enabled on every table:
  - **Public `anon` role**: `SELECT` only on active `service_categories`, `services`, `staff`, `offers`, `gallery_images`, `business_settings`; `INSERT` on `appointments` (validated via server route) and `contact_messages`.
  - **Public `anon` role CANNOT**: read `customers`, `appointments` (other users' bookings), `admin_users`, or modify any catalog/settings table.
  - **`authenticated` Admin role**: Full CRUD verified against `admin_users` table.

## 3. SQL Migration Location
Full executable PostgreSQL + Supabase RLS migration is located at:
- `supabase/migrations/001_initial_schema.sql`
- `supabase/seed.sql` (clearly marked demonstration data)
