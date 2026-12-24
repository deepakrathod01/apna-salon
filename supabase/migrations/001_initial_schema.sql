-- ==============================================================================
-- APNA SALON — SUPABASE / POSTGRESQL INITIAL SCHEMA & RLS POLICIES
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Admin Users (linked to Supabase auth.users)
CREATE TABLE IF NOT EXISTS admin_users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL DEFAULT 'Salon Administrator',
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'manager')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Business Settings (single-row configuration)
CREATE TABLE IF NOT EXISTS business_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  salon_name TEXT NOT NULL DEFAULT 'Apna Salon',
  tagline TEXT NOT NULL DEFAULT 'Your Style. Your Story. Your Salon.',
  announcement_text TEXT NOT NULL DEFAULT 'Complimentary consultation with every hair & skin ritual. Book online for priority seating.',
  announcement_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  about_story TEXT NOT NULL,
  about_philosophy TEXT NOT NULL,
  hygiene_promise TEXT NOT NULL,
  address_line TEXT NOT NULL,
  locality TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  postal_code TEXT NOT NULL,
  phone TEXT NOT NULL,
  whatsapp_number TEXT NOT NULL,
  email TEXT NOT NULL,
  google_maps_embed_url TEXT NOT NULL DEFAULT '',
  google_maps_directions_url TEXT NOT NULL DEFAULT '',
  instagram_url TEXT NOT NULL DEFAULT '',
  facebook_url TEXT NOT NULL DEFAULT '',
  currency TEXT NOT NULL DEFAULT 'INR',
  currency_symbol TEXT NOT NULL DEFAULT '₹',
  weekly_hours JSONB NOT NULL,
  closed_dates JSONB NOT NULL DEFAULT '[]'::jsonb,
  booking_buffer_minutes INTEGER NOT NULL DEFAULT 15 CHECK (booking_buffer_minutes >= 0),
  advance_booking_days INTEGER NOT NULL DEFAULT 30 CHECK (advance_booking_days >= 1),
  auto_confirm_appointments BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Service Categories
CREATE TABLE IF NOT EXISTS service_categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL DEFAULT '/images/hair-styling.png',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Services
CREATE TABLE IF NOT EXISTS services (
  id TEXT PRIMARY KEY,
  category_id TEXT NOT NULL REFERENCES service_categories(id) ON DELETE RESTRICT,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT NOT NULL,
  image_url TEXT NOT NULL,
  price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  price_type TEXT NOT NULL DEFAULT 'fixed' CHECK (price_type IN ('fixed', 'starting_from')),
  duration_minutes INTEGER NOT NULL CHECK (duration_minutes >= 10),
  gender_applicability TEXT NOT NULL DEFAULT 'unisex' CHECK (gender_applicability IN ('unisex', 'women', 'men')),
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_popular BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  is_demo_price BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Staff
CREATE TABLE IF NOT EXISTS staff (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  bio TEXT NOT NULL,
  image_url TEXT NOT NULL,
  service_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  weekly_schedule JSONB NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Customers
CREATE TABLE IF NOT EXISTS customers (
  id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Offers
CREATE TABLE IF NOT EXISTS offers (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  code TEXT UNIQUE NOT NULL,
  discount_type TEXT NOT NULL CHECK (discount_type IN ('percentage', 'fixed')),
  discount_value NUMERIC(10, 2) NOT NULL CHECK (discount_value > 0),
  service_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  expires_at DATE NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Appointments
CREATE TABLE IF NOT EXISTS appointments (
  id TEXT PRIMARY KEY,
  booking_reference TEXT UNIQUE NOT NULL,
  customer_id TEXT NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_email TEXT,
  service_id TEXT NOT NULL REFERENCES services(id) ON DELETE RESTRICT,
  service_name TEXT NOT NULL,
  service_price NUMERIC(10, 2) NOT NULL,
  duration_minutes INTEGER NOT NULL,
  staff_id TEXT REFERENCES staff(id) ON DELETE SET NULL,
  staff_name TEXT NOT NULL,
  appointment_date DATE NOT NULL,
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled', 'no_show')),
  notes TEXT,
  offer_id TEXT REFERENCES offers(id) ON DELETE SET NULL,
  discount_amount NUMERIC(10, 2) NOT NULL DEFAULT 0,
  final_price NUMERIC(10, 2) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Gallery Images
CREATE TABLE IF NOT EXISTS gallery_images (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('interior', 'haircuts', 'styling', 'colouring', 'skin', 'bridal')),
  caption TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. Contact Messages
CREATE TABLE IF NOT EXISTS contact_messages (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_services_category ON services(category_id);
CREATE INDEX IF NOT EXISTS idx_appointments_date_staff_status ON appointments(appointment_date, staff_id, status);
CREATE INDEX IF NOT EXISTS idx_appointments_customer ON appointments(customer_id);
CREATE INDEX IF NOT EXISTS idx_customers_phone ON customers(phone);

-- Helper function for RLS admin check
CREATE OR REPLACE FUNCTION is_salon_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM admin_users WHERE id = auth.uid()
  );
$$;

-- Enable Row Level Security
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE business_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE service_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE gallery_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;

-- Public Read Policies (Catalog & Settings only)
CREATE POLICY "Public read active categories" ON service_categories FOR SELECT USING (is_active = TRUE);
CREATE POLICY "Public read active services" ON services FOR SELECT USING (is_active = TRUE);
CREATE POLICY "Public read active staff" ON staff FOR SELECT USING (is_active = TRUE);
CREATE POLICY "Public read active offers" ON offers FOR SELECT USING (is_active = TRUE);
CREATE POLICY "Public read active gallery" ON gallery_images FOR SELECT USING (is_active = TRUE);
CREATE POLICY "Public read business settings" ON business_settings FOR SELECT USING (TRUE);

-- Admin Full Access Policies
CREATE POLICY "Admin full access admin_users" ON admin_users FOR ALL USING (is_salon_admin());
CREATE POLICY "Admin full access business_settings" ON business_settings FOR ALL USING (is_salon_admin());
CREATE POLICY "Admin full access service_categories" ON service_categories FOR ALL USING (is_salon_admin());
CREATE POLICY "Admin full access services" ON services FOR ALL USING (is_salon_admin());
CREATE POLICY "Admin full access staff" ON staff FOR ALL USING (is_salon_admin());
CREATE POLICY "Admin full access customers" ON customers FOR ALL USING (is_salon_admin());
CREATE POLICY "Admin full access offers" ON offers FOR ALL USING (is_salon_admin());
CREATE POLICY "Admin full access appointments" ON appointments FOR ALL USING (is_salon_admin());
CREATE POLICY "Admin full access gallery_images" ON gallery_images FOR ALL USING (is_salon_admin());
CREATE POLICY "Admin full access contact_messages" ON contact_messages FOR ALL USING (is_salon_admin());
