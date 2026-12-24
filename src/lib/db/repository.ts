import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import {
  Appointment,
  AppointmentStatus,
  BusinessSettings,
  ContactMessage,
  Customer,
  DashboardAnalytics,
  GalleryImage,
  Offer,
  Service,
  ServiceCategory,
  StaffMember,
} from "@/types/salon";
import { createDemoSeedData, LocalDatabase } from "./seed-data";
import { getSupabaseAdminClient, isSupabaseConfigured } from "../supabase/server";
import { getMongoDb, isMongoConfigured } from "../mongodb/server";

const DATA_DIR = process.env.VERCEL
  ? path.join("/tmp", "apna-salon-data")
  : path.join(process.cwd(), "data");
const LOCAL_DB_PATH = path.join(DATA_DIR, "local-db.json");
let memoryFallbackDb: LocalDatabase | null = null;

function ensureLocalDb(): LocalDatabase {
  if (memoryFallbackDb) return memoryFallbackDb;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(LOCAL_DB_PATH)) {
      const seed = createDemoSeedData();
      fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(seed, null, 2), "utf-8");
      return seed;
    }
    const raw = fs.readFileSync(LOCAL_DB_PATH, "utf-8");
    return JSON.parse(raw) as LocalDatabase;
  } catch {
    memoryFallbackDb = createDemoSeedData();
    return memoryFallbackDb;
  }
}

function saveLocalDb(db: LocalDatabase): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(db, null, 2), "utf-8");
  } catch {
    memoryFallbackDb = db;
  }
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function generateBookingReference(): string {
  const year = new Date().getFullYear();
  const code = crypto.randomInt(10000, 99999);
  return `AS-${year}-${code}`;
}

export function addMinutesToTime(timeStr: string, minutes: number): string {
  const [h, m] = timeStr.split(":").map(Number);
  const total = h * 60 + m + minutes;
  const nh = Math.floor(total / 60) % 24;
  const nm = total % 60;
  return `${String(nh).padStart(2, "0")}:${String(nm).padStart(2, "0")}`;
}

// ============================================================================
// BUSINESS SETTINGS
// ============================================================================
export async function getBusinessSettings(): Promise<BusinessSettings> {
  const mongo = await getMongoDb();
  if (mongo) {
    const doc = await mongo
      .collection<BusinessSettings>("business_settings")
      .findOne({ id: "default" }, { projection: { _id: 0 } });
    if (doc) return doc;
  }
  const sb = getSupabaseAdminClient();
  if (sb) {
    const { data, error } = await sb
      .from("business_settings")
      .select("*")
      .eq("id", "default")
      .single();
    if (!error && data) return data as BusinessSettings;
  }
  return ensureLocalDb().settings;
}

export async function updateBusinessSettings(
  updates: Partial<BusinessSettings>
): Promise<BusinessSettings> {
  const now = new Date().toISOString();
  const mongo = await getMongoDb();
  if (mongo) {
    const current = await getBusinessSettings();
    const merged: BusinessSettings = { ...current, ...updates, id: "default", updated_at: now };
    await mongo
      .collection<BusinessSettings>("business_settings")
      .updateOne({ id: "default" }, { $set: merged }, { upsert: true });
    return merged;
  }
  const sb = getSupabaseAdminClient();
  if (sb) {
    const current = await getBusinessSettings();
    const merged = { ...current, ...updates, id: "default", updated_at: now };
    const { data, error } = await sb
      .from("business_settings")
      .upsert(merged)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as BusinessSettings;
  }
  const db = ensureLocalDb();
  db.settings = { ...db.settings, ...updates, id: "default", updated_at: now };
  saveLocalDb(db);
  return db.settings;
}

// ============================================================================
// CATEGORIES & SERVICES
// ============================================================================
export async function getCategories(includeInactive = false): Promise<ServiceCategory[]> {
  const mongo = await getMongoDb();
  if (mongo) {
    const filter = includeInactive ? {} : { is_active: true };
    return mongo
      .collection<ServiceCategory>("service_categories")
      .find(filter, { projection: { _id: 0 } })
      .sort({ sort_order: 1 })
      .toArray();
  }
  const sb = getSupabaseAdminClient();
  if (sb) {
    let query = sb.from("service_categories").select("*").order("sort_order", { ascending: true });
    if (!includeInactive) query = query.eq("is_active", true);
    const { data, error } = await query;
    if (!error && data) return data as ServiceCategory[];
  }
  const list = ensureLocalDb().categories;
  return (includeInactive ? list : list.filter((c) => c.is_active)).sort(
    (a, b) => a.sort_order - b.sort_order
  );
}

