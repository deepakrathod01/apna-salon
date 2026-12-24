import { DAY_INDEX_TO_KEY } from "@/config/salon.config";
import { Appointment, BusinessSettings, Service, StaffMember } from "@/types/salon";

export interface TimeSlotOption {
  time: string; // "10:00"
  label: string; // "10:00 AM"
  available: boolean;
  assignedStaffId?: string;
}

export function timeToMinutes(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

export function minutesToTime(total: number): string {
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function formatTime12h(t: string): string {
  const [h, m] = t.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${suffix}`;
}

export function getDayKeyFromDate(dateStr: string) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return DAY_INDEX_TO_KEY[dt.getDay()];
}

export function isDateBookable(
  dateStr: string,
  settings: BusinessSettings
): { valid: boolean; reason?: string } {
  const todayStr = new Date().toISOString().slice(0, 10);
  if (dateStr < todayStr) {
    return { valid: false, reason: "Past dates cannot be booked." };
  }

  const maxDate = new Date();
  maxDate.setDate(maxDate.getDate() + settings.advance_booking_days);
  const maxDateStr = maxDate.toISOString().slice(0, 10);
  if (dateStr > maxDateStr) {
    return {
      valid: false,
      reason: `Bookings are open up to ${settings.advance_booking_days} days in advance.`,
    };
  }

  if (settings.closed_dates.includes(dateStr)) {
    return { valid: false, reason: "The salon is closed on this holiday/date." };
  }

  const dayKey = getDayKeyFromDate(dateStr);
  const hours = settings.weekly_hours[dayKey];
  if (!hours || hours.is_closed) {
    return { valid: false, reason: "The salon is closed on this day of the week." };
  }

  return { valid: true };
}

function hasStaffConflict(
  staffId: string,
  dateStr: string,
  slotStartMin: number,
  slotEndWithBufferMin: number,
  appointments: Appointment[],
  bufferMinutes: number,
  excludeAppointmentId?: string
): boolean {
  return appointments.some((apt) => {
    if (apt.id === excludeAppointmentId) return false;
    if (apt.appointment_date !== dateStr) return false;
    if (apt.status === "cancelled" || apt.status === "no_show") return false;
    if (apt.staff_id !== staffId) return false;

    const aptStart = timeToMinutes(apt.start_time);
    const aptEnd = timeToMinutes(apt.end_time) + bufferMinutes;
    return slotStartMin < aptEnd && slotEndWithBufferMin > aptStart;
  });
}

function isWithinStaffHours(
  staff: StaffMember,
  dateStr: string,
  slotStartMin: number,
  slotEndMin: number
): boolean {
  const dayKey = getDayKeyFromDate(dateStr);
  const schedule = staff.weekly_schedule?.[dayKey];
  if (!schedule || schedule.is_closed) return false;
  const openMin = timeToMinutes(schedule.open);
  const closeMin = timeToMinutes(schedule.close);
  return slotStartMin >= openMin && slotEndMin <= closeMin;
}

export function generateAvailableSlots(params: {
  dateStr: string;
  service: Service;
  preferredStaffId: string | null;
  staffList: StaffMember[];
  appointments: Appointment[];
  settings: BusinessSettings;
  excludeAppointmentId?: string;
}): { bookable: boolean; reason?: string; slots: TimeSlotOption[] } {
  const {
    dateStr,
    service,
    preferredStaffId,
    staffList,
    appointments,
    settings,
    excludeAppointmentId,
  } = params;

  const dateCheck = isDateBookable(dateStr, settings);
  if (!dateCheck.valid) {
    return { bookable: false, reason: dateCheck.reason, slots: [] };
  }

  const dayKey = getDayKeyFromDate(dateStr);
  const bizHours = settings.weekly_hours[dayKey];
  const openMin = timeToMinutes(bizHours.open);
  const closeMin = timeToMinutes(bizHours.close);
  const buffer = settings.booking_buffer_minutes;

  const qualifiedStaff = staffList.filter(
    (s) =>
      s.is_active &&
      (s.service_ids.length === 0 || s.service_ids.includes(service.id)) &&
      (!preferredStaffId || s.id === preferredStaffId)
  );

  if (qualifiedStaff.length === 0) {
    return {
      bookable: false,
      reason: "No active specialist is available for this selection.",
      slots: [],
    };
  }

  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);
  const currentMinutesToday = now.getHours() * 60 + now.getMinutes() + 30;

  const slots: TimeSlotOption[] = [];
  const step = 30;

  for (let start = openMin; start + service.duration_minutes <= closeMin; start += step) {
    const time = minutesToTime(start);
    const endMin = start + service.duration_minutes;
    const endWithBuffer = endMin + buffer;

    if (dateStr === todayStr && start < currentMinutesToday) {
      slots.push({ time, label: formatTime12h(time), available: false });
      continue;
    }

    let availableStaff: StaffMember | undefined;
    for (const member of qualifiedStaff) {
      if (!isWithinStaffHours(member, dateStr, start, endMin)) continue;
      const conflict = hasStaffConflict(
        member.id,
        dateStr,
        start,
        endWithBuffer,
        appointments,
        buffer,
        excludeAppointmentId
      );
      if (!conflict) {
        availableStaff = member;
        break;
      }
    }

    slots.push({
      time,
      label: formatTime12h(time),
      available: Boolean(availableStaff),
      assignedStaffId: availableStaff?.id,
    });
  }

  return { bookable: true, slots };
}
