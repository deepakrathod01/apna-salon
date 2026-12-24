export type AppointmentStatus =
  | "pending"
  | "confirmed"
  | "completed"
  | "cancelled"
  | "no_show";

export type PriceType = "fixed" | "starting_from";

export type GenderApplicability = "unisex" | "women" | "men";

export interface ServiceCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  image_url: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Service {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  description: string;
  image_url: string;
  price: number;
  price_type: PriceType;
  duration_minutes: number;
  gender_applicability: GenderApplicability;
  is_featured: boolean;
  is_popular: boolean;
  is_active: boolean;
  is_demo_price: boolean;
  created_at: string;
  updated_at: string;
}

export interface WorkingHoursSlot {
  open: string; // "10:00"
  close: string; // "20:30"
  is_closed: boolean;
}

export type DayOfWeekKey =
  | "monday"
  | "tuesday"
  | "wednesday"
  | "thursday"
  | "friday"
  | "saturday"
  | "sunday";

export type WeeklySchedule = Record<DayOfWeekKey, WorkingHoursSlot>;

export interface StaffMember {
  id: string;
  name: string;
  role: string;
  bio: string;
  image_url: string;
  service_ids: string[];
  weekly_schedule: WeeklySchedule;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Customer {
  id: string;
  full_name: string;
  phone: string;
  email: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Appointment {
  id: string;
  booking_reference: string;
  customer_id: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  service_id: string;
  service_name: string;
  service_price: number;
  duration_minutes: number;
  staff_id: string | null;
  staff_name: string;
  appointment_date: string; // YYYY-MM-DD
  start_time: string; // HH:mm
  end_time: string; // HH:mm
  status: AppointmentStatus;
  notes: string | null;
  offer_id: string | null;
  discount_amount: number;
  final_price: number;
  created_at: string;
  updated_at: string;
}

export type DiscountType = "percentage" | "fixed";

export interface Offer {
  id: string;
  title: string;
  description: string;
  code: string;
  discount_type: DiscountType;
  discount_value: number;
  service_ids: string[]; // empty = applies to all
  expires_at: string; // YYYY-MM-DD
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export type GalleryCategory =
  | "interior"
  | "haircuts"
  | "styling"
  | "colouring"
  | "skin"
  | "bridal";

export interface GalleryImage {
  id: string;
  title: string;
  category: GalleryCategory;
  caption: string;
  image_url: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
}

export interface BusinessSettings {
  id: string;
  salon_name: string;
  tagline: string;
  announcement_text: string;
  announcement_enabled: boolean;
  about_story: string;
  about_philosophy: string;
  hygiene_promise: string;
  address_line: string;
  locality: string;
  city: string;
  state: string;
  postal_code: string;
  phone: string;
  whatsapp_number: string;
  email: string;
  google_maps_embed_url: string;
  google_maps_directions_url: string;
  instagram_url: string;
  facebook_url: string;
  currency: string;
  currency_symbol: string;
  weekly_hours: WeeklySchedule;
  closed_dates: string[]; // YYYY-MM-DD
  booking_buffer_minutes: number;
  advance_booking_days: number;
  auto_confirm_appointments: boolean;
  updated_at: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface DashboardAnalytics {
  totalAppointments: number;
  todayAppointments: number;
  upcomingAppointments: number;
  completedAppointments: number;
  cancelledAppointments: number;
  totalRevenue: number;
  monthlyRevenue: number;
  newCustomersCount: number;
  returningCustomersCount: number;
  popularServices: Array<{ name: string; count: number; revenue: number }>;
  revenueByDay: Array<{ date: string; revenue: number; appointments: number }>;
  statusBreakdown: Array<{ status: string; count: number }>;
}
