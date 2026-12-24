-- ==============================================================================
-- APNA SALON (MEN'S GROOMING LOUNGE) — DEMONSTRATION SEED DATA
-- ==============================================================================

INSERT INTO business_settings (
  id, salon_name, tagline, announcement_text, announcement_enabled,
  about_story, about_philosophy, hygiene_promise,
  address_line, locality, city, state, postal_code,
  phone, whatsapp_number, email,
  google_maps_embed_url, google_maps_directions_url,
  instagram_url, facebook_url,
  currency, currency_symbol, weekly_hours, closed_dates,
  booking_buffer_minutes, advance_booking_days, auto_confirm_appointments
) VALUES (
  'default',
  'Apna Salon',
  'Sharp Fades. Cold Steel. Pure Craft.',
  '',
  FALSE,
  'Apna Salon is a modern men''s grooming lounge built for guys who value sharp craftsmanship without the fuss. From clean skin fades and classic scissor cuts to hot-towel straight-razor shaves, every detail is handled by experienced master barbers.',
  'Great grooming is about precision, consistency, and walking out feeling sharper than you walked in. We take the time to understand your hair texture, crown growth, and beard line—never rushing a chair.',
  'Fresh single-use blades are unsealed in front of every guest. Clippers, combs, and shears are sterilized in hospital-grade UV cabinets and disinfectant baths after every single cut.',
  '[Sample Address: Shop 8, Ground Floor, Metro Plaza]',
  '[Your Locality]',
  '[Your City]',
  '[Your State]',
  '000000',
  '+91 98000 00000',
  '919800000000',
  'hello@apnasalon.in',
  '',
  'https://maps.google.com',
  'https://instagram.com',
  'https://facebook.com',
  'INR',
  '₹',
  '{
    "monday": {"open": "09:30", "close": "21:00", "is_closed": false},
    "tuesday": {"open": "09:30", "close": "21:00", "is_closed": false},
    "wednesday": {"open": "09:30", "close": "21:00", "is_closed": false},
    "thursday": {"open": "09:30", "close": "21:00", "is_closed": false},
    "friday": {"open": "09:30", "close": "21:30", "is_closed": false},
    "saturday": {"open": "09:00", "close": "21:30", "is_closed": false},
    "sunday": {"open": "09:30", "close": "20:30", "is_closed": false}
  }'::jsonb,
  '[]'::jsonb,
  10,
  30,
  FALSE
) ON CONFLICT (id) DO NOTHING;

INSERT INTO service_categories (id, name, slug, description, image_url, sort_order, is_active) VALUES
  ('cat-haircuts', 'Haircuts & Fades', 'haircuts-fades', 'Precision scissor cuts, skin fades, tapers, and clean line-ups.', '/images/mens-haircut-fade.jpg', 1, TRUE),
  ('cat-beard', 'Beard & Hot Towel Shave', 'beard-hot-towel-shave', 'Razor-sharp beard sculpting, fades, and traditional steamed shaves.', '/images/mens-beard-trim.jpg', 2, TRUE),
  ('cat-combos', 'Signature Combos', 'signature-combos', 'Complete haircut, beard, and wash packages at honest pricing.', '/images/mens-styling-studio.jpg', 3, TRUE),
  ('cat-spa', 'Scalp & Hair Spa', 'scalp-hair-spa', 'Anti-dandruff, cooling oil massage, and keratin repair.', '/images/mens-grooming-care.jpg', 4, TRUE),
  ('cat-colouring', 'Hair Colour & Grey Blending', 'hair-colour-grey-blending', 'Natural ammonia-free grey coverage and dimensional tones.', '/images/mens-shave-ritual.jpg', 5, TRUE),
  ('cat-skincare', 'Men''s Facials & De-Tan', 'mens-facials-detan', 'Charcoal detox cleanups, de-tan rituals, and hydrating facials.', '/images/mens-grooming-care.jpg', 6, TRUE),
  ('cat-groom', 'Groom & Event Packages', 'groom-event-packages', 'Complete pre-wedding and event grooming for grooms and groomsmen.', '/images/mens-lounge-hero.jpg', 7, TRUE)
ON CONFLICT (id) DO NOTHING;

