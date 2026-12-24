import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth/admin-auth";
import { deleteStaff, getBusinessSettings, getStaff, upsertStaff } from "@/lib/db/repository";
import { staffSchema } from "@/lib/validations/schemas";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const staff = await getStaff(true);
  return NextResponse.json({ staff });
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const parsed = staffSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }
  const settings = await getBusinessSettings();
  const saved = await upsertStaff({
    ...parsed.data,
    weekly_schedule: parsed.data.weekly_schedule || settings.weekly_hours,
  });
  return NextResponse.json({ staff: saved }, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  if (!body.id) return NextResponse.json({ error: "Staff id required" }, { status: 400 });
  const parsed = staffSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }
  const settings = await getBusinessSettings();
  const saved = await upsertStaff({
    ...parsed.data,
    id: body.id,
    weekly_schedule: parsed.data.weekly_schedule || settings.weekly_hours,
  });
  return NextResponse.json({ staff: saved });
}

export async function DELETE(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Staff id required" }, { status: 400 });
  await deleteStaff(id);
  return NextResponse.json({ deleted: true });
}
