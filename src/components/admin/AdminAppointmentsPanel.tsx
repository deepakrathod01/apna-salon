"use client";

import React, { useMemo, useState } from "react";
import { Calendar, List, Search } from "lucide-react";
import { Appointment, AppointmentStatus, Service, StaffMember } from "@/types/salon";

interface AdminAppointmentsPanelProps {
  appointments: Appointment[];
  services: Service[];
  staff: StaffMember[];
  currencySymbol: string;
  onRefresh: () => Promise<void>;
}

const STATUS_BADGE: Record<AppointmentStatus, string> = {
  pending: "bg-amber-950/60 text-amber-300 border-amber-500/40",
  confirmed: "bg-blue-950/60 text-blue-300 border-blue-500/40",
  completed: "bg-emerald-950/60 text-emerald-300 border-emerald-500/40",
  cancelled: "bg-rose-950/60 text-rose-300 border-rose-500/40",
  no_show: "bg-slate-800 text-slate-300 border-slate-600",
};

export function AdminAppointmentsPanel({
  appointments,
  services,
  staff,
  currencySymbol,
  onRefresh,
}: AdminAppointmentsPanelProps) {
  const [viewMode, setViewMode] = useState<"list" | "calendar">("list");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [serviceFilter, setServiceFilter] = useState<string>("all");
  const [dateFilter, setDateFilter] = useState<string>("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [rescheduleTarget, setRescheduleTarget] = useState<Appointment | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState("");
  const [rescheduleTime, setRescheduleTime] = useState("");
  const [rescheduleStaff, setRescheduleStaff] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return appointments.filter((a) => {
      if (statusFilter !== "all" && a.status !== statusFilter) return false;
      if (serviceFilter !== "all" && a.service_id !== serviceFilter) return false;
      if (dateFilter && a.appointment_date !== dateFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          a.customer_name.toLowerCase().includes(q) ||
          a.customer_phone.toLowerCase().includes(q) ||
          a.booking_reference.toLowerCase().includes(q) ||
          a.service_name.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [appointments, statusFilter, serviceFilter, dateFilter, search]);

  const groupedByDate = useMemo(() => {
    const map = new Map<string, Appointment[]>();
    for (const apt of filtered) {
      const list = map.get(apt.appointment_date) || [];
      list.push(apt);
      map.set(apt.appointment_date, list);
    }
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [filtered]);

  const updateStatus = async (id: string, status: AppointmentStatus) => {
    setBusyId(id);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/appointments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (!res.ok) {
        const d = await res.json();
        setFeedback(d.error || "Failed to update status");
      } else {
        await onRefresh();
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleReschedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rescheduleTarget) return;
    setBusyId(rescheduleTarget.id);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/appointments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: rescheduleTarget.id,
          action: "reschedule",
          appointment_date: rescheduleDate,
          start_time: rescheduleTime,
          staff_id: rescheduleStaff || null,
        }),
      });
      const d = await res.json();
      if (!res.ok) {
        setFeedback(d.error || "Could not reschedule appointment");
      } else {
        setRescheduleTarget(null);
        await onRefresh();
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      {feedback && (
        <div className="rounded-md border border-rose-500/40 bg-rose-950/40 px-4 py-2.5 text-xs text-rose-300">
          {feedback}
        </div>
      )}

      {/* Filter Bar */}
      <div className="bg-[#0F172A] border border-[#1E293B] rounded-md p-3.5 flex flex-wrap items-center gap-3 justify-between">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative min-w-[210px] flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#64748B]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ref, guest, phone..."
              className="w-full rounded-md border border-[#1E293B] bg-[#05070B] text-white pl-8 pr-3 py-1.5 text-xs focus:border-[#3B82F6] focus:outline-none"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="rounded-md border border-[#1E293B] px-2.5 py-1.5 text-xs bg-[#05070B] text-white"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
            <option value="no_show">No-show</option>
          </select>

          <select
            value={serviceFilter}
            onChange={(e) => setServiceFilter(e.target.value)}
            aria-label="Filter by service"
            className="rounded-md border border-[#1E293B] px-2.5 py-1.5 text-xs bg-[#05070B] text-white max-w-[180px]"
          >
            <option value="all">All Services</option>
            {services.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            aria-label="Filter by date"
            className="rounded-md border border-[#1E293B] px-2.5 py-1.5 text-xs bg-[#05070B] text-white"
          />
          {dateFilter && (
            <button
              type="button"
              onClick={() => setDateFilter("")}
              className="text-xs text-[#60A5FA] hover:underline"
            >
              Clear date
            </button>
          )}
        </div>

        <div className="flex items-center border border-[#1E293B] rounded-md overflow-hidden">
          <button
            type="button"
            onClick={() => setViewMode("list")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium ${
              viewMode === "list"
                ? "bg-[#2563EB] text-white"
                : "bg-[#05070B] text-[#94A3B8]"
            }`}
          >
            <List className="h-3.5 w-3.5" /> List
          </button>
          <button
            type="button"
            onClick={() => setViewMode("calendar")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium ${
              viewMode === "calendar"
                ? "bg-[#2563EB] text-white"
                : "bg-[#05070B] text-[#94A3B8]"
            }`}
          >
            <Calendar className="h-3.5 w-3.5" /> Schedule
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-[#0F172A] border border-[#1E293B] rounded-md p-10 text-center space-y-1.5">
          <p className="text-sm font-semibold text-white">No appointments found</p>
          <p className="text-xs text-[#94A3B8]">
            Bookings made on the public website will appear here immediately.
          </p>
        </div>
      ) : viewMode === "list" ? (
        <div className="bg-[#0F172A] border border-[#1E293B] rounded-md overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#05070B] border-b border-[#1E293B] text-[#94A3B8] uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3">Ref</th>
                <th className="px-4 py-3">Guest</th>
                <th className="px-4 py-3">Service</th>
                <th className="px-4 py-3">Barber</th>
                <th className="px-4 py-3">Date &amp; Time</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E293B]">
              {filtered.map((apt) => (
                <tr key={apt.id} className="hover:bg-[#1E293B]/40">
                  <td className="px-4 py-3 font-mono font-medium text-[#60A5FA]">
                    {apt.booking_reference}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-white">{apt.customer_name}</p>
                    <p className="text-[#94A3B8]">{apt.customer_phone}</p>
                  </td>
                  <td className="px-4 py-3 text-white">{apt.service_name}</td>
                  <td className="px-4 py-3 text-[#CBD5E1]">{apt.staff_name}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="font-medium text-white">
                      {apt.appointment_date}
                    </span>
                    <span className="block text-[#94A3B8]">
                      {apt.start_time} – {apt.end_time}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-medium text-white">
                    {currencySymbol}
                    {apt.final_price.toLocaleString("en-IN")}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-medium capitalize ${
                        STATUS_BADGE[apt.status]
                      }`}
                    >
                      {apt.status.replace("_", " ")}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap space-x-1.5">
                    {apt.status === "pending" && (
                      <button
                        type="button"
                        disabled={busyId === apt.id}
                        onClick={() => updateStatus(apt.id, "confirmed")}
                        className="rounded border border-blue-500/40 bg-blue-950/60 px-2 py-1 text-[11px] font-medium text-blue-300 hover:bg-blue-900/60"
                      >
                        Confirm
                      </button>
                    )}
                    {(apt.status === "pending" || apt.status === "confirmed") && (
                      <>
                        <button
                          type="button"
                          disabled={busyId === apt.id}
                          onClick={() => updateStatus(apt.id, "completed")}
                          className="rounded border border-emerald-500/40 bg-emerald-950/60 px-2 py-1 text-[11px] font-medium text-emerald-300 hover:bg-emerald-900/60"
                        >
                          Complete
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setRescheduleTarget(apt);
                            setRescheduleDate(apt.appointment_date);
                            setRescheduleTime(apt.start_time);
                            setRescheduleStaff(apt.staff_id || "");
                          }}
                          className="rounded border border-[#1E293B] bg-[#05070B] px-2 py-1 text-[11px] font-medium text-[#CBD5E1] hover:border-[#3B82F6]"
                        >
                          Reschedule
                        </button>
                        <button
                          type="button"
                          disabled={busyId === apt.id}
                          onClick={() => updateStatus(apt.id, "cancelled")}
                          className="rounded border border-rose-500/40 px-2 py-1 text-[11px] font-medium text-rose-300 hover:bg-rose-950/60"
                        >
                          Cancel
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="space-y-4">
          {groupedByDate.map(([date, dayApts]) => (
            <div key={date} className="bg-[#0F172A] border border-[#1E293B] rounded-md p-4">
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#60A5FA] mb-3">
                {date} ({dayApts.length} bookings)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {dayApts.map((apt) => (
                  <div
                    key={apt.id}
                    className="border border-[#1E293B] bg-[#05070B] rounded-md p-3 text-xs space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-white">
                        {apt.start_time} – {apt.end_time}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] capitalize ${
                          STATUS_BADGE[apt.status]
                        }`}
                      >
                        {apt.status.replace("_", " ")}
                      </span>
                    </div>
                    <p className="font-medium text-white">{apt.service_name}</p>
                    <p className="text-[#94A3B8]">
                      {apt.customer_name} · {apt.customer_phone}
                    </p>
                    <p className="text-[#64748B]">Barber: {apt.staff_name}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Reschedule Modal */}
      {rescheduleTarget && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleReschedule}
            className="bg-[#0F172A] border border-[#1E293B] rounded-md max-w-md w-full p-6 space-y-4"
          >
            <h3 className="font-editorial text-2xl text-white">
              Reschedule {rescheduleTarget.booking_reference}
            </h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-[#94A3B8] mb-1">Date</label>
                <input
                  type="date"
                  required
                  value={rescheduleDate}
                  onChange={(e) => setRescheduleDate(e.target.value)}
                  className="w-full border border-[#1E293B] bg-[#05070B] text-white rounded-md px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#94A3B8] mb-1">
                  Start Time (HH:mm)
                </label>
                <input
                  type="time"
                  required
                  value={rescheduleTime}
                  onChange={(e) => setRescheduleTime(e.target.value)}
                  className="w-full border border-[#1E293B] bg-[#05070B] text-white rounded-md px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#94A3B8] mb-1">
                  Barber
                </label>
                <select
                  value={rescheduleStaff}
                  onChange={(e) => setRescheduleStaff(e.target.value)}
                  className="w-full border border-[#1E293B] bg-[#05070B] text-white rounded-md px-3 py-2"
                >
                  <option value="">Any Available</option>
                  {staff.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRescheduleTarget(null)}
                className="border border-[#1E293B] text-[#94A3B8] px-4 py-2 rounded-md text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busyId === rescheduleTarget.id}
                className="bg-[#2563EB] text-white px-4 py-2 rounded-md text-xs font-semibold"
              >
                Save New Time
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
