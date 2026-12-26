import { Db, MongoClient } from "mongodb";
import { createDemoSeedData } from "@/lib/db/seed-data";

const globalForMongo = globalThis as unknown as {
  __apnaSalonMongoClientPromise?: Promise<MongoClient>;
  __apnaSalonMongoSeedPromise?: Promise<void>;
};

export function isMongoConfigured(): boolean {
  return Boolean(process.env.MONGODB_URI?.trim());
}

async function getMongoClient(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    throw new Error("MONGODB_URI is not configured");
  }
  if (!globalForMongo.__apnaSalonMongoClientPromise) {
    const client = new MongoClient(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 8000,
    });
    globalForMongo.__apnaSalonMongoClientPromise = client.connect().catch((err) => {
      globalForMongo.__apnaSalonMongoClientPromise = undefined;
      throw err;
    });
  }
  return globalForMongo.__apnaSalonMongoClientPromise;
}

async function ensureMongoSeeded(db: Db): Promise<void> {
  if (!globalForMongo.__apnaSalonMongoSeedPromise) {
    globalForMongo.__apnaSalonMongoSeedPromise = (async () => {
      const existingSettings = await db
        .collection("business_settings")
        .countDocuments({ id: "default" }, { limit: 1 });

      if (existingSettings > 0) {
        const [hasLegacySeed, hasLegacyImages, hasLegacyStaff, hasLegacyHours, hasLegacyPhone] = await Promise.all([
          db.collection("services").countDocuments({ id: "srv-precision-cut" }, { limit: 1 }),
          db
            .collection("services")
            .countDocuments({ image_url: { $regex: "^/images/mens-" } }, { limit: 1 }),
          db.collection("staff").countDocuments({ id: "stf-aarav" }, { limit: 1 }),
          db
            .collection("business_settings")
            .countDocuments({ id: "default", "weekly_hours.monday.close": { $ne: "23:00" } }, { limit: 1 }),
          db
            .collection("business_settings")
            .countDocuments({ id: "default", phone: { $ne: "+91 73174 64158 / +91 63886 19657" } }, { limit: 1 }),
        ]);
        if (hasLegacySeed > 0 || hasLegacyImages > 0 || hasLegacyStaff > 0 || hasLegacyHours > 0 || hasLegacyPhone > 0) {
          const fresh = createDemoSeedData();
          await db.collection("service_categories").deleteMany({});
          await db.collection("service_categories").insertMany(fresh.categories.map((c) => ({ ...c })));
          await db.collection("services").deleteMany({});
          await db.collection("services").insertMany(fresh.services.map((s) => ({ ...s })));
          await db.collection("staff").deleteMany({});
          await db.collection("staff").insertMany(fresh.staff.map((m) => ({ ...m })));
          await db.collection("gallery_images").deleteMany({});
          await db.collection("gallery_images").insertMany(fresh.gallery.map((g) => ({ ...g })));
          await db
            .collection("business_settings")
            .updateOne({ id: "default" }, { $set: { ...fresh.settings } }, { upsert: true });
        }
        return;
      }

      const seed = createDemoSeedData();

      await Promise.all([
        db.collection("business_settings").createIndex({ id: 1 }, { unique: true }),
        db.collection("service_categories").createIndex({ id: 1 }, { unique: true }),
        db.collection("services").createIndex({ id: 1 }, { unique: true }),
        db.collection("staff").createIndex({ id: 1 }, { unique: true }),
        db.collection("offers").createIndex({ id: 1 }, { unique: true }),
        db.collection("gallery_images").createIndex({ id: 1 }, { unique: true }),
        db.collection("customers").createIndex({ id: 1 }, { unique: true }),
        db.collection("customers").createIndex({ phone: 1 }),
        db.collection("appointments").createIndex({ id: 1 }, { unique: true }),
        db.collection("appointments").createIndex({ appointment_date: 1 }),
        db.collection("contact_messages").createIndex({ id: 1 }, { unique: true }),
      ]);

      await db.collection("business_settings").insertOne({ ...seed.settings });
      if (seed.categories.length) {
        await db.collection("service_categories").insertMany(seed.categories.map((c) => ({ ...c })));
      }
      if (seed.services.length) {
        await db.collection("services").insertMany(seed.services.map((s) => ({ ...s })));
      }
      if (seed.staff.length) {
        await db.collection("staff").insertMany(seed.staff.map((m) => ({ ...m })));
      }
      if (seed.offers.length) {
        await db.collection("offers").insertMany(seed.offers.map((o) => ({ ...o })));
      }
      if (seed.gallery.length) {
        await db.collection("gallery_images").insertMany(seed.gallery.map((g) => ({ ...g })));
      }
      if (seed.customers.length) {
        await db.collection("customers").insertMany(seed.customers.map((c) => ({ ...c })));
      }
      if (seed.appointments.length) {
        await db.collection("appointments").insertMany(seed.appointments.map((a) => ({ ...a })));
      }
      if (seed.contact_messages.length) {
        await db.collection("contact_messages").insertMany(seed.contact_messages.map((m) => ({ ...m })));
      }
    })().catch((err) => {
      globalForMongo.__apnaSalonMongoSeedPromise = undefined;
      throw err;
    });
  }

  await globalForMongo.__apnaSalonMongoSeedPromise;
}

export async function getMongoDb(): Promise<Db | null> {
  if (!isMongoConfigured()) return null;
  try {
    const client = await getMongoClient();
    const dbName = process.env.MONGODB_DB_NAME?.trim() || "apna_salon";
    const db = client.db(dbName);
    await ensureMongoSeeded(db);
    return db;
  } catch (err) {
    console.error(
      "[MongoDB] Connection failed (verify Atlas Network Access 0.0.0.0/0 and cluster is active). Falling back to local store:",
      err instanceof Error ? err.message : err
    );
    return null;
  }
}
