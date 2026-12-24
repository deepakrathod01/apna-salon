"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  BarChart3,
  CalendarDays,
  Download,
  ExternalLink,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Scissors,
  Settings,
  Sparkles,
  Users,
  UserCheck,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Appointment,
  BusinessSettings,
  Customer,
  DashboardAnalytics,
  GalleryImage,
  Offer,
  Service,
  ServiceCategory,
  StaffMember,
} from "@/types/salon";
import { SalonLogo } from "@/components/brand/SalonLogo";
import { AdminAppointmentsPanel } from "./AdminAppointmentsPanel";
import {
  AdminCustomersPanel,
  AdminGalleryPanel,
  AdminOffersPanel,
  AdminServicesPanel,
  AdminSettingsPanel,
  AdminStaffPanel,
} from "./AdminCatalogPanels";

type AdminTab =
  | "overview"
  | "appointments"
  | "services"
  | "staff"
  | "customers"
  | "offers"
  | "gallery"
  | "settings"
  | "reports";

interface AdminDashboardShellProps {
  adminEmail: string;
  initialData: {
    analytics: DashboardAnalytics;
    appointments: Appointment[];
    services: Service[];
    categories: ServiceCategory[];
    staff: StaffMember[];
    customers: Array<
      Customer & { total_appointments: number; total_spent: number; last_visit: string | null }
    >;
    offers: Offer[];
    gallery: GalleryImage[];
    settings: BusinessSettings;
  };
}

const NAV_ITEMS: Array<{
  id: AdminTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "appointments", label: "Appointments", icon: CalendarDays },
  { id: "services", label: "Services", icon: Scissors },
  { id: "staff", label: "Staff", icon: UserCheck },
  { id: "customers", label: "Customers", icon: Users },
  { id: "offers", label: "Offers", icon: Sparkles },
  { id: "gallery", label: "Gallery", icon: ImageIcon },
  { id: "reports", label: "Reports", icon: BarChart3 },
  { id: "settings", label: "Settings", icon: Settings },
];