export async function upsertCategory(
  input: Omit<ServiceCategory, "id" | "slug" | "created_at" | "updated_at"> & { id?: string }
): Promise<ServiceCategory> {
  const now = new Date().toISOString();
  const id = input.id || `cat-${crypto.randomUUID().slice(0, 8)}`;
  const record: ServiceCategory = {
    ...input,
    id,
    slug: slugify(input.name),
    created_at: now,
    updated_at: now,
  };
  const mongo = await getMongoDb();
  if (mongo) {
    const col = mongo.collection<ServiceCategory>("service_categories");
    const existing = await col.findOne({ id }, { projection: { _id: 0, created_at: 1 } });
    if (existing?.created_at) record.created_at = existing.created_at;
    await col.updateOne({ id }, { $set: record }, { upsert: true });
    return record;
  }
  const sb = getSupabaseAdminClient();
  if (sb) {
    const { data, error } = await sb.from("service_categories").upsert(record).select().single();
    if (error) throw new Error(error.message);
    return data as ServiceCategory;
  }
  const db = ensureLocalDb();
  const idx = db.categories.findIndex((c) => c.id === id);
  if (idx >= 0) {
    record.created_at = db.categories[idx].created_at;
    db.categories[idx] = record;
  } else {
    db.categories.push(record);
  }
  saveLocalDb(db);
  return record;
}

export async function deleteCategory(id: string): Promise<void> {
  const mongo = await getMongoDb();
  if (mongo) {
    const count = await mongo.collection("services").countDocuments({ category_id: id }, { limit: 1 });
    if (count > 0) {
      throw new Error("Cannot delete category with existing services. Reassign or delete services first.");
    }
    await mongo.collection("service_categories").deleteOne({ id });
    return;
  }
  const sb = getSupabaseAdminClient();
  if (sb) {
    const { error } = await sb.from("service_categories").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }
  const db = ensureLocalDb();
  const hasServices = db.services.some((s) => s.category_id === id);
  if (hasServices) {
    throw new Error("Cannot delete category with existing services. Reassign or delete services first.");
  }
  db.categories = db.categories.filter((c) => c.id !== id);
  saveLocalDb(db);
}

export async function getServices(includeInactive = false): Promise<Service[]> {
  const mongo = await getMongoDb();
  if (mongo) {
    const filter = includeInactive ? {} : { is_active: true };
    return mongo
      .collection<Service>("services")
      .find(filter, { projection: { _id: 0 } })
      .sort({ created_at: 1 })
      .toArray();
  }
  const sb = getSupabaseAdminClient();
  if (sb) {
    let query = sb.from("services").select("*").order("created_at", { ascending: true });
    if (!includeInactive) query = query.eq("is_active", true);
    const { data, error } = await query;
    if (!error && data) return data as Service[];
  }
  const list = ensureLocalDb().services;
  return includeInactive ? list : list.filter((s) => s.is_active);
}

export async function upsertService(
  input: Omit<Service, "id" | "slug" | "created_at" | "updated_at"> & { id?: string }
): Promise<Service> {
  const now = new Date().toISOString();
  const id = input.id || `srv-${crypto.randomUUID().slice(0, 8)}`;
  const record: Service = {
    ...input,
    id,
    slug: slugify(input.name),
    created_at: now,
    updated_at: now,
  };
  const mongo = await getMongoDb();
  if (mongo) {
    const col = mongo.collection<Service>("services");
    const existing = await col.findOne({ id }, { projection: { _id: 0, created_at: 1 } });
    if (existing?.created_at) record.created_at = existing.created_at;
    await col.updateOne({ id }, { $set: record }, { upsert: true });
    return record;
  }
  const sb = getSupabaseAdminClient();
  if (sb) {
    const { data, error } = await sb.from("services").upsert(record).select().single();
    if (error) throw new Error(error.message);
    return data as Service;
  }
  const db = ensureLocalDb();
  const idx = db.services.findIndex((s) => s.id === id);
  if (idx >= 0) {
    record.created_at = db.services[idx].created_at;
    db.services[idx] = record;
  } else {
    db.services.push(record);
  }
  saveLocalDb(db);
  return record;
}

