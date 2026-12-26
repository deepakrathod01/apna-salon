"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  Clock,
  MessageCircle,
  User,
} from "lucide-react";
import {
  Appointment,
  BusinessSettings,
  Service,
  ServiceCategory,
  StaffMember,
} from "@/types/salon";
import { TimeSlotOption } from "@/lib/booking/slots";

const QUICK_STYLE_LOOKS = [
  { id: "mid-skin-fade", name: "Mid Skin Fade", image: "/images/10-fade-mid-skin.jpg", serviceId: "srv-haircut", price: 120 },
  { id: "low-taper-fade", name: "Low Taper Fade", image: "/images/11-fade-low-taper.jpg", serviceId: "srv-haircut", price: 120 },
  { id: "french-crop", name: "French Crop", image: "/images/12-cut-french-crop.jpg", serviceId: "srv-haircut", price: 120 },
  { id: "executive-sidepart", name: "Side Part", image: "/images/13-cut-executive-sidepart.jpg", serviceId: "srv-hair-wash-cut", price: 150 },
  { id: "curly-drop-fade", name: "Curly Drop Fade", image: "/images/14-cut-curly-drop-fade.jpg", serviceId: "srv-haircut", price: 120 },
  { id: "modern-pompadour", name: "Pompadour", image: "/images/15-cut-modern-pompadour.jpg", serviceId: "srv-hair-wash-cut", price: 150 },
  { id: "boxed-beard", name: "Fade + Beard", image: "/images/26-beard-boxed-portrait.jpg", serviceId: "srv-haircut-beard", price: 170 },
  { id: "stubble-fade", name: "Stubble Fade", image: "/images/27-beard-stubble-fade.jpg", serviceId: "srv-beard", price: 70 },
];

interface BookingWizardProps {
  categories: ServiceCategory[];
  services: Service[];
  staff: StaffMember[];
  settings: BusinessSettings;
  initialServiceId?: string;
}

const STEP_LABELS = [
  "Category",
  "Service",
  "Barber",
  "Date",
  "Time Slot",
  "Your Details",
  "Review",
  "Confirmed",
];