export function AdminDashboardShell({
  adminEmail,
  initialData,
}: AdminDashboardShellProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [data, setData] = useState(initialData);

  const refreshAll = async () => {
    const [ovRes, aptRes, srvRes, catRes, stfRes, cusRes, offRes, galRes, setRes] =
      await Promise.all([
        fetch("/api/admin/overview"),
        fetch("/api/admin/appointments"),
        fetch("/api/admin/services"),
        fetch("/api/admin/categories"),
        fetch("/api/admin/staff"),
        fetch("/api/admin/customers"),
        fetch("/api/admin/offers"),
        fetch("/api/admin/gallery"),
        fetch("/api/admin/settings"),
      ]);

    const [ov, apt, srv, cat, stf, cus, off, gal, set] = await Promise.all([
      ovRes.json(),
      aptRes.json(),
      srvRes.json(),
      catRes.json(),
      stfRes.json(),
      cusRes.json(),
      offRes.json(),
      galRes.json(),
      setRes.json(),
    ]);

    setData((prev) => ({
      analytics: ov.analytics || prev.analytics,
      appointments: apt.appointments || prev.appointments,
      services: srv.services || prev.services,
      categories: cat.categories || prev.categories,
      staff: stf.staff || prev.staff,
      customers: cus.customers || prev.customers,
      offers: off.offers || prev.offers,
      gallery: gal.gallery || prev.gallery,
      settings: set.settings || prev.settings,
    }));
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    router.push("/admin/login");
    router.refresh();
  };

  const { analytics, settings } = data;
  const sym = settings.currency_symbol;

  return (
    <div className="min-h-screen bg-[#05070B] text-white flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 bg-[#0B1120] text-white shrink-0 flex flex-col border-b lg:border-b-0 lg:border-r border-[#1E293B]">
        <div className="p-4 border-b border-[#1E293B] flex items-center justify-between">
          <SalonLogo variant="light" />
        </div>

        <nav className="flex-1 p-3 flex lg:flex-col gap-1 overflow-x-auto" aria-label="Admin Sidebar">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`relative flex items-center gap-2.5 px-3 py-2.5 rounded-md text-xs font-semibold whitespace-nowrap transition ${
                  active ? "text-white" : "text-[#94A3B8] hover:text-white hover:bg-[#1E293B]/50"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="admin-nav-active"
                    transition={{ type: "spring", stiffness: 360, damping: 28 }}
                    className="absolute inset-0 rounded-md bg-gradient-to-r from-[#2563EB] to-[#3B82F6]"
                  />
                )}
                <Icon className="relative z-10 h-4 w-4 shrink-0" />
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="hidden lg:block p-4 border-t border-[#1E293B] space-y-2 text-xs">
          <p className="text-[#64748B] truncate">{adminEmail}</p>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full inline-flex items-center gap-2 text-[#94A3B8] hover:text-white py-1 transition"
          >
            <LogOut className="h-3.5 w-3.5 text-[#3B82F6]" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 bg-gradient-to-b from-[#05070B] via-[#0B1120]/40 to-[#05070B]">
        <header className="bg-[#0B1120]/85 backdrop-blur-md border-b border-[#1E293B] px-6 py-3.5 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-base font-bold text-white capitalize tracking-wide">
              {activeTab}
            </h1>
            <p className="text-[11px] text-[#60A5FA]">
              {settings.salon_name} Operations Console
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 border border-[#1E293B] bg-[#0F172A] px-3 py-1.5 rounded-md text-xs text-[#CBD5E1] hover:border-[#3B82F6] hover:text-white transition"
            >
              <span>View Site</span>
              <ExternalLink className="h-3 w-3 text-[#60A5FA]" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="lg:hidden border border-[#1E293B] bg-[#0F172A] px-3 py-1.5 rounded-md text-xs text-white"
            >
              Sign Out
            </button>
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-6">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-6"
          >
            {activeTab === "overview" && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
                  <div className="bg-[#0F172A] border border-[#1E293B] rounded-md p-4">
                    <p className="text-[11px] uppercase tracking-wider text-[#94A3B8]">
                      Total Bookings
                    </p>
                    <p className="mt-1 text-2xl font-bold text-white">
                      {analytics.totalAppointments}
                    </p>
                    <p className="text-[11px] text-[#60A5FA] mt-0.5">
                      {analytics.todayAppointments} today · {analytics.upcomingAppointments} upcoming
                    </p>
                  </div>
                  <div className="bg-[#0F172A] border border-[#1E293B] rounded-md p-4">
                    <p className="text-[11px] uppercase tracking-wider text-[#94A3B8]">
                      Monthly Revenue
                    </p>
                    <p className="mt-1 text-2xl font-bold text-white">
                      {sym}
                      {analytics.monthlyRevenue.toLocaleString("en-IN")}
                    </p>
                    <p className="text-[11px] text-[#64748B] mt-0.5">
                      All-time: {sym}
                      {analytics.totalRevenue.toLocaleString("en-IN")}
                    </p>
                  </div>
                  <div className="bg-[#0F172A] border border-[#1E293B] rounded-md p-4">
                    <p className="text-[11px] uppercase tracking-wider text-[#94A3B8]">
                      Completed / Cancelled
                    </p>
                    <p className="mt-1 text-2xl font-bold text-white">
                      {analytics.completedAppointments} / {analytics.cancelledAppointments}
                    </p>
                    <p className="text-[11px] text-[#64748B] mt-0.5">From live records</p>
                  </div>
                  <div className="bg-[#0F172A] border border-[#1E293B] rounded-md p-4">
                    <p className="text-[11px] uppercase tracking-wider text-[#94A3B8]">
                      New vs Returning
                    </p>
                    <p className="mt-1 text-2xl font-bold text-white">
                      {analytics.newCustomersCount} / {analytics.returningCustomersCount}
                    </p>
                    <p className="text-[11px] text-[#64748B] mt-0.5">Unique guests</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="bg-[#0F172A] border border-[#1E293B] rounded-md p-5">
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-[#60A5FA] mb-4">
                      7-Day Revenue Trend ({sym})
                    </h2>
                    {analytics.totalAppointments === 0 ? (
                      <div className="h-52 flex items-center justify-center text-xs text-[#64748B]">
                        No appointment revenue recorded yet.
                      </div>
                    ) : (
                      <div className="h-52">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={analytics.revenueByDay}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                            <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#94A3B8" }} />
                            <YAxis tick={{ fontSize: 11, fill: "#94A3B8" }} />
                            <Tooltip
                              contentStyle={{
                                backgroundColor: "#05070B",
                                borderColor: "#1E293B",
                                color: "#FFFFFF",
                              }}
                            />
                            <Bar dataKey="revenue" fill="#3B82F6" radius={[3, 3, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    )}
                  </div>

                  <div className="bg-[#0F172A] border border-[#1E293B] rounded-md p-5">
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-[#60A5FA] mb-4">
                      Popular Services
                    </h2>
                    {analytics.popularServices.length === 0 ? (
                      <div className="h-52 flex items-center justify-center text-xs text-[#64748B]">
                        Service popularity will populate as guests book appointments.
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {analytics.popularServices.map((srv) => (
                          <div
                            key={srv.name}
                            className="flex items-center justify-between text-xs border-b border-[#1E293B] pb-2"
                          >
                            <span className="font-medium text-white">{srv.name}</span>
                            <span className="text-[#94A3B8]">
                              {srv.count} bookings · {sym}
                              {srv.revenue.toLocaleString("en-IN")}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeTab === "appointments" && (
              <AdminAppointmentsPanel
                appointments={data.appointments}
                services={data.services}
                staff={data.staff}
                currencySymbol={sym}
                onRefresh={refreshAll}
              />
            )}

            {activeTab === "services" && (
              <AdminServicesPanel
                services={data.services}
                categories={data.categories}
                currencySymbol={sym}
                onRefresh={refreshAll}
              />
            )}

            {activeTab === "staff" && (
              <AdminStaffPanel
                staff={data.staff}
                services={data.services}
                onRefresh={refreshAll}
              />
            )}

            {activeTab === "customers" && (
              <AdminCustomersPanel customers={data.customers} currencySymbol={sym} />
            )}

            {activeTab === "offers" && (
              <AdminOffersPanel offers={data.offers} onRefresh={refreshAll} />
            )}

            {activeTab === "gallery" && (
              <AdminGalleryPanel gallery={data.gallery} onRefresh={refreshAll} />
            )}

            {activeTab === "settings" && (
              <AdminSettingsPanel settings={data.settings} onRefresh={refreshAll} />
            )}

            {activeTab === "reports" && (
              <div className="bg-[#0F172A] border border-[#1E293B] rounded-md p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-sm font-semibold text-white">
                      Business Reports &amp; CSV Export
                    </h2>
                    <p className="text-xs text-[#94A3B8]">
                      Export complete appointment, customer, and revenue records for
                      accounting.
                    </p>
                  </div>
                  <a
                    href="/api/admin/reports/export"
                    className="inline-flex items-center gap-2 bg-gradient-to-r from-[#2563EB] to-[#3B82F6] text-white px-4 py-2.5 rounded-md text-xs font-semibold hover:brightness-110 transition"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Export Appointments CSV</span>
                  </a>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2">
                  {analytics.statusBreakdown.map((item) => (
                    <div
                      key={item.status}
                      className="border border-[#1E293B] bg-[#05070B] rounded-md p-3 text-xs"
                    >
                      <p className="uppercase text-[10px] text-[#94A3B8]">
                        {item.status.replace("_", " ")}
                      </p>
                      <p className="mt-1 text-xl font-bold text-white">
                        {item.count}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