export async function deleteService(id: string): Promise<void> {
  const mongo = await getMongoDb();
  if (mongo) {
    await mongo.collection("services").deleteOne({ id });
    return;
  }
  const sb = getSupabaseAdminClient();
  if (sb) {
    const { error } = await sb.from("services").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }
  const db = ensureLocalDb();
  db.services = db.services.filter((s) => s.id !== id);
  saveLocalDb(db);
}

// ============================================================================
// STAFF
// ============================================================================
export async function getStaff(includeInactive = false): Promise<StaffMember[]> {
  const mongo = await getMongoDb();
  if (mongo) {
    const filter = includeInactive ? {} : { is_active: true };
    return mongo
      .collection<StaffMember>("staff")
      .find(filter, { projection: { _id: 0 } })
      .sort({ created_at: 1 })
      .toArray();
  }
  const sb = getSupabaseAdminClient();
  if (sb) {
    let query = sb.from("staff").select("*").order("created_at", { ascending: true });
    if (!includeInactive) query = query.eq("is_active", true);
    const { data, error } = await query;
    if (!error && data) return data as StaffMember[];
  }
  const list = ensureLocalDb().staff;
  return includeInactive ? list : list.filter((s) => s.is_active);
}

export async function upsertStaff(
  input: Omit<StaffMember, "id" | "created_at" | "updated_at"> & { id?: string }
): Promise<StaffMember> {
  const now = new Date().toISOString();
  const id = input.id || `stf-${crypto.randomUUID().slice(0, 8)}`;
  const record: StaffMember = {
    ...input,
    id,
    created_at: now,
    updated_at: now,
  };
  const mongo = await getMongoDb();
  if (mongo) {
    const col = mongo.collection<StaffMember>("staff");
    const existing = await col.findOne({ id }, { projection: { _id: 0, created_at: 1 } });
    if (existing?.created_at) record.created_at = existing.created_at;
    await col.updateOne({ id }, { $set: record }, { upsert: true });
    return record;
  }
  const sb = getSupabaseAdminClient();
  if (sb) {
    const { data, error } = await sb.from("staff").upsert(record).select().single();
    if (error) throw new Error(error.message);
    return data as StaffMember;
  }
  const db = ensureLocalDb();
  const idx = db.staff.findIndex((s) => s.id === id);
  if (idx >= 0) {
    record.created_at = db.staff[idx].created_at;
    db.staff[idx] = record;
  } else {
    db.staff.push(record);
  }
  saveLocalDb(db);
  return record;
}

export async function deleteStaff(id: string): Promise<void> {
  const mongo = await getMongoDb();
  if (mongo) {
    await mongo.collection("staff").deleteOne({ id });
    return;
  }
  const sb = getSupabaseAdminClient();
  if (sb) {
    const { error } = await sb.from("staff").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }
  const db = ensureLocalDb();
  db.staff = db.staff.filter((s) => s.id !== id);
  saveLocalDb(db);
}

// ============================================================================
// OFFERS & GALLERY
// ============================================================================
export async function getOffers(includeInactive = false): Promise<Offer[]> {
  const mongo = await getMongoDb();
  if (mongo) {
    const today = new Date().toISOString().slice(0, 10);
    const filter = includeInactive ? {} : { is_active: true, expires_at: { $gte: today } };
    return mongo
      .collection<Offer>("offers")
      .find(filter, { projection: { _id: 0 } })
      .sort({ created_at: -1 })
      .toArray();
  }
  const sb = getSupabaseAdminClient();
  if (sb) {
    let query = sb.from("offers").select("*").order("created_at", { ascending: false });
    if (!includeInactive) query = query.eq("is_active", true);
    const { data, error } = await query;
    if (!error && data) return data as Offer[];
  }
  const list = ensureLocalDb().offers;
  const today = new Date().toISOString().slice(0, 10);
  return includeInactive
    ? list
    : list.filter((o) => o.is_active && o.expires_at >= today);
}

