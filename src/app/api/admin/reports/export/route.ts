import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth/admin-auth";
import { getAppointments } from "@/lib/db/repository";

function escapeCsv(val: unknown): string {
  const str = String(val ?? "");
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const appointments = await getAppointments();
  const headers = [
    "Booking Reference",
    "Date",
    "Start Time",
    "End Time",
    "Customer Name",
    "Phone",
    "Email",
    "Service",
    "Specialist",
    "Status",
    "Base Price (INR)",
    "Discount (INR)",
    "Final Price (INR)",
    "Notes",
  ];

  const rows = appointments.map((a) =>
    [
      a.booking_reference,
      a.appointment_date,
      a.start_time,
      a.end_time,
      a.customer_name,
      a.customer_phone,
      a.customer_email || "",
      a.service_name,
      a.staff_name,
      a.status,
      a.service_price,
      a.discount_amount,
      a.final_price,
      a.notes || "",
    ]
      .map(escapeCsv)
      .join(",")
  );

  const csv = [headers.join(","), ...rows].join("\n");
  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="apna-salon-appointments-${new Date()
        .toISOString()
        .slice(0, 10)}.csv"`,
    },
  });
}
