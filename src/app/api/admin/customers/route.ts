import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth/admin-auth";
import { getCustomersWithStats } from "@/lib/db/repository";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const customers = await getCustomersWithStats();
  return NextResponse.json({ customers });
}