INSERT INTO services (id, category_id, name, slug, description, image_url, price, price_type, duration_minutes, gender_applicability, is_featured, is_popular, is_active, is_demo_price) VALUES
  ('srv-precision-cut', 'cat-haircuts', 'Signature Haircut & Wash', 'signature-haircut-wash', 'Tailored consultation, precision scissor/clipper cut, invigorating hair wash, and matte-clay styling finish.', '/images/mens-haircut-fade.jpg', 350, 'fixed', 45, 'men', TRUE, TRUE, TRUE, TRUE),
  ('srv-skin-fade', 'cat-haircuts', 'Skin Fade / Taper & Line-Up', 'skin-fade-taper-lineup', 'Seamless zero-to-skin fade or classic taper blended with foil shaver precision and razor hairline detailing.', '/images/mens-styling-studio.jpg', 400, 'fixed', 45, 'men', TRUE, TRUE, TRUE, TRUE),
  ('srv-beard-sculpt', 'cat-beard', 'Beard Sculpt & Oil Ritual', 'beard-sculpt-oil-ritual', 'Precision beard shaping, cheek & neck razor line-up, warm eucalyptus towel, and cedarwood beard oil finish.', '/images/mens-beard-trim.jpg', 250, 'fixed', 30, 'men', TRUE, TRUE, TRUE, TRUE),
  ('srv-hot-shave', 'cat-beard', 'Classic Hot-Towel Straight Shave', 'classic-hot-towel-straight-shave', 'Double-steamed towel prep, rich lather, two-pass straight-razor shave, and cooling alum & aftershave balm.', '/images/mens-shave-ritual.jpg', 250, 'fixed', 30, 'men', FALSE, TRUE, TRUE, TRUE),
  ('srv-cut-beard-combo', 'cat-combos', 'The Executive Cut & Beard Combo', 'executive-cut-beard-combo', 'Our signature haircut & wash paired with full beard sculpting, hot towel prep, and matte styling.', '/images/mens-lounge-hero.jpg', 550, 'fixed', 60, 'men', TRUE, TRUE, TRUE, TRUE),
  ('srv-scalp-spa', 'cat-spa', 'Cooling Scalp Detox & Hair Spa', 'cooling-scalp-detox-hair-spa', 'Deep-cleansing menthol scalp scrub, 15-minute pressure-point head massage, steam, and strengthening mask.', '/images/mens-grooming-care.jpg', 650, 'fixed', 45, 'men', FALSE, TRUE, TRUE, TRUE),
  ('srv-keratin-men', 'cat-spa', 'Men''s Keratin Smoothing', 'mens-keratin-smoothing', 'Tames coarse, wavy, or unruly hair for effortless daily styling and frizz control for up to 3 months.', '/images/mens-haircut-fade.jpg', 2200, 'starting_from', 120, 'men', FALSE, FALSE, TRUE, TRUE),
  ('srv-grey-blend', 'cat-colouring', 'Ammonia-Free Grey Blending', 'ammonia-free-grey-blending', '10-minute natural-looking colour tone that blends greys seamlessly without harsh root lines.', '/images/mens-styling-studio.jpg', 800, 'starting_from', 45, 'men', FALSE, FALSE, TRUE, TRUE),
  ('srv-charcoal-cleanup', 'cat-skincare', 'Activated Charcoal Detox Cleanup', 'activated-charcoal-detox-cleanup', 'Steam exfoliation, blackhead extraction, and bamboo charcoal mask to clear city pollution and oil buildup.', '/images/mens-grooming-care.jpg', 550, 'fixed', 45, 'men', FALSE, TRUE, TRUE, TRUE),
  ('srv-detan-facial', 'cat-skincare', 'De-Tan & Brightening Men''s Facial', 'detan-brightening-mens-facial', 'Targets sun tan and uneven tone with gentle enzymatic peel, lymphatic massage, and vitamin-C serum mask.', '/images/mens-shave-ritual.jpg', 1100, 'fixed', 60, 'men', FALSE, FALSE, TRUE, TRUE),
  ('srv-groom-package', 'cat-groom', 'Royal Groom Grooming Package', 'royal-groom-grooming-package', 'Pre-event haircut, beard sculpting, de-tan brightening facial, hair spa, and wedding-day styling touch-up.', '/images/mens-lounge-hero.jpg', 5500, 'starting_from', 150, 'men', FALSE, FALSE, TRUE, TRUE)
ON CONFLICT (id) DO NOTHING;

