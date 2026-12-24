import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth/admin-auth";
import {
  getBusinessSettings,
  resetLocalDemoDatabase,
  updateBusinessSettings,
} from "@/lib/db/repository";
import { businessSettingsSchema } from "@/lib/validations/schemas";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const settings = await getBusinessSettings();
  return NextResponse.json({ settings });
}

export async function PUT(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const parsed = businessSettingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid settings" },
      { status: 400 }
    );
  }
  const updated = await updateBusinessSettings(parsed.data);
  return NextResponse.json({ settings: updated });
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { action } = (await req.json()) as { action?: string };
  if (action === "reset_demo") {
    await resetLocalDemoDatabase();
    return NextResponse.json({ reset: true });
  }
  return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
}