export function BookingWizard({
  categories,
  services,
  staff,
  settings,
  initialServiceId,
}: BookingWizardProps) {
  const preselectedService = services.find((s) => s.id === initialServiceId);

  const [step, setStep] = useState<number>(preselectedService ? 3 : 1);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(
    preselectedService?.category_id || categories[0]?.id || ""
  );
  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    preselectedService?.id || ""
  );
  const [selectedStaffId, setSelectedStaffId] = useState<string>("any");
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().slice(0, 10);
  });
  const [slots, setSlots] = useState<TimeSlotOption[]>([]);
  const [slotNotice, setSlotNotice] = useState<string | null>(null);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [calendarDays, setCalendarDays] = useState<
    Array<{
      date: string;
      dayShort: string;
      dayNum: string;
      bookable: boolean;
      availableCount: number;
      status: "available" | "limited" | "closed" | "full";
      reason?: string;
    }>
  >([]);

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedAppointment, setConfirmedAppointment] =
    useState<Appointment | null>(null);

  const selectedService = useMemo(
    () => services.find((s) => s.id === selectedServiceId),
    [services, selectedServiceId]
  );

  const qualifiedStaff = useMemo(() => {
    if (!selectedService) return staff;
    return staff.filter(
      (m) => m.service_ids.length === 0 || m.service_ids.includes(selectedService.id)
    );
  }, [staff, selectedService]);

  const categoryServices = useMemo(
    () => services.filter((s) => s.category_id === selectedCategoryId),
    [services, selectedCategoryId]
  );

  const todayStr = new Date().toISOString().slice(0, 10);

  // Listen for 1-click "Book Now" service selection from ServicesDirectory
  useEffect(() => {
    const onSelectService = (e: Event) => {
      const detail = (e as CustomEvent<{ serviceId: string; categoryId: string }>)
        .detail;
      if (!detail?.serviceId) return;
      setSelectedCategoryId(detail.categoryId);
      setSelectedServiceId(detail.serviceId);
      setSelectedTime("");
      setConfirmedAppointment(null);
      setError(null);
      setStep(3);
    };
    window.addEventListener("apna:select-service", onSelectService);
    return () => window.removeEventListener("apna:select-service", onSelectService);
  }, []);
  const maxDateStr = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + settings.advance_booking_days);
    return d.toISOString().slice(0, 10);
  }, [settings.advance_booking_days]);

  useEffect(() => {
    if (!selectedServiceId || !selectedDate) return;
    let cancelled = false;
    setLoadingSlots(true);
    setSlotNotice(null);

    fetch(
      `/api/availability?date=${encodeURIComponent(
        selectedDate
      )}&serviceId=${encodeURIComponent(selectedServiceId)}&staffId=${encodeURIComponent(
        selectedStaffId
      )}`
    )
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        if (!data.bookable) {
          setSlots([]);
          setSlotNotice(data.reason || "No slots available for this date.");
        } else {
          setSlots(data.slots || []);
          if ((data.slots || []).every((s: TimeSlotOption) => !s.available)) {
            setSlotNotice("All slots on this date are booked. Please pick another date.");
          }
        }
      })
      .catch(() => {
        if (!cancelled) setSlotNotice("Could not load availability. Please try again.");
      })
      .finally(() => {
        if (!cancelled) setLoadingSlots(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedDate, selectedServiceId, selectedStaffId]);

  useEffect(() => {
    let cancelled = false;
    const svcId = selectedServiceId || services[0]?.id || "";
    if (!svcId) return;
    fetch(
      `/api/availability?mode=calendar&days=14&serviceId=${encodeURIComponent(
        svcId
      )}&staffId=${encodeURIComponent(selectedStaffId)}`
    )
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled && Array.isArray(data.days)) {
          setCalendarDays(data.days);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [selectedServiceId, selectedStaffId, services]);

  const handleConfirmBooking = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service_id: selectedServiceId,
          staff_id: selectedStaffId === "any" ? null : selectedStaffId,
          appointment_date: selectedDate,
          start_time: selectedTime,
          customer_name: customerName,
          customer_phone: customerPhone,
          customer_email: customerEmail,
          notes,
          website_url: websiteUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to complete your booking.");
        return;
      }
      setConfirmedAppointment(data.appointment);
      setStep(8);
    } catch {
      setError("Network error while confirming booking. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <nav aria-label="Booking progress" className="border-b border-[#1E293B] pb-3">
        <ol className="grid grid-cols-4 sm:grid-cols-8 gap-2">
          {STEP_LABELS.map((label, index) => {
            const stepNum = index + 1;
            const isCurrent = step === stepNum;
            const isCompleted = step > stepNum;
            return (
              <li
                key={label}
                className={`flex flex-col items-start gap-1 text-[11px] ${
                  isCurrent
                    ? "text-white font-semibold"
                    : isCompleted
                    ? "text-[#60A5FA]"
                    : "text-[#64748B]"
                }`}
              >
                <span
                  className={`h-1 w-full transition-colors ${
                    isCurrent
                      ? "bg-[#3B82F6]"
                      : isCompleted
                      ? "bg-[#2563EB]"
                      : "bg-[#1E293B]"
                  }`}
                />
                <span className="truncate">
                  {stepNum}. {label}
                </span>
              </li>
            );
          })}
        </ol>
      </nav>

      {error && (
        <div className="border border-rose-500/50 bg-rose-950/40 px-4 py-3 text-sm text-rose-300">
          {error}
        </div>
      )}

      <motion.div
        key={step}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        {step === 1 && (
          <div className="space-y-6">
            <div className="space-y-2">
              <h2 className="font-editorial text-3xl text-white">
                1. What Would You Like Today?
              </h2>
              <p className="text-xs text-[#94A3B8]">
                Quick-pick a service below or browse by category.
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#60A5FA]">
                Pick a Style Look
              </p>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {QUICK_STYLE_LOOKS.map((look) => {
                  const matched =
                    services.find((s) => s.id === look.serviceId) || services[0];
                  return (
                    <button
                      key={look.id}
                      type="button"
                      onClick={() => {
                        if (matched) {
                          setSelectedCategoryId(matched.category_id);
                          setSelectedServiceId(matched.id);
                          setSelectedTime("");
                          setStep(3);
                        }
                      }}
                      className="shrink-0 w-24 text-left border border-[#1E293B] bg-[#0F172A] hover:border-[#3B82F6] transition overflow-hidden"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={look.image}
                        alt={look.name}
                        className="h-24 w-full object-cover object-top"
                      />
                      <div className="p-1.5">
                        <p className="text-[10px] font-semibold text-white truncate">
                          {look.name}
                        </p>
                        <p className="text-[10px] text-[#60A5FA]">
                          {settings.currency_symbol}
                          {matched?.price ?? look.price}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#60A5FA]">
                Quick Pick Services
              </p>
              <div className="flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
                {services.map((srv) => (
                  <button
                    key={srv.id}
                    type="button"
                    onClick={() => {
                      setSelectedCategoryId(srv.category_id);
                      setSelectedServiceId(srv.id);
                      setSelectedTime("");
                      setStep(3);
                    }}
                    className={`shrink-0 sm:shrink px-3.5 py-2 text-xs font-medium border transition ${
                      selectedServiceId === srv.id
                        ? "border-[#3B82F6] bg-[#2563EB] text-white"
                        : "border-[#1E293B] bg-[#0F172A] text-[#CBD5E1] hover:border-[#3B82F6] hover:text-white"
                    }`}
                  >
                    {srv.name}{" "}
                    <span className="text-[#60A5FA] font-semibold ml-1">
                      {settings.currency_symbol}
                      {srv.price}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-[#1E293B]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#94A3B8]">
                Or Choose Category
              </p>
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setSelectedCategoryId(cat.id);
                    setSelectedServiceId("");
                    setStep(2);
                  }}
                  className={`text-left p-3.5 sm:p-5 border transition ${
                    selectedCategoryId === cat.id
                      ? "border-[#3B82F6] bg-[#1E293B]/60"
                      : "border-[#1E293B] bg-[#0F172A] hover:border-[#3B82F6]"
                  }`}
                >
                  <p className="font-editorial text-lg sm:text-2xl leading-tight text-white">{cat.name}</p>
                  <p className="mt-1 text-[11px] sm:text-xs text-[#94A3B8] line-clamp-2">{cat.description}</p>
                </button>
              ))}
            </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-3xl text-white">
                2. Choose Your Service
              </h2>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#94A3B8] hover:text-white"
              >
                <ChevronLeft className="h-4 w-4" /> Categories
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {categoryServices.map((srv) => (
                <button
                  key={srv.id}
                  type="button"
                  onClick={() => {
                    setSelectedServiceId(srv.id);
                    setSelectedTime("");
                    setStep(3);
                  }}
                  className={`text-left p-5 border flex flex-col justify-between gap-4 transition ${
                    selectedServiceId === srv.id
                      ? "border-[#3B82F6] bg-[#1E293B]/60"
                      : "border-[#1E293B] bg-[#0F172A] hover:border-[#3B82F6]"
                  }`}
                >
                  <div>
                    <h3 className="font-editorial text-2xl text-white">{srv.name}</h3>
                    <p className="mt-1 text-xs text-[#94A3B8]">{srv.description}</p>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-[#1E293B] text-xs font-semibold">
                    <span className="text-[#60A5FA]">
                      {srv.price_type === "starting_from" ? "From " : ""}
                      {settings.currency_symbol}
                      {srv.price.toLocaleString("en-IN")}
                    </span>
                    <span className="text-[#64748B] inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" /> {srv.duration_minutes} mins
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-3xl text-white">
                3. Preferred Master Barber
              </h2>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#94A3B8]"
              >
                <ChevronLeft className="h-4 w-4" /> Services
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <button
                type="button"
                onClick={() => {
                  setSelectedStaffId("any");
                  setSelectedTime("");
                  setStep(4);
                }}
                className={`text-left p-5 border transition ${
                  selectedStaffId === "any"
                    ? "border-[#3B82F6] bg-[#1E293B]/60"
                    : "border-[#1E293B] bg-[#0F172A] hover:border-[#3B82F6]"
                }`}
              >
                <User className="h-5 w-5 text-[#3B82F6] mb-2" />
                <p className="font-editorial text-2xl text-white">Any Available</p>
                <p className="mt-1 text-xs text-[#94A3B8]">
                  Fastest chair availability with our next open specialist.
                </p>
              </button>

              {qualifiedStaff.map((member) => (
                <button
                  key={member.id}
                  type="button"
                  onClick={() => {
                    setSelectedStaffId(member.id);
                    setSelectedTime("");
                    setStep(4);
                  }}
                  className={`text-left p-5 border transition flex items-start gap-4 ${
                    selectedStaffId === member.id
                      ? "border-[#3B82F6] bg-[#1E293B]/60"
                      : "border-[#1E293B] bg-[#0F172A] hover:border-[#3B82F6]"
                  }`}
                >
                  {member.image_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={member.image_url}
                      alt={member.name}
                      className="h-16 w-14 shrink-0 object-cover object-top border border-[#1E293B]"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#60A5FA]">
                      {member.role}
                    </p>
                    <p className="mt-0.5 font-editorial text-2xl text-white">
                      {member.name}
                    </p>
                    <p className="mt-1 text-xs text-[#94A3B8] line-clamp-2">{member.bio}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {(step === 4 || step === 5) && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-3xl text-white">
                {step === 4 ? "4. Select Appointment Date" : "5. Select Available Time"}
              </h2>
              <button
                type="button"
                onClick={() => setStep(step === 5 ? 4 : 3)}
                className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#94A3B8]"
              >
                <ChevronLeft className="h-4 w-4" /> Back
              </button>
            </div>

            <div className="bg-[#0F172A] border border-[#1E293B] p-6 space-y-6">
              {calendarDays.length > 0 && (
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#94A3B8]">
                      Next 14 Days — Free vs Busy / Closed
                    </p>
                    <div className="flex items-center gap-3 text-[10px] text-[#94A3B8]">
                      <span className="inline-flex items-center gap-1">
                        <span className="h-2 w-2 rounded-full bg-emerald-400" /> Free
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <span className="h-2 w-2 rounded-full bg-amber-400" /> Limited
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <span className="h-2 w-2 rounded-full bg-rose-400" /> Closed / Full
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {calendarDays.map((day) => {
                      const isSelected = selectedDate === day.date;
                      const isUnavailable = day.status === "closed" || day.status === "full";
                      return (
                        <button
                          key={day.date}
                          type="button"
                          disabled={isUnavailable}
                          onClick={() => {
                            setSelectedDate(day.date);
                            setSelectedTime("");
                            setStep(5);
                          }}
                          className={`shrink-0 min-w-[76px] p-2.5 border text-left transition ${
                            isUnavailable
                              ? "border-[#1E293B]/60 bg-[#05070B]/40 opacity-60 cursor-not-allowed"
                              : isSelected
                              ? "border-[#3B82F6] bg-[#2563EB]/25"
                              : "border-[#1E293B] bg-[#05070B] hover:border-[#3B82F6]"
                          }`}
                        >
                          <p className="text-[10px] uppercase tracking-wider text-[#94A3B8]">
                            {day.dayShort}
                          </p>
                          <p className="text-xs font-semibold text-white">{day.dayNum}</p>
                          <p
                            className={`mt-1 text-[10px] font-semibold ${
                              day.status === "available"
                                ? "text-emerald-400"
                                : day.status === "limited"
                                ? "text-amber-400"
                                : "text-rose-400"
                            }`}
                          >
                            {day.status === "closed"
                              ? "Closed"
                              : day.status === "full"
                              ? "Full"
                              : `${day.availableCount} free`}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div>
                <label
                  htmlFor="booking-date"
                  className="block text-xs font-semibold uppercase tracking-[0.16em] text-[#94A3B8] mb-2"
                >
                  Or Pick Any Date
                </label>
                <div className="flex flex-wrap items-center gap-4">
                  <input
                    id="booking-date"
                    type="date"
                    min={todayStr}
                    max={maxDateStr}
                    value={selectedDate}
                    onChange={(e) => {
                      setSelectedDate(e.target.value);
                      setSelectedTime("");
                      setStep(5);
                    }}
                    className="border border-[#1E293B] bg-[#05070B] px-4 py-3 text-sm text-white focus:border-[#3B82F6] focus:outline-none"
                  />
                  {step === 4 && (
                    <button
                      type="button"
                      onClick={() => setStep(5)}
                      className="bg-gradient-to-r from-[#2563EB] to-[#3B82F6] text-white px-5 py-3 text-xs font-bold uppercase tracking-[0.16em]"
                    >
                      View Time Slots
                    </button>
                  )}
                </div>
              </div>

              {step === 5 && (
                <div className="space-y-3 pt-4 border-t border-[#1E293B]">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#94A3B8]">
                    Available Slots for {selectedDate}
                  </p>

                  {loadingSlots ? (
                    <p className="text-sm text-[#64748B] py-4">Checking live chair availability...</p>
                  ) : slotNotice && slots.filter((s) => s.available).length === 0 ? (
                    <p className="text-sm text-rose-400 py-3">{slotNotice}</p>
                  ) : (
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
                      {slots.map((slot) => (
                        <button
                          key={slot.time}
                          type="button"
                          disabled={!slot.available}
                          onClick={() => {
                            setSelectedTime(slot.time);
                            setStep(6);
                          }}
                          className={`py-2.5 px-2 text-xs font-semibold border transition ${
                            !slot.available
                              ? "bg-[#05070B]/50 text-[#475569] border-[#1E293B]/50 line-through cursor-not-allowed"
                              : selectedTime === slot.time
                              ? "bg-[#2563EB] text-white border-[#3B82F6]"
                              : "bg-[#05070B] text-white border-[#1E293B] hover:border-[#3B82F6]"
                          }`}
                        >
                          {slot.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {step === 6 && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-3xl text-white">
                6. Your Contact Details
              </h2>
              <button
                type="button"
                onClick={() => setStep(5)}
                className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#94A3B8]"
              >
                <ChevronLeft className="h-4 w-4" /> Time Slots
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                setStep(7);
              }}
              className="bg-[#0F172A] border border-[#1E293B] p-6 sm:p-8 space-y-5"
            >
              <input
                type="text"
                name="website_url"
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                className="hidden"
                aria-hidden="true"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#94A3B8] mb-1.5">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Arjun Malhotra"
                    className="w-full border border-[#1E293B] bg-[#05070B] text-white px-4 py-3 text-sm focus:border-[#3B82F6] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#94A3B8] mb-1.5">
                    WhatsApp / Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+91 98000 00000"
                    className="w-full border border-[#1E293B] bg-[#05070B] text-white px-4 py-3 text-sm focus:border-[#3B82F6] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#94A3B8] mb-1.5">
                  Email (Optional)
                </label>
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full border border-[#1E293B] bg-[#05070B] text-white px-4 py-3 text-sm focus:border-[#3B82F6] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#94A3B8] mb-1.5">
                  Styling Notes (Optional)
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Fade height, beard length, or razor preferences..."
                  className="w-full border border-[#1E293B] bg-[#05070B] text-white px-4 py-3 text-sm focus:border-[#3B82F6] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="bg-gradient-to-r from-[#2563EB] to-[#3B82F6] text-white px-7 py-3.5 text-xs font-bold uppercase tracking-[0.16em] hover:brightness-110"
              >
                Review Booking
              </button>
            </form>
          </div>
        )}

        {step === 7 && selectedService && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-3xl text-white">
                7. Review &amp; Confirm
              </h2>
              <button
                type="button"
                onClick={() => setStep(6)}
                className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#94A3B8]"
              >
                <ChevronLeft className="h-4 w-4" /> Edit Details
              </button>
            </div>

            <div className="bg-[#0F172A] border border-[#1E293B] p-6 sm:p-8 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 border-b border-[#1E293B] pb-5 text-sm">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#64748B]">
                    Service
                  </p>
                  <p className="mt-1 font-editorial text-2xl text-white">
                    {selectedService.name}
                  </p>
                  <p className="text-xs text-[#94A3B8]">
                    Duration: {selectedService.duration_minutes} mins
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#64748B]">
                    Date &amp; Time
                  </p>
                  <p className="mt-1 font-semibold text-white">
                    {selectedDate} at {selectedTime}
                  </p>
                  <p className="text-xs text-[#94A3B8]">
                    Barber:{" "}
                    {selectedStaffId === "any"
                      ? "Any Available Specialist"
                      : staff.find((s) => s.id === selectedStaffId)?.name}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 border-b border-[#1E293B] pb-5 text-sm">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#64748B]">
                    Guest
                  </p>
                  <p className="mt-1 font-semibold text-white">{customerName}</p>
                  <p className="text-xs text-[#94A3B8]">{customerPhone}</p>
                  {customerEmail && <p className="text-xs text-[#94A3B8]">{customerEmail}</p>}
                </div>
                <div className="sm:text-right">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#64748B]">
                    Estimated Total
                  </p>
                  <p className="mt-1 text-2xl font-bold text-[#60A5FA]">
                    {selectedService.price_type === "starting_from" ? "From " : ""}
                    {settings.currency_symbol}
                    {selectedService.price.toLocaleString("en-IN")}
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={submitting}
                onClick={handleConfirmBooking}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#2563EB] to-[#3B82F6] text-white px-8 py-4 text-xs font-bold uppercase tracking-[0.18em] hover:brightness-110 disabled:opacity-60"
              >
                <Check className="h-4 w-4" />
                <span>{submitting ? "Confirming..." : "Confirm Appointment"}</span>
              </button>
            </div>
          </div>
        )}

        {step === 8 && confirmedAppointment && (
          <div className="bg-[#0F172A] border border-[#3B82F6] p-8 sm:p-10 text-center space-y-6">
            <CheckCircle2 className="h-12 w-12 text-[#60A5FA] mx-auto" />
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#60A5FA]">
                {confirmedAppointment.status === "confirmed"
                  ? "Chair Confirmed"
                  : "Booking Request Received"}
              </p>
              <h2 className="font-editorial text-4xl text-white">
                Reference: {confirmedAppointment.booking_reference}
              </h2>
              <p className="text-sm text-[#94A3B8] max-w-lg mx-auto">
                Thank you, {confirmedAppointment.customer_name}. Your{" "}
                <strong className="text-white">
                  {confirmedAppointment.service_name}
                </strong>{" "}
                is scheduled for{" "}
                <strong className="text-white">
                  {confirmedAppointment.appointment_date} at{" "}
                  {confirmedAppointment.start_time}
                </strong>{" "}
                with {confirmedAppointment.staff_name}.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
              <a
                href={`https://wa.me/${settings.whatsapp_number.replace(
                  /\D/g,
                  ""
                )}?text=${encodeURIComponent(
                  `Hello ${settings.salon_name}, I just booked a chair (${confirmedAppointment.booking_reference}) for ${confirmedAppointment.service_name} on ${confirmedAppointment.appointment_date} at ${confirmedAppointment.start_time}.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-[#2563EB] text-white px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Share on WhatsApp</span>
              </a>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 border border-[#1E293B] text-white px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em]"
              >
                <Calendar className="h-4 w-4 text-[#60A5FA]" />
                <span>Contact Lounge</span>
              </Link>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
