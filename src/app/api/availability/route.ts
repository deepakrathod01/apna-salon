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
    const date = searchParams.get("date");
    const serviceId = searchParams.get("serviceId");
    const staffId = searchParams.get("staffId") || null;

    if (!date || !serviceId) {
      return NextResponse.json(
        { error: "Missing required query parameters: date and serviceId" },
        { status: 400 }
      );
    }

    const [services, staffList, appointments, settings] = await Promise.all([
      getServices(false),
      getStaff(false),
      getAppointments(),
      getBusinessSettings(),
    ]);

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