export async function upsertOffer(
  input: Omit<Offer, "id" | "created_at" | "updated_at"> & { id?: string }
): Promise<Offer> {
  const now = new Date().toISOString();
  const id = input.id || `off-${crypto.randomUUID().slice(0, 8)}`;
  const record: Offer = { ...input, id, created_at: now, updated_at: now };
  const mongo = await getMongoDb();
  if (mongo) {
    const col = mongo.collection<Offer>("offers");
    const existing = await col.findOne({ id }, { projection: { _id: 0, created_at: 1 } });
    if (existing?.created_at) record.created_at = existing.created_at;
    await col.updateOne({ id }, { $set: record }, { upsert: true });
    return record;
  }
  const sb = getSupabaseAdminClient();
  if (sb) {
    const { data, error } = await sb.from("offers").upsert(record).select().single();
    if (error) throw new Error(error.message);
    return data as Offer;
  }
  const db = ensureLocalDb();
  const idx = db.offers.findIndex((o) => o.id === id);
  if (idx >= 0) {
    record.created_at = db.offers[idx].created_at;
    db.offers[idx] = record;
  } else {
    db.offers.push(record);
  }
  saveLocalDb(db);
  return record;
}

export async function deleteOffer(id: string): Promise<void> {
  const mongo = await getMongoDb();
  if (mongo) {
    await mongo.collection("offers").deleteOne({ id });
    return;
  }
  const sb = getSupabaseAdminClient();
  if (sb) {
    const { error } = await sb.from("offers").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }
  const db = ensureLocalDb();
  db.offers = db.offers.filter((o) => o.id !== id);
  saveLocalDb(db);
}

export async function getGalleryImages(includeInactive = false): Promise<GalleryImage[]> {
  const mongo = await getMongoDb();
  if (mongo) {
    const filter = includeInactive ? {} : { is_active: true };
    return mongo
      .collection<GalleryImage>("gallery_images")
      .find(filter, { projection: { _id: 0 } })
      .sort({ sort_order: 1 })
      .toArray();
  }
  const sb = getSupabaseAdminClient();
  if (sb) {
    let query = sb.from("gallery_images").select("*").order("sort_order", { ascending: true });
    if (!includeInactive) query = query.eq("is_active", true);
    const { data, error } = await query;
    if (!error && data) return data as GalleryImage[];
  }
  const list = ensureLocalDb().gallery;
  return (includeInactive ? list : list.filter((g) => g.is_active)).sort(
    (a, b) => a.sort_order - b.sort_order
  );
}

export async function upsertGalleryImage(
  input: Omit<GalleryImage, "id" | "created_at"> & { id?: string }
): Promise<GalleryImage> {
  const now = new Date().toISOString();
  const id = input.id || `gal-${crypto.randomUUID().slice(0, 8)}`;
  const record: GalleryImage = { ...input, id, created_at: now };
  const mongo = await getMongoDb();
  if (mongo) {
    const col = mongo.collection<GalleryImage>("gallery_images");
    const existing = await col.findOne({ id }, { projection: { _id: 0, created_at: 1 } });
    if (existing?.created_at) record.created_at = existing.created_at;
    await col.updateOne({ id }, { $set: record }, { upsert: true });
    return record;
  }
  const sb = getSupabaseAdminClient();
  if (sb) {
    const { data, error } = await sb.from("gallery_images").upsert(record).select().single();
    if (error) throw new Error(error.message);
    return data as GalleryImage;
  }
  const db = ensureLocalDb();
  const idx = db.gallery.findIndex((g) => g.id === id);
  if (idx >= 0) {
    record.created_at = db.gallery[idx].created_at;
    db.gallery[idx] = record;
  } else {
    db.gallery.push(record);
  }
  saveLocalDb(db);
  return record;
}

export async function deleteGalleryImage(id: string): Promise<void> {
  const mongo = await getMongoDb();
  if (mongo) {
    await mongo.collection("gallery_images").deleteOne({ id });
    return;
  }
  const sb = getSupabaseAdminClient();
  if (sb) {
    const { error } = await sb.from("gallery_images").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }
  const db = ensureLocalDb();
  db.gallery = db.gallery.filter((g) => g.id !== id);
  saveLocalDb(db);
}

