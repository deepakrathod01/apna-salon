# Apna Salon — Feature Specification

## 1. Customer-Facing Website
- **Cinematic Entrance**: 3-scene "Step Into Apna Salon" opening sequence with Skip Intro, session memory, and reduced-motion support.
- **Homepage**: 20 purposeful editorial sections (Announcement bar, Sticky navigation, Hero, Featured services, About Apna Salon, Why Choose Us, Popular treatments, Pricing highlights, Salon gallery, Our team, Customer experience notes, Special offers, Location & contact, FAQ, Social showcase, Final CTA, Footer).
- **Services Directory (`/services`)**: Category tabs, real-time keyword search, gender/applicability badges, starting prices, duration, active offer badges, and direct "Book This Service" deep-links.
- **Pricing Menu (`/pricing`)**: Editorial rate card grouped by category, package pricing, transparent duration, active offers, and instant booking triggers.
- **Gallery (`/gallery`)**: Filterable masonry/grid showcase (Salon Interior, Haircuts, Styling, Colouring, Skin & Facials, Bridal) with accessible keyboard-navigable Lightbox.
- **About (`/about`)**: Brand philosophy, hygiene standards, salon environment, and team profiles (all editable via Admin).
- **Contact (`/contact`)**: Editable address, phone, WhatsApp click-to-chat, business hours, interactive map embed/directions link, and validated contact form.

## 2. Appointment Booking Engine (`/book`)
- **8-Step Guided Flow**:
  1. Select Service Category
  2. Select Service (with price & duration)
  3. Select Preferred Staff (or "Any Available")
  4. Select Date (respecting closed days, holidays, and advance booking window)
  5. Select Available Time Slot (real-time conflict + buffer calculation)
  6. Enter Customer Details (Name, Phone, optional Email, Notes + honeypot spam protection)
  7. Review Booking Summary
  8. Confirm & Receive Unique Reference (`AS-XXXXXX`) + WhatsApp confirmation link
- **Rules**: Prevents double bookings, respects operating hours & staff shifts, enforces configurable buffer minutes, blocks past dates, supports auto-confirm vs manual-approval mode.

## 3. Admin Backstage (`/admin`)
- **Authentication**: Protected `/admin` routes with server-side session verification; `/admin/login` entry.
- **Dashboard**: Real-time DB metrics (Total, Today, Upcoming, Completed, Cancelled, Revenue, Monthly Revenue, New vs Returning customers) + Recharts Revenue & Appointment Trends + Service Popularity + Quick Actions + Empty states.
- **Appointments**: Search, filter (date, service, status), List & Calendar views, Confirm, Complete, Cancel, No-Show, Reschedule.
- **Services & Categories**: Full CRUD, price/duration editing, active toggle, featured toggle.
- **Staff**: Full CRUD, role/bio, service assignments, working hours, active toggle.
- **Customers**: Searchable directory with total appointments, total spend (from completed/confirmed records), and last visit.
- **Offers & Promotions**: Percentage or fixed discounts, expiry dates, service targeting, active toggle.
- **Gallery**: Add, edit, reorder, and delete gallery items.
- **Business Settings**: Edit salon name, tagline, address, phone, WhatsApp, hours, closed days, booking policy (auto-confirm vs manual), slot buffer, advance booking days, currency.
- **Reports**: Daily, weekly, monthly, revenue, and service performance summaries with one-click CSV export.
