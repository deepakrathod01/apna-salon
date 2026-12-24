import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth/admin-auth";
import {
  getAppointments,
  getContactMessages,
  getDashboardAnalytics,
} from "@/lib/db/repository";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [analytics, appointments, messages] = await Promise.all([
    getDashboardAnalytics(),
    getAppointments(),
    getContactMessages(),
  ]);

  return NextResponse.json({
    analytics,
    recentAppointments: appointments.slice(0, 8),
    unreadMessagesCount: messages.filter((m) => !m.is_read).length,
  });
}