// ============================================================================
// APPOINTMENTS & CUSTOMERS
// ============================================================================
export async function getAppointments(): Promise<Appointment[]> {
  const mongo = await getMongoDb();
  if (mongo) {
    return mongo
      .collection<Appointment>("appointments")
      .find({}, { projection: { _id: 0 } })
      .sort({ appointment_date: -1, start_time: 1 })
      .toArray();
  }
  const sb = getSupabaseAdminClient();
  if (sb) {
    const { data, error } = await sb
      .from("appointments")
      .select("*")
      .order("appointment_date", { ascending: false })
      .order("start_time", { ascending: true });
    if (!error && data) return data as Appointment[];
  }
  return [...ensureLocalDb().appointments].sort((a, b) =>
    `${b.appointment_date}T${b.start_time}`.localeCompare(`${a.appointment_date}T${a.start_time}`)
  );
}

export async function findOrCreateCustomer(input: {
  full_name: string;
  phone: string;
  email?: string | null;
}): Promise<Customer> {
  const normalizedPhone = input.phone.replace(/\s+/g, "");
  const now = new Date().toISOString();
  const mongo = await getMongoDb();

  if (mongo) {
    const col = mongo.collection<Customer>("customers");
    const existing = await col.findOne({ phone: normalizedPhone }, { projection: { _id: 0 } });
    if (existing) {
      const updated: Customer = {
        ...existing,
        full_name: input.full_name,
        email: input.email || existing.email,
        updated_at: now,
      };
      await col.updateOne({ id: existing.id }, { $set: updated });
      return updated;
    }
    const customer: Customer = {
      id: `cus-${crypto.randomUUID().slice(0, 8)}`,
      full_name: input.full_name,
      phone: normalizedPhone,
      email: input.email || null,
      notes: null,
      created_at: now,
      updated_at: now,
    };
    await col.insertOne({ ...customer });
    return customer;
  }

  const sb = getSupabaseAdminClient();

  if (sb) {
    const { data: existing } = await sb
      .from("customers")
      .select("*")
      .eq("phone", normalizedPhone)
      .maybeSingle();
    if (existing) return existing as Customer;

    const customer: Customer = {
      id: `cus-${crypto.randomUUID().slice(0, 8)}`,
      full_name: input.full_name,
      phone: normalizedPhone,
      email: input.email || null,
      notes: null,
      created_at: now,
      updated_at: now,
    };
    const { data, error } = await sb.from("customers").insert(customer).select().single();
    if (error) throw new Error(error.message);
    return data as Customer;
  }

  const db = ensureLocalDb();
  const existing = db.customers.find((c) => c.phone === normalizedPhone);
  if (existing) {
    existing.full_name = input.full_name;
    if (input.email) existing.email = input.email;
    existing.updated_at = now;
    saveLocalDb(db);
    return existing;
  }

  const customer: Customer = {
    id: `cus-${crypto.randomUUID().slice(0, 8)}`,
    full_name: input.full_name,
    phone: normalizedPhone,
    email: input.email || null,
    notes: null,
    created_at: now,
    updated_at: now,
  };
  db.customers.push(customer);
  saveLocalDb(db);
  return customer;
}

export async function createAppointmentRecord(
  appointment: Omit<Appointment, "id" | "booking_reference" | "created_at" | "updated_at">
): Promise<Appointment> {
  const now = new Date().toISOString();
  const record: Appointment = {
    ...appointment,
    id: `apt-${crypto.randomUUID().slice(0, 10)}`,
    booking_reference: generateBookingReference(),
    created_at: now,
    updated_at: now,
  };
  const mongo = await getMongoDb();
  if (mongo) {
    await mongo.collection<Appointment>("appointments").insertOne({ ...record });
    return record;
  }
  const sb = getSupabaseAdminClient();
  if (sb) {
    const { data, error } = await sb.from("appointments").insert(record).select().single();
    if (error) throw new Error(error.message);
    return data as Appointment;
  }
  const db = ensureLocalDb();
  db.appointments.push(record);
  saveLocalDb(db);
  return record;
}

