import { NextRequest, NextResponse } from "next/server";
import {
  getAppointments,
  getBusinessSettings,
  getServices,
  getStaff,
} from "@/lib/db/repository";
import { generateAvailableSlots } from "@/lib/booking/slots";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const mode = searchParams.get("mode");
    const date = searchParams.get("date");
    const serviceId = searchParams.get("serviceId");
    const staffId = searchParams.get("staffId") || null;

    const [services, staffList, appointments, settings] = await Promise.all([
      getServices(false),
      getStaff(false),
      getAppointments(),
      getBusinessSettings(),
    ]);

    if (mode === "calendar") {
      const daysCount = Math.min(Number(searchParams.get("days") || 14), 30);
      const service =
        (serviceId ? services.find((s) => s.id === serviceId) : undefined) || services[0];

      if (!service) {
        return NextResponse.json({ days: [] });
      }

      const days = [];
      const base = new Date();
      for (let i = 0; i < daysCount; i++) {
        const d = new Date(base);
        d.setDate(base.getDate() + i);
        const dateStr = d.toISOString().slice(0, 10);
        const res = generateAvailableSlots({
          dateStr,
          service,
          preferredStaffId: staffId === "any" ? null : staffId,
          staffList,
          appointments,
          settings,
        });
        const availableCount = res.slots.filter((s) => s.available).length;
        const status = !res.bookable
          ? "closed"
          : availableCount === 0
          ? "full"
          : availableCount <= 3
          ? "limited"
          : "available";

        days.push({
          date: dateStr,
          dayShort: d.toLocaleDateString("en-IN", { weekday: "short" }),
          dayNum: d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" }),
          bookable: res.bookable,
          availableCount,
          status,
          reason: res.reason,
        });
      }

      return NextResponse.json({ days });
    }

    if (!date || !serviceId) {
      return NextResponse.json(
        { error: "Missing required query parameters: date and serviceId" },
        { status: 400 }
      );
    }

    const service = services.find((s) => s.id === serviceId);
    if (!service) {
      return NextResponse.json({ error: "Service not found" }, { status: 404 });
    }

    const result = generateAvailableSlots({
      dateStr: date,
      service,
      preferredStaffId: staffId === "any" ? null : staffId,
      staffList,
      appointments,
      settings,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("Availability check failed:", error);
    return NextResponse.json(
      { error: "Unable to calculate available slots" },
      { status: 500 }
    );
  }
}
