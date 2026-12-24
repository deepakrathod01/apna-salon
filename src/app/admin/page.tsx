import React from "react";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth/admin-auth";
import {
  getAppointments,
  getBusinessSettings,
  getCategories,
  getCustomersWithStats,
  getDashboardAnalytics,
  getGalleryImages,
  getOffers,
  getServices,
  getStaff,
} from "@/lib/db/repository";
import { AdminDashboardShell } from "@/components/admin/AdminDashboardShell";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const [
    analytics,
    appointments,
    services,
    categories,
    staff,
    customers,
    offers,
    gallery,
    settings,
  ] = await Promise.all([
    getDashboardAnalytics(),
    getAppointments(),
    getServices(true),
    getCategories(true),
    getStaff(true),
    getCustomersWithStats(),
    getOffers(true),
    getGalleryImages(true),
    getBusinessSettings(),
  ]);

  return (
    <AdminDashboardShell
      adminEmail={session.email}
      initialData={{
        analytics,
        appointments,
        services,
        categories,
        staff,
        customers,
        offers,
        gallery,
        settings,
      }}
    />
  );
}