export async function updateAppointmentStatus(
  id: string,
  status: AppointmentStatus
): Promise<Appointment> {
  const now = new Date().toISOString();
  const mongo = await getMongoDb();
  if (mongo) {
    const updated = await mongo
      .collection<Appointment>("appointments")
      .findOneAndUpdate(
        { id },
        { $set: { status, updated_at: now } },
        { returnDocument: "after", projection: { _id: 0 } }
      );
    if (!updated) throw new Error("Appointment not found");
    return updated;
  }
  const sb = getSupabaseAdminClient();
  if (sb) {
    const { data, error } = await sb
      .from("appointments")
      .update({ status, updated_at: now })
      .eq("id", id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as Appointment;
  }
  const db = ensureLocalDb();
  const apt = db.appointments.find((a) => a.id === id);
  if (!apt) throw new Error("Appointment not found");
  apt.status = status;
  apt.updated_at = now;
  saveLocalDb(db);
  return apt;
}

export async function rescheduleAppointmentRecord(
  id: string,
  updates: {
    appointment_date: string;
    start_time: string;
    end_time: string;
    staff_id: string | null;
    staff_name: string;
  }
): Promise<Appointment> {
  const now = new Date().toISOString();
  const mongo = await getMongoDb();
  if (mongo) {
    const updated = await mongo
      .collection<Appointment>("appointments")
      .findOneAndUpdate(
        { id },
        { $set: { ...updates, updated_at: now } },
        { returnDocument: "after", projection: { _id: 0 } }
      );
    if (!updated) throw new Error("Appointment not found");
    return updated;
  }
  const sb = getSupabaseAdminClient();
  if (sb) {
    const { data, error } = await sb
      .from("appointments")
      .update({ ...updates, updated_at: now })
      .eq("id", id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as Appointment;
  }
  const db = ensureLocalDb();
  const apt = db.appointments.find((a) => a.id === id);
  if (!apt) throw new Error("Appointment not found");
  Object.assign(apt, updates, { updated_at: now });
  saveLocalDb(db);
  return apt;
}

export async function getCustomersWithStats(): Promise<
  Array<
    Customer & {
      total_appointments: number;
      total_spent: number;
      last_visit: string | null;
    }
  >
> {
  const mongo = await getMongoDb();
  const sb = getSupabaseAdminClient();
  let customers: Customer[] = [];
  let appointments: Appointment[] = [];

  if (mongo) {
    [customers, appointments] = await Promise.all([
      mongo.collection<Customer>("customers").find({}, { projection: { _id: 0 } }).sort({ created_at: -1 }).toArray(),
      mongo.collection<Appointment>("appointments").find({}, { projection: { _id: 0 } }).toArray(),
    ]);
  } else if (sb) {
    const [cRes, aRes] = await Promise.all([
      sb.from("customers").select("*").order("created_at", { ascending: false }),
      sb.from("appointments").select("*"),
    ]);
    customers = (cRes.data || []) as Customer[];
    appointments = (aRes.data || []) as Appointment[];
  } else {
    const db = ensureLocalDb();
    customers = db.customers;
    appointments = db.appointments;
  }

  return customers.map((customer) => {
    const custApts = appointments.filter((a) => a.customer_id === customer.id);
    const validSpendApts = custApts.filter(
      (a) => a.status === "completed" || a.status === "confirmed"
    );
    const total_spent = validSpendApts.reduce((sum, a) => sum + Number(a.final_price || 0), 0);
    const sortedDates = custApts
      .map((a) => a.appointment_date)
      .sort((a, b) => b.localeCompare(a));
    return {
      ...customer,
      total_appointments: custApts.length,
      total_spent,
      last_visit: sortedDates[0] || null,
    };
  });
}

// ============================================================================
// CONTACT MESSAGES & ANALYTICS
// ============================================================================
export async function createContactMessage(
  input: Omit<ContactMessage, "id" | "is_read" | "created_at">
): Promise<ContactMessage> {
  const record: ContactMessage = {
    ...input,
    id: `msg-${crypto.randomUUID().slice(0, 8)}`,
    is_read: false,
    created_at: new Date().toISOString(),
  };
  const mongo = await getMongoDb();
  if (mongo) {
    await mongo.collection<ContactMessage>("contact_messages").insertOne({ ...record });
    return record;
  }
  const sb = getSupabaseAdminClient();
  if (sb) {
    const { data, error } = await sb.from("contact_messages").insert(record).select().single();
    if (error) throw new Error(error.message);
    return data as ContactMessage;
  }
  const db = ensureLocalDb();
  db.contact_messages.unshift(record);
  saveLocalDb(db);
  return record;
}

export async function getContactMessages(): Promise<ContactMessage[]> {
  const mongo = await getMongoDb();
  if (mongo) {
    return mongo
      .collection<ContactMessage>("contact_messages")
      .find({}, { projection: { _id: 0 } })
      .sort({ created_at: -1 })
      .toArray();
  }
  const sb = getSupabaseAdminClient();
  if (sb) {
    const { data, error } = await sb
      .from("contact_messages")
      .select("*")
      .order("created_at", { ascending: false });
    if (!error && data) return data as ContactMessage[];
  }
  return ensureLocalDb().contact_messages;
}

export async function getDashboardAnalytics(): Promise<DashboardAnalytics> {
  const appointments = await getAppointments();
  const customers = await getCustomersWithStats();
  const today = new Date().toISOString().slice(0, 10);
  const currentMonth = today.slice(0, 7);

  const todayAppointments = appointments.filter((a) => a.appointment_date === today).length;
  const upcomingAppointments = appointments.filter(
    (a) =>
      a.appointment_date >= today &&
      (a.status === "pending" || a.status === "confirmed")
  ).length;
  const completedAppointments = appointments.filter((a) => a.status === "completed").length;
  const cancelledAppointments = appointments.filter((a) => a.status === "cancelled").length;

  const revenueEligible = appointments.filter(
    (a) => a.status === "completed" || a.status === "confirmed"
  );
  const totalRevenue = revenueEligible.reduce((s, a) => s + Number(a.final_price || 0), 0);
  const monthlyRevenue = revenueEligible
    .filter((a) => a.appointment_date.startsWith(currentMonth))
    .reduce((s, a) => s + Number(a.final_price || 0), 0);

  const newCustomersCount = customers.filter((c) => c.total_appointments <= 1).length;
  const returningCustomersCount = customers.filter((c) => c.total_appointments > 1).length;

  const serviceMap = new Map<string, { name: string; count: number; revenue: number }>();
  for (const apt of appointments) {
    if (apt.status === "cancelled") continue;
    const prev = serviceMap.get(apt.service_name) || {
      name: apt.service_name,
      count: 0,
      revenue: 0,
    };
    prev.count += 1;
    if (apt.status === "completed" || apt.status === "confirmed") {
      prev.revenue += Number(apt.final_price || 0);
    }
    serviceMap.set(apt.service_name, prev);
  }
  const popularServices = Array.from(serviceMap.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  const dayMap = new Map<string, { date: string; revenue: number; appointments: number }>();
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    dayMap.set(key, { date: key.slice(5), revenue: 0, appointments: 0 });
  }
  for (const apt of appointments) {
    const entry = dayMap.get(apt.appointment_date);
    if (entry && apt.status !== "cancelled") {
      entry.appointments += 1;
      if (apt.status === "completed" || apt.status === "confirmed") {
        entry.revenue += Number(apt.final_price || 0);
      }
    }
  }

  const statuses: AppointmentStatus[] = [
    "pending",
    "confirmed",
    "completed",
    "cancelled",
    "no_show",
  ];
  const statusBreakdown = statuses.map((status) => ({
    status,
    count: appointments.filter((a) => a.status === status).length,
  }));

  return {
    totalAppointments: appointments.length,
    todayAppointments,
    upcomingAppointments,
    completedAppointments,
    cancelledAppointments,
    totalRevenue,
    monthlyRevenue,
    newCustomersCount,
    returningCustomersCount,
    popularServices,
    revenueByDay: Array.from(dayMap.values()),
    statusBreakdown,
  };
}

export async function resetLocalDemoDatabase(): Promise<void> {
  if (isMongoConfigured() || isSupabaseConfigured()) {
    throw new Error("Reset is only available in local development mode.");
  }
  const seed = createDemoSeedData();
  saveLocalDb(seed);
}
