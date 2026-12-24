import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth/admin-auth";
import {
  addMinutesToTime,
  getAppointments,
  getBusinessSettings,
  getServices,
  getStaff,
  rescheduleAppointmentRecord,
  updateAppointmentStatus,
} from "@/lib/db/repository";
import {
  appointmentRescheduleSchema,
  appointmentStatusUpdateSchema,
} from "@/lib/validations/schemas";
import { generateAvailableSlots } from "@/lib/booking/slots";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const appointments = await getAppointments();
  return NextResponse.json({ appointments });
}

export async function PATCH(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const { id, action } = body as { id?: string; action?: string };
    if (!id) return NextResponse.json({ error: "Appointment id required" }, { status: 400 });

    if (action === "reschedule") {
      const parsed = appointmentRescheduleSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
      }

      const [appointments, services, staffList, settings] = await Promise.all([
        getAppointments(),
        getServices(true),
        getStaff(true),
        getBusinessSettings(),
      ]);

      const existing = appointments.find((a) => a.id === id);
      if (!existing) return NextResponse.json({ error: "Appointment not found" }, { status: 404 });

      const service = services.find((s) => s.id === existing.service_id);
      if (!service) return NextResponse.json({ error: "Service not found" }, { status: 404 });

      const preferredStaff = parsed.data.staff_id ?? existing.staff_id;
      const availability = generateAvailableSlots({
        dateStr: parsed.data.appointment_date,
        service,
        preferredStaffId: preferredStaff,
        staffList,
        appointments,
        settings,
        excludeAppointmentId: id,
      });

      const slot = availability.slots.find(
        (s) => s.time === parsed.data.start_time && s.available
      );
      if (!slot) {
        return NextResponse.json(
          { error: "Selected reschedule slot is unavailable or conflicts with another booking." },
          { status: 409 }
        );
      }

      const assignedStaff = staffList.find((s) => s.id === slot.assignedStaffId);
      const updated = await rescheduleAppointmentRecord(id, {
        appointment_date: parsed.data.appointment_date,
        start_time: parsed.data.start_time,
        end_time: addMinutesToTime(parsed.data.start_time, service.duration_minutes),
        staff_id: assignedStaff?.id || null,
        staff_name: assignedStaff?.name || existing.staff_name,
      });
      return NextResponse.json({ appointment: updated });
    }

    const parsed = appointmentStatusUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }
    const updated = await updateAppointmentStatus(id, parsed.data.status);
    return NextResponse.json({ appointment: updated });
  } catch (error) {
    console.error("Appointment PATCH error:", error);
    return NextResponse.json({ error: "Failed to update appointment" }, { status: 500 });
  }
}