INSERT INTO staff (id, name, role, bio, image_url, service_ids, weekly_schedule, is_active) VALUES
  ('stf-aarav', 'Aarav Mehta', 'Master Barber & Director (Sample)', '10+ years specializing in skin fades, precision scissor cuts, and classic straight-razor shaves.', '/images/mens-haircut-fade.jpg', '["srv-precision-cut","srv-skin-fade","srv-beard-sculpt","srv-hot-shave","srv-cut-beard-combo","srv-groom-package"]'::jsonb, '{"monday":{"open":"09:30","close":"21:00","is_closed":false},"tuesday":{"open":"09:30","close":"21:00","is_closed":false},"wednesday":{"open":"09:30","close":"21:00","is_closed":false},"thursday":{"open":"09:30","close":"21:00","is_closed":false},"friday":{"open":"09:30","close":"21:30","is_closed":false},"saturday":{"open":"09:00","close":"21:30","is_closed":false},"sunday":{"open":"09:30","close":"20:30","is_closed":false}}'::jsonb, TRUE),
  ('stf-rohan', 'Rohan Verma', 'Senior Fade & Beard Specialist (Sample)', 'Known for razor-sharp line-ups, textured crops, and sculpted beard architecture.', '/images/mens-beard-trim.jpg', '["srv-precision-cut","srv-skin-fade","srv-beard-sculpt","srv-cut-beard-combo","srv-keratin-men","srv-grey-blend"]'::jsonb, '{"monday":{"open":"09:30","close":"21:00","is_closed":false},"tuesday":{"open":"09:30","close":"21:00","is_closed":false},"wednesday":{"open":"09:30","close":"21:00","is_closed":false},"thursday":{"open":"09:30","close":"21:00","is_closed":false},"friday":{"open":"09:30","close":"21:30","is_closed":false},"saturday":{"open":"09:00","close":"21:30","is_closed":false},"sunday":{"open":"09:30","close":"20:30","is_closed":false}}'::jsonb, TRUE),
  ('stf-kabir', 'Kabir Singh', 'Men''s Skin & Scalp Therapist (Sample)', 'Focuses on charcoal detox facials, de-tan rituals, and restorative head & scalp therapy.', '/images/mens-grooming-care.jpg', '["srv-scalp-spa","srv-charcoal-cleanup","srv-detan-facial","srv-groom-package"]'::jsonb, '{"monday":{"open":"09:30","close":"21:00","is_closed":false},"tuesday":{"open":"09:30","close":"21:00","is_closed":true},"wednesday":{"open":"09:30","close":"21:00","is_closed":false},"thursday":{"open":"09:30","close":"21:00","is_closed":false},"friday":{"open":"09:30","close":"21:30","is_closed":false},"saturday":{"open":"09:00","close":"21:30","is_closed":false},"sunday":{"open":"09:30","close":"20:30","is_closed":false}}'::jsonb, TRUE)
ON CONFLICT (id) DO NOTHING;

INSERT INTO gallery_images (id, title, category, caption, image_url, sort_order, is_active) VALUES
  ('gal-1', 'Apna Men''s Grooming Lounge', 'interior', 'Custom stations, directional lighting, and leather barber chairs.', '/images/mens-lounge-hero.jpg', 1, TRUE),
  ('gal-2', 'Precision Skin Fade & Crop', 'haircuts', 'Clean scissor texture on top paired with a seamless fade.', '/images/mens-haircut-fade.jpg', 2, TRUE),
  ('gal-3', 'Executive Beard Sculpting', 'styling', 'Sharp cheek & jawline detailing with straight-razor finish.', '/images/mens-beard-trim.jpg', 3, TRUE),
  ('gal-4', 'Hot-Towel Shave Ritual', 'styling', 'Traditional steamed towel prep and close straight-razor craft.', '/images/mens-shave-ritual.jpg', 4, TRUE),
  ('gal-5', 'Natural Grey Blending & Tone', 'colouring', 'Ammonia-free dimensional colour tailored for natural depth.', '/images/mens-styling-studio.jpg', 5, TRUE),
  ('gal-6', 'Men''s Scalp & Skin Detox', 'skin', 'Charcoal detox, cooling massage, and restorative grooming care.', '/images/mens-grooming-care.jpg', 6, TRUE),
  ('gal-7', 'Groom & Event Prep Lounge', 'bridal', 'Complete wedding-day cut, shave, and skin prep for grooms.', '/images/mens-haircut-fade.jpg', 7, TRUE)
ON CONFLICT (id) DO NOTHING;
