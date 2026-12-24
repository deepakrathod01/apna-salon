import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getSupabaseAnonClient, getSupabaseAdminClient, isSupabaseConfigured } from "../supabase/server";

const ADMIN_COOKIE_NAME = "apna_salon_admin_session";

function getSessionSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    "apna-salon-local-dev-secret-change-in-production"
  );
}

function getLocalAdminCredentials() {
  return {
    email: process.env.ADMIN_EMAIL || "admin@apnasalon.in",
    password: process.env.ADMIN_PASSWORD || "ApnaSalonAdmin!2026",
  };
}

function signToken(payload: string): string {
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("hex");
  return `${payload}.${sig}`;
}

function verifyToken(token: string): { email: string; exp: number } | null {
  const lastDot = token.lastIndexOf(".");
  if (lastDot === -1) return null;
  const payload = token.slice(0, lastDot);
  const sig = token.slice(lastDot + 1);
  const expected = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("hex");

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf-8")) as {
      email: string;
      exp: number;
    };
    if (!parsed.exp || Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function authenticateAdmin(
  email: string,
  password: string
): Promise<{ success: boolean; error?: string; email?: string }> {
  if (isSupabaseConfigured()) {
    const anon = getSupabaseAnonClient();
    const admin = getSupabaseAdminClient();
    if (anon && admin) {
      const { data, error } = await anon.auth.signInWithPassword({ email, password });
      if (error || !data.user) {
        return { success: false, error: "Invalid email or password." };
      }
      const { data: adminRow } = await admin
        .from("admin_users")
        .select("id, email, role")
        .eq("id", data.user.id)
        .maybeSingle();

      if (!adminRow) {
        return { success: false, error: "Account is not authorized as a salon admin." };
      }
      return { success: true, email: adminRow.email };
    }
  }

  const creds = getLocalAdminCredentials();
  if (
    email.trim().toLowerCase() === creds.email.toLowerCase() &&
    password === creds.password
  ) {
    return { success: true, email: creds.email };
  }

  return { success: false, error: "Invalid administrator credentials." };
}

export async function setAdminSessionCookie(email: string): Promise<void> {
  const payload = Buffer.from(
    JSON.stringify({
      email,
      exp: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 days
    })
  ).toString("base64url");

  const token = signToken(payload);
  const store = await cookies();
  store.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearAdminSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(ADMIN_COOKIE_NAME);
}

export async function getAdminSession(): Promise<{ email: string } | null> {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;
  const parsed = verifyToken(token);
  if (!parsed) return null;
  return { email: parsed.email };
}
