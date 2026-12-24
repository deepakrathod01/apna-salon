import { NextRequest, NextResponse } from "next/server";
import { bookingCreateSchema } from "@/lib/validations/schemas";
import {
  addMinutesToTime,
  createAppointmentRecord,
  findOrCreateCustomer,
  getAppointments,
  getBusinessSettings,
  getOffers,
  getServices,
  getStaff,
} from "@/lib/db/repository";
import { generateAvailableSlots } from "@/lib/booking/slots";

// Simple in-memory rate limit per IP for public booking endpoint
const bookingRateMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = bookingRateMap.get(ip);
  if (!entry || now > entry.resetAt) {
    bookingRateMap.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= 12) return false;
  entry.count += 1;
  return true;
}

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "local";
    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        { error: "Too many booking requests. Please wait a minute and try again." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = bookingCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Invalid booking details",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const [services, staffList, appointments, settings, offers] = await Promise.all([
      getServices(false),
      getStaff(false),
      getAppointments(),
      getBusinessSettings(),
      getOffers(false),
    ]);

    const service = services.find((s) => s.id === data.service_id);
    if (!service) {
      return NextResponse.json({ error: "Selected service is unavailable" }, { status: 404 });
    }

    const preferredStaffId =
      !data.staff_id || data.staff_id === "any" ? null : data.staff_id;

    const availability = generateAvailableSlots({
      dateStr: data.appointment_date,
      service,
      preferredStaffId,
      staffList,
      appointments,
      settings,
    });

    if (!availability.bookable) {
      return NextResponse.json(
        { error: availability.reason || "Date is not available for booking" },
        { status: 409 }
      );
    }

    const matchingSlot = availability.slots.find(
      (s) => s.time === data.start_time && s.available
    );
    if (!matchingSlot || !matchingSlot.assignedStaffId) {
      return NextResponse.json(
        {
          error:
            "This time slot was just reserved or is unavailable. Please choose another time.",
        },
        { status: 409 }
      );
    }

    const assignedStaff = staffList.find((s) => s.id === matchingSlot.assignedStaffId);
    const endTime = addMinutesToTime(data.start_time, service.duration_minutes);

    // Calculate optional offer discount
    let offerId: string | null = null;
    let discountAmount = 0;
    if (data.offer_code) {
      const code = data.offer_code.trim().toUpperCase();
      const offer = offers.find(
        (o) =>
          o.code.toUpperCase() === code &&
          (o.service_ids.length === 0 || o.service_ids.includes(service.id))
      );
      if (offer) {
        offerId = offer.id;
        if (offer.discount_type === "percentage") {
          discountAmount = Math.round((service.price * offer.discount_value) / 100);
        } else {
          discountAmount = Math.min(service.price, offer.discount_value);
        }
      }
    }

    const finalPrice = Math.max(0, service.price - discountAmount);
    const customer = await findOrCreateCustomer({
      full_name: data.customer_name,
      phone: data.customer_phone,
      email: data.customer_email || null,
    });

    const created = await createAppointmentRecord({
      customer_id: customer.id,
      customer_name: customer.full_name,
      customer_phone: customer.phone,
      customer_email: customer.email,
      service_id: service.id,
      service_name: service.name,
      service_price: service.price,
      duration_minutes: service.duration_minutes,
      staff_id: assignedStaff?.id || null,
      staff_name: assignedStaff?.name || "Any Available Specialist",
      appointment_date: data.appointment_date,
      start_time: data.start_time,
      end_time: endTime,
      status: settings.auto_confirm_appointments ? "confirmed" : "pending",
      notes: data.notes || null,
      offer_id: offerId,
      discount_amount: discountAmount,
      final_price: finalPrice,
    });

    return NextResponse.json({ appointment: created }, { status: 201 });
  } catch (error) {
    console.error("Booking creation failed:", error);
    return NextResponse.json(
      { error: "Failed to complete booking. Please try again." },
      { status: 500 }
    );
  }
}
