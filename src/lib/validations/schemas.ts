import { z } from "zod";

export const phoneRegex = /^[+]?[\d\s\-()]{8,16}$/;

export const bookingCreateSchema = z.object({
  service_id: z.string().min(1, "Please select a service"),
  staff_id: z.string().nullable().optional(),
  appointment_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format (YYYY-MM-DD)"),
  start_time: z
    .string()
    .regex(/^\d{2}:\d{2}$/, "Invalid time format (HH:mm)"),
  customer_name: z
    .string()
    .trim()
    .min(2, "Please enter your full name")
    .max(100, "Name is too long"),
  customer_phone: z
    .string()
    .trim()
    .regex(phoneRegex, "Please enter a valid 10-digit phone number"),
  customer_email: z
    .string()
    .trim()
    .email("Please enter a valid email address")
    .optional()
    .or(z.literal("")),
  notes: z.string().trim().max(500, "Notes cannot exceed 500 characters").optional(),
  offer_code: z.string().trim().max(40).optional(),
  // Honeypot anti-spam field — must remain empty
  website_url: z.string().max(0, "Spam detected").optional(),
});

export const appointmentStatusUpdateSchema = z.object({
  status: z.enum(["pending", "confirmed", "completed", "cancelled", "no_show"]),
});

export const appointmentRescheduleSchema = z.object({
  appointment_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  start_time: z.string().regex(/^\d{2}:\d{2}$/),
  staff_id: z.string().nullable().optional(),
});

export const serviceSchema = z.object({
  category_id: z.string().min(1, "Category is required"),
  name: z.string().trim().min(2, "Service name is required").max(120),
  description: z.string().trim().min(10, "Description must be at least 10 characters").max(600),
  image_url: z.string().trim().min(1, "Image URL is required"),
  price: z.coerce.number().min(0, "Price must be 0 or greater"),
  price_type: z.enum(["fixed", "starting_from"]),
  duration_minutes: z.coerce.number().int().min(10, "Minimum 10 minutes").max(480),
  gender_applicability: z.enum(["unisex", "women", "men"]),
  is_featured: z.boolean().default(false),
  is_popular: z.boolean().default(false),
  is_active: z.boolean().default(true),
  is_demo_price: z.boolean().default(true),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Category name is required").max(80),
  description: z.string().trim().max(300).default(""),
  image_url: z.string().trim().default("/images/hair-styling.png"),
  sort_order: z.coerce.number().int().min(0).default(0),
  is_active: z.boolean().default(true),
});

const daySlotSchema = z.object({
  open: z.string().regex(/^\d{2}:\d{2}$/),
  close: z.string().regex(/^\d{2}:\d{2}$/),
  is_closed: z.boolean(),
});

export const weeklyScheduleSchema = z.object({
  monday: daySlotSchema,
  tuesday: daySlotSchema,
  wednesday: daySlotSchema,
  thursday: daySlotSchema,
  friday: daySlotSchema,
  saturday: daySlotSchema,
  sunday: daySlotSchema,
});

export const staffSchema = z.object({
  name: z.string().trim().min(2, "Staff name is required").max(100),
  role: z.string().trim().min(2, "Role is required").max(100),
  bio: z.string().trim().min(5, "Bio is required").max(500),
  image_url: z.string().trim().min(1, "Image URL is required"),
  service_ids: z.array(z.string()).default([]),
  weekly_schedule: weeklyScheduleSchema.optional(),
  is_active: z.boolean().default(true),
});

export const offerSchema = z.object({
  title: z.string().trim().min(3, "Offer title is required").max(120),
  description: z.string().trim().min(5).max(400),
  code: z.string().trim().min(3).max(30).toUpperCase(),
  discount_type: z.enum(["percentage", "fixed"]),
  discount_value: z.coerce.number().positive("Discount must be positive"),
  service_ids: z.array(z.string()).default([]),
  expires_at: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  is_active: z.boolean().default(true),
});

export const gallerySchema = z.object({
  title: z.string().trim().min(2, "Title is required").max(120),
  category: z.enum(["interior", "haircuts", "styling", "colouring", "skin", "bridal"]),
  caption: z.string().trim().max(300).default(""),
  image_url: z.string().trim().min(1, "Image URL is required"),
  sort_order: z.coerce.number().int().min(0).default(0),
  is_active: z.boolean().default(true),
});

export const contactMessageSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(100),
  phone: z.string().trim().regex(phoneRegex, "Please enter a valid phone number"),
  email: z.string().trim().email("Invalid email").optional().or(z.literal("")),
  subject: z.string().trim().min(2, "Subject is required").max(140),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(1500),
  website_url: z.string().max(0).optional(),
});

export const businessSettingsSchema = z.object({
  salon_name: z.string().trim().min(2).max(100),
  tagline: z.string().trim().min(2).max(180),
  announcement_text: z.string().trim().max(220),
  announcement_enabled: z.boolean(),
  about_story: z.string().trim().min(10).max(2000),
  about_philosophy: z.string().trim().min(10).max(2000),
  hygiene_promise: z.string().trim().min(10).max(1500),
  address_line: z.string().trim().min(2).max(200),
  locality: z.string().trim().min(2).max(100),
  city: z.string().trim().min(2).max(100),
  state: z.string().trim().min(2).max(100),
  postal_code: z.string().trim().min(2).max(20),
  phone: z.string().trim().min(5).max(30),
  whatsapp_number: z.string().trim().min(5).max(30),
  email: z.string().trim().email(),
  google_maps_embed_url: z.string().trim().max(600).default(""),
  google_maps_directions_url: z.string().trim().max(400).default(""),
  instagram_url: z.string().trim().max(300).default(""),
  facebook_url: z.string().trim().max(300).default(""),
  currency: z.string().trim().min(1).max(10).default("INR"),
  currency_symbol: z.string().trim().min(1).max(5).default("₹"),
  weekly_hours: weeklyScheduleSchema,
  closed_dates: z.array(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).default([]),
  booking_buffer_minutes: z.coerce.number().int().min(0).max(120),
  advance_booking_days: z.coerce.number().int().min(1).max(180),
  auto_confirm_appointments: z.boolean(),
});
