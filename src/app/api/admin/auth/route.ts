import { NextRequest, NextResponse } from "next/server";
import {
  authenticateAdmin,
  clearAdminSessionCookie,
  getAdminSession,
  setAdminSessionCookie,
} from "@/lib/auth/admin-auth";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  return NextResponse.json({ authenticated: true, email: session.email });
}

export async function POST(req: NextRequest) {
  try {
    const { email, password } = (await req.json()) as {
      email?: string;
      password?: string;
    };
    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    const result = await authenticateAdmin(email, password);
    if (!result.success || !result.email) {
      return NextResponse.json(
        { error: result.error || "Authentication failed." },
        { status: 401 }
      );
    }

    await setAdminSessionCookie(result.email);
    return NextResponse.json({ authenticated: true, email: result.email });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}

export async function DELETE() {
  await clearAdminSessionCookie();
  return NextResponse.json({ authenticated: false });
}
