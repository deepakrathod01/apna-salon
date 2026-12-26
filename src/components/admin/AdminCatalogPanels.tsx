"use client";

import React, { useState } from "react";
import { Plus, Trash2, Edit3, Check, RotateCcw, MessageCircle, Copy, Download } from "lucide-react";
import {
  BusinessSettings,
  Customer,
  GalleryImage,
  Offer,
  Service,
  ServiceCategory,
  StaffMember,
} from "@/types/salon";
import { DAY_LABELS } from "@/config/salon.config";

const INPUT_CLS =
  "w-full border border-[#1E293B] bg-[#05070B] text-white rounded-md px-3 py-2 focus:border-[#3B82F6] focus:outline-none";

// ============================================================================
// SERVICES PANEL
// ============================================================================
export function AdminServicesPanel({
  services,
  categories,
  currencySymbol,
  onRefresh,
}: {
  services: Service[];
  categories: ServiceCategory[];
  currencySymbol: string;
  onRefresh: () => Promise<void>;
}) {
  const [editing, setEditing] = useState<Partial<Service> | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const catMap = new Map(categories.map((c) => [c.id, c.name]));

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError(null);
    try {
      const method = editing.id ? "PUT" : "POST";
      const res = await fetch("/api/admin/services", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      const d = await res.json();
      if (!res.ok) setError(d.error || "Failed to save service");
      else {
        setEditing(null);
        await onRefresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this service?")) return;
    await fetch(`/api/admin/services?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    await onRefresh();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xs text-[#94A3B8]">{services.length} services configured</p>
        <button
          type="button"
          onClick={() =>
            setEditing({
              category_id: categories[0]?.id || "",
              name: "",
              description: "",
              image_url: "/images/mens-haircut-fade.jpg",
              price: 350,
              price_type: "fixed",
              duration_minutes: 45,
              gender_applicability: "men",
              is_featured: false,
              is_popular: false,
              is_active: true,
              is_demo_price: false,
            })
          }
          className="inline-flex items-center gap-1.5 bg-gradient-to-r from-[#2563EB] to-[#3B82F6] text-white px-3.5 py-2 rounded-md text-xs font-semibold"
        >
          <Plus className="h-3.5 w-3.5" /> Add Service
        </button>
      </div>

      {editing && (
        <form
          onSubmit={handleSave}
          className="bg-[#0F172A] border border-[#3B82F6]/50 rounded-md p-5 space-y-4 text-xs"
        >
          <h3 className="font-semibold text-sm text-white">
            {editing.id ? "Edit Service" : "New Service"}
          </h3>
          {error && <p className="text-rose-400">{error}</p>}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-medium text-[#94A3B8] mb-1">Service Name *</label>
              <input
                required
                value={editing.name || ""}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className="block font-medium text-[#94A3B8] mb-1">Category *</label>
              <select
                value={editing.category_id || ""}
                onChange={(e) => setEditing({ ...editing, category_id: e.target.value })}
                className={INPUT_CLS}
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-medium text-[#94A3B8] mb-1">Price ({currencySymbol}) *</label>
              <input
                type="number"
                required
                min={0}
                value={editing.price ?? 0}
                onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className="block font-medium text-[#94A3B8] mb-1">Price Type</label>
              <select
                value={editing.price_type || "fixed"}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    price_type: e.target.value as Service["price_type"],
                  })
                }
                className={INPUT_CLS}
              >
                <option value="fixed">Fixed Price</option>
                <option value="starting_from">Starting From</option>
              </select>
            </div>
            <div>
              <label className="block font-medium text-[#94A3B8] mb-1">Duration (mins) *</label>
              <input
                type="number"
                required
                min={10}
                max={480}
                value={editing.duration_minutes ?? 45}
                onChange={(e) =>
                  setEditing({ ...editing, duration_minutes: Number(e.target.value) })
                }
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className="block font-medium text-[#94A3B8] mb-1">Applicability</label>
              <select
                value={editing.gender_applicability || "men"}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    gender_applicability: e.target.value as Service["gender_applicability"],
                  })
                }
                className={INPUT_CLS}
              >
                <option value="men">Men</option>
                <option value="unisex">Unisex</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-[#94A3B8] mb-1">Image URL *</label>
              <input
                required
                value={editing.image_url || ""}
                onChange={(e) => setEditing({ ...editing, image_url: e.target.value })}
                className={INPUT_CLS}
              />
            </div>
            <div className="flex items-end gap-5 pb-2 text-[#CBD5E1]">
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={Boolean(editing.is_active)}
                  onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })}
                />
                Active
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={Boolean(editing.is_featured)}
                  onChange={(e) => setEditing({ ...editing, is_featured: e.target.checked })}
                />
                Featured
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={Boolean(editing.is_popular)}
                  onChange={(e) => setEditing({ ...editing, is_popular: e.target.checked })}
                />
                Popular
              </label>
            </div>
          </div>

          <div>
            <label className="block font-medium text-[#94A3B8] mb-1">Description *</label>
            <textarea
              required
              rows={2}
              value={editing.description || ""}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              className={INPUT_CLS}
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="border border-[#1E293B] text-[#94A3B8] px-4 py-2 rounded-md"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="bg-[#2563EB] text-white px-4 py-2 rounded-md font-semibold"
            >
              {saving ? "Saving..." : "Save Service"}
            </button>
          </div>
        </form>
      )}

      <div className="bg-[#0F172A] border border-[#1E293B] rounded-md overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#05070B] border-b border-[#1E293B] text-[#94A3B8] uppercase">
            <tr>
              <th className="px-4 py-3">Service</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Duration</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1E293B]">
            {services.map((srv) => (
              <tr key={srv.id} className="hover:bg-[#1E293B]/40">
                <td className="px-4 py-3 font-medium text-white">{srv.name}</td>
                <td className="px-4 py-3 text-[#94A3B8]">{catMap.get(srv.category_id)}</td>
                <td className="px-4 py-3 text-white">
                  {srv.price_type === "starting_from" ? "From " : ""}
                  {currencySymbol}
                  {srv.price.toLocaleString("en-IN")}
                </td>
                <td className="px-4 py-3 text-[#CBD5E1]">{srv.duration_minutes} mins</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                      srv.is_active
                        ? "bg-emerald-950/60 text-emerald-300 border border-emerald-500/30"
                        : "bg-slate-800 text-slate-400"
                    }`}
                  >
                    {srv.is_active ? "Active" : "Disabled"}
                  </span>
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button
                    type="button"
                    onClick={() => setEditing(srv)}
                    aria-label={`Edit ${srv.name}`}
                    className="inline-flex items-center gap-1 text-[#94A3B8] hover:text-white"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(srv.id)}
                    aria-label={`Delete ${srv.name}`}
                    className="inline-flex items-center gap-1 text-rose-400 hover:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ============================================================================
// STAFF PANEL
// ============================================================================
export function AdminStaffPanel({
  staff,
  services,
  onRefresh,
}: {
  staff: StaffMember[];
  services: Service[];
  onRefresh: () => Promise<void>;
}) {
  const [editing, setEditing] = useState<Partial<StaffMember> | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const method = editing.id ? "PUT" : "POST";
      const res = await fetch("/api/admin/staff", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      if (res.ok) {
        setEditing(null);
        await onRefresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Remove this staff member?")) return;
    await fetch(`/api/admin/staff?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    await onRefresh();
  };

  const toggleService = (sid: string) => {
    if (!editing) return;
    const current = editing.service_ids || [];
    const next = current.includes(sid)
      ? current.filter((x) => x !== sid)
      : [...current, sid];
    setEditing({ ...editing, service_ids: next });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xs text-[#94A3B8]">{staff.length} team specialists</p>
        <button
          type="button"
          onClick={() =>
            setEditing({
              name: "",
              role: "",
              bio: "",
              image_url: "/images/mens-haircut-fade.jpg",
              service_ids: [],
              is_active: true,
            })
          }
          className="inline-flex items-center gap-1.5 bg-gradient-to-r from-[#2563EB] to-[#3B82F6] text-white px-3.5 py-2 rounded-md text-xs font-semibold"
        >
          <Plus className="h-3.5 w-3.5" /> Add Specialist
        </button>
      </div>

      {editing && (
        <form
          onSubmit={handleSave}
          className="bg-[#0F172A] border border-[#3B82F6]/50 rounded-md p-5 space-y-4 text-xs"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-medium text-[#94A3B8] mb-1">Full Name *</label>
              <input
                required
                value={editing.name || ""}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className="block font-medium text-[#94A3B8] mb-1">Role / Title *</label>
              <input
                required
                value={editing.role || ""}
                onChange={(e) => setEditing({ ...editing, role: e.target.value })}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className="block font-medium text-[#94A3B8] mb-1">Photo URL *</label>
              <input
                required
                value={editing.image_url || ""}
                onChange={(e) => setEditing({ ...editing, image_url: e.target.value })}
                className={INPUT_CLS}
              />
            </div>
          </div>
          <div>
            <label className="block font-medium text-[#94A3B8] mb-1">Bio *</label>
            <textarea
              required
              rows={2}
              value={editing.bio || ""}
              onChange={(e) => setEditing({ ...editing, bio: e.target.value })}
              className={INPUT_CLS}
            />
          </div>
          <div>
            <p className="font-medium text-[#94A3B8] mb-1.5">Assigned Services</p>
            <div className="flex flex-wrap gap-2">
              {services.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => toggleService(s.id)}
                  className={`px-2.5 py-1 rounded border text-[11px] ${
                    (editing.service_ids || []).includes(s.id)
                      ? "bg-[#2563EB] text-white border-[#3B82F6]"
                      : "bg-[#05070B] text-[#94A3B8] border-[#1E293B]"
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>
          <label className="inline-flex items-center gap-2 text-[#CBD5E1]">
            <input
              type="checkbox"
              checked={Boolean(editing.is_active)}
              onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })}
            />
            Active on booking calendar
          </label>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="border border-[#1E293B] text-[#94A3B8] px-4 py-2 rounded-md"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="bg-[#2563EB] text-white px-4 py-2 rounded-md font-semibold"
            >
              {saving ? "Saving..." : "Save Specialist"}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {staff.map((m) => (
          <div
            key={m.id}
            className="bg-[#0F172A] border border-[#1E293B] rounded-md p-4 space-y-2 text-xs"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-sm text-white">{m.name}</p>
                <p className="text-[#60A5FA]">{m.role}</p>
              </div>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] ${
                  m.is_active
                    ? "bg-emerald-950/60 text-emerald-300 border border-emerald-500/30"
                    : "bg-slate-800 text-slate-400"
                }`}
              >
                {m.is_active ? "Active" : "Inactive"}
              </span>
            </div>
            <p className="text-[#94A3B8] line-clamp-2">{m.bio}</p>
            <p className="text-[#64748B]">{m.service_ids.length} assigned services</p>
            <div className="pt-2 border-t border-[#1E293B] flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditing(m)}
                className="text-white hover:text-[#60A5FA]"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(m.id)}
                className="text-rose-400 hover:underline"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// CUSTOMERS PANEL
// ============================================================================
function formatWhatsAppDigits(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export function AdminCustomersPanel({
  customers,
  currencySymbol,
}: {
  customers: Array<
    Customer & { total_appointments: number; total_spent: number; last_visit: string | null }
  >;
  currencySymbol: string;
}) {
  const [search, setSearch] = useState("");
  const [reminderTemplate, setReminderTemplate] = useState(
    "Hi {name}, it's month-end! Let's get a new transformation with Fade Furious at Apna Salon. Book your next cut now!"
  );
  const [copiedNumbers, setCopiedNumbers] = useState(false);

  const now = new Date();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const isMonthEndWindow = now.getDate() >= daysInMonth - 4;

  const filtered = customers.filter((c) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      c.full_name.toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q) ||
      (c.email || "").toLowerCase().includes(q)
    );
  });

  const buildPersonalizedMessage = (name: string) =>
    reminderTemplate.replace(/\{name\}/gi, name.split(" ")[0] || name);

  const handleCopyAllNumbers = async () => {
    const numbers = filtered.map((c) => formatWhatsAppDigits(c.phone)).join(", ");
    if (!numbers) return;
    await navigator.clipboard.writeText(numbers);
    setCopiedNumbers(true);
    setTimeout(() => setCopiedNumbers(false), 2500);
  };

  const handleExportWhatsAppCsv = () => {
    const header = "Name,WhatsApp Number,Last Visit,Reminder Message";
    const rows = filtered.map((c) => {
      const msg = buildPersonalizedMessage(c.full_name).replace(/"/g, '""');
      const name = c.full_name.replace(/"/g, '""');
      return `"${name}","${c.phone}","${c.last_visit || ""}","${msg}"`;
    });
    const csv = [header, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `apna-salon-whatsapp-reminders-${now.toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="bg-[#0F172A] border border-[#1E293B] rounded-md p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <MessageCircle className="h-4 w-4 text-emerald-400" />
              <h3 className="text-sm font-semibold text-white">
                Month-End WhatsApp Reminder
              </h3>
              {isMonthEndWindow && (
                <span className="px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded">
                  Month-End Active
                </span>
              )}
            </div>
            <p className="text-xs text-[#94A3B8] mt-0.5">
              Send your monthly Fade Furious transformation reminder to every client on WhatsApp.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyAllNumbers}
              disabled={filtered.length === 0}
              className="inline-flex items-center gap-1.5 border border-[#1E293B] bg-[#05070B] hover:border-[#3B82F6] text-xs text-white px-3 py-1.5 rounded-md disabled:opacity-50"
            >
              <Copy className="h-3.5 w-3.5 text-[#60A5FA]" />
              <span>{copiedNumbers ? "Copied Numbers!" : "Copy All Numbers"}</span>
            </button>
            <button
              type="button"
              onClick={handleExportWhatsAppCsv}
              disabled={filtered.length === 0}
              className="inline-flex items-center gap-1.5 bg-[#2563EB] hover:bg-[#3B82F6] text-xs text-white px-3 py-1.5 rounded-md disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export WhatsApp CSV</span>
            </button>
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8] mb-1">
            WhatsApp Message Template (use {"{name}"} for client name)
          </label>
          <textarea
            rows={2}
            value={reminderTemplate}
            onChange={(e) => setReminderTemplate(e.target.value)}
            className="w-full border border-[#1E293B] bg-[#05070B] text-white rounded-md px-3 py-2 text-xs focus:border-[#3B82F6] focus:outline-none"
          />
        </div>
      </div>

      <div className="bg-[#0F172A] border border-[#1E293B] rounded-md p-3 flex items-center justify-between">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search clients by name, WhatsApp no, email..."
          className="border border-[#1E293B] bg-[#05070B] text-white rounded-md px-3 py-1.5 text-xs w-full max-w-xs"
        />
        <span className="text-xs text-[#94A3B8]">{filtered.length} clients</span>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-[#0F172A] border border-[#1E293B] rounded-md p-10 text-center text-xs text-[#94A3B8]">
          No client records yet. Client Name &amp; WhatsApp numbers are saved automatically when
          appointments are booked.
        </div>
      ) : (
        <div className="bg-[#0F172A] border border-[#1E293B] rounded-md overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#05070B] border-b border-[#1E293B] text-[#94A3B8] uppercase">
              <tr>
                <th className="px-4 py-3">Client Name</th>
                <th className="px-4 py-3">WhatsApp No</th>
                <th className="px-4 py-3">Visits</th>
                <th className="px-4 py-3">Total Spend</th>
                <th className="px-4 py-3">Last Visit</th>
                <th className="px-4 py-3 text-right">Month-End Reminder</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E293B]">
              {filtered.map((c) => {
                const waDigits = formatWhatsAppDigits(c.phone);
                const msg = encodeURIComponent(buildPersonalizedMessage(c.full_name));
                return (
                  <tr key={c.id} className="hover:bg-[#1E293B]/40">
                    <td className="px-4 py-3 font-medium text-white">{c.full_name}</td>
                    <td className="px-4 py-3 text-[#CBD5E1] font-mono">{c.phone}</td>
                    <td className="px-4 py-3 text-white">{c.total_appointments}</td>
                    <td className="px-4 py-3 font-medium text-[#60A5FA]">
                      {currencySymbol}
                      {c.total_spent.toLocaleString("en-IN")}
                    </td>
                    <td className="px-4 py-3 text-[#94A3B8]">{c.last_visit || "—"}</td>
                    <td className="px-4 py-3 text-right">
                      <a
                        href={`https://wa.me/${waDigits}?text=${msg}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white px-2.5 py-1 rounded text-[11px] font-semibold transition"
                      >
                        <MessageCircle className="h-3 w-3" />
                        <span>Send WhatsApp</span>
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// OFFERS PANEL
// ============================================================================
export function AdminOffersPanel({
  offers,
  onRefresh,
}: {
  offers: Offer[];
  onRefresh: () => Promise<void>;
}) {
  const [editing, setEditing] = useState<Partial<Offer> | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const method = editing.id ? "PUT" : "POST";
    const res = await fetch("/api/admin/offers", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editing),
    });
    if (res.ok) {
      setEditing(null);
      await onRefresh();
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this offer?")) return;
    await fetch(`/api/admin/offers?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    await onRefresh();
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-xs text-[#94A3B8]">{offers.length} promotions</p>
        <button
          type="button"
          onClick={() =>
            setEditing({
              title: "",
              description: "",
              code: "",
              discount_type: "percentage",
              discount_value: 15,
              service_ids: [],
              expires_at: "2027-12-31",
              is_active: true,
            })
          }
          className="inline-flex items-center gap-1.5 bg-gradient-to-r from-[#2563EB] to-[#3B82F6] text-white px-3.5 py-2 rounded-md text-xs font-semibold"
        >
          <Plus className="h-3.5 w-3.5" /> Create Offer
        </button>
      </div>

      {editing && (
        <form
          onSubmit={handleSave}
          className="bg-[#0F172A] border border-[#3B82F6]/50 rounded-md p-5 space-y-3 text-xs"
        >
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input
              required
              placeholder="Offer Title"
              value={editing.title || ""}
              onChange={(e) => setEditing({ ...editing, title: e.target.value })}
              className={`${INPUT_CLS} sm:col-span-2`}
            />
            <input
              required
              placeholder="Code"
              value={editing.code || ""}
              onChange={(e) =>
                setEditing({ ...editing, code: e.target.value.toUpperCase() })
              }
              className={`${INPUT_CLS} uppercase`}
            />
            <input
              type="date"
              required
              value={editing.expires_at || "2027-12-31"}
              onChange={(e) => setEditing({ ...editing, expires_at: e.target.value })}
              className={INPUT_CLS}
            />
            <select
              value={editing.discount_type || "percentage"}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  discount_type: e.target.value as Offer["discount_type"],
                })
              }
              className={INPUT_CLS}
            >
              <option value="percentage">Percentage (%)</option>
              <option value="fixed">Fixed Amount (₹)</option>
            </select>
            <input
              type="number"
              required
              min={1}
              value={editing.discount_value ?? 10}
              onChange={(e) =>
                setEditing({ ...editing, discount_value: Number(e.target.value) })
              }
              className={INPUT_CLS}
            />
            <input
              required
              placeholder="Description"
              value={editing.description || ""}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              className={`${INPUT_CLS} sm:col-span-2`}
            />
          </div>
          <div className="flex justify-between items-center pt-2">
            <label className="inline-flex items-center gap-2 text-[#CBD5E1]">
              <input
                type="checkbox"
                checked={Boolean(editing.is_active)}
                onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })}
              />
              Active
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="border border-[#1E293B] text-[#94A3B8] px-4 py-2 rounded-md"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-[#2563EB] text-white px-4 py-2 rounded-md font-semibold"
              >
                Save Offer
              </button>
            </div>
          </div>
        </form>
      )}

      {offers.length === 0 ? (
        <div className="bg-[#0F172A] border border-[#1E293B] rounded-md p-8 text-center text-xs text-[#94A3B8]">
          No active offers configured.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {offers.map((o) => (
            <div
              key={o.id}
              className="bg-[#0F172A] border border-[#1E293B] rounded-md p-4 text-xs flex justify-between items-start gap-4"
            >
              <div className="space-y-1">
                <span className="font-mono font-semibold text-[#60A5FA]">{o.code}</span>
                <p className="font-semibold text-sm text-white">{o.title}</p>
                <p className="text-[#94A3B8]">{o.description}</p>
                <p className="text-[#64748B]">
                  {o.discount_type === "percentage"
                    ? `${o.discount_value}% off`
                    : `₹${o.discount_value} off`}{" "}
                  · Expires {o.expires_at}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(o)}
                  className="text-white hover:text-[#60A5FA]"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(o.id)}
                  className="text-rose-400"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// GALLERY PANEL
// ============================================================================
export function AdminGalleryPanel({
  gallery,
  onRefresh,
}: {
  gallery: GalleryImage[];
  onRefresh: () => Promise<void>;
}) {
  const [editing, setEditing] = useState<Partial<GalleryImage> | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const method = editing.id ? "PUT" : "POST";
    const res = await fetch("/api/admin/gallery", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editing),
    });
    if (res.ok) {
      setEditing(null);
      await onRefresh();
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this gallery item?")) return;
    await fetch(`/api/admin/gallery?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    await onRefresh();
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-xs text-[#94A3B8]">{gallery.length} gallery photographs</p>
        <button
          type="button"
          onClick={() =>
            setEditing({
              title: "",
              category: "interior",
              caption: "",
              image_url: "/images/mens-lounge-hero.jpg",
              sort_order: gallery.length + 1,
              is_active: true,
            })
          }
          className="inline-flex items-center gap-1.5 bg-gradient-to-r from-[#2563EB] to-[#3B82F6] text-white px-3.5 py-2 rounded-md text-xs font-semibold"
        >
          <Plus className="h-3.5 w-3.5" /> Add Photo
        </button>
      </div>

      {editing && (
        <form
          onSubmit={handleSave}
          className="bg-[#0F172A] border border-[#3B82F6]/50 rounded-md p-5 space-y-3 text-xs"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              required
              placeholder="Title"
              value={editing.title || ""}
              onChange={(e) => setEditing({ ...editing, title: e.target.value })}
              className={INPUT_CLS}
            />
            <select
              value={editing.category || "interior"}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  category: e.target.value as GalleryImage["category"],
                })
              }
              className={INPUT_CLS}
            >
              <option value="interior">Lounge Interior</option>
              <option value="haircuts">Fades &amp; Cuts</option>
              <option value="styling">Beard &amp; Shave</option>
              <option value="colouring">Hair Colour</option>
              <option value="skin">Men&apos;s Skincare</option>
              <option value="bridal">Groom Lounge</option>
            </select>
            <input
              required
              placeholder="Image URL"
              value={editing.image_url || ""}
              onChange={(e) => setEditing({ ...editing, image_url: e.target.value })}
              className={INPUT_CLS}
            />
          </div>
          <input
            placeholder="Caption"
            value={editing.caption || ""}
            onChange={(e) => setEditing({ ...editing, caption: e.target.value })}
            className={INPUT_CLS}
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="border border-[#1E293B] text-[#94A3B8] px-4 py-2 rounded-md"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-[#2563EB] text-white px-4 py-2 rounded-md font-semibold"
            >
              Save Photo
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {gallery.map((g) => (
          <div
            key={g.id}
            className="bg-[#0F172A] border border-[#1E293B] rounded-md p-3.5 text-xs space-y-2"
          >
            <div className="flex justify-between items-start">
              <div>
                <p className="font-semibold text-white">{g.title}</p>
                <p className="text-[#60A5FA] uppercase text-[10px]">{g.category}</p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(g)}
                  className="text-white hover:text-[#60A5FA]"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(g.id)}
                  className="text-rose-400"
                >
                  Delete
                </button>
              </div>
            </div>
            <p className="text-[#94A3B8]">{g.caption}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// BUSINESS SETTINGS PANEL
// ============================================================================
export function AdminSettingsPanel({
  settings,
  onRefresh,
}: {
  settings: BusinessSettings;
  onRefresh: () => Promise<void>;
}) {
  const [form, setForm] = useState<BusinessSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setSavedMsg("Settings saved successfully.");
        await onRefresh();
      } else {
        const d = await res.json();
        setSavedMsg(d.error || "Failed to save settings.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleResetDemo = async () => {
    if (!confirm("Reset local demonstration data to initial defaults?")) return;
    const res = await fetch("/api/admin/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "reset_demo" }),
    });
    if (res.ok) {
      setSavedMsg("Demonstration data reset.");
      await onRefresh();
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 text-xs">
      {savedMsg && (
        <div className="rounded-md border border-emerald-500/40 bg-emerald-950/40 px-4 py-2.5 text-emerald-300 flex items-center gap-2">
          <Check className="h-4 w-4" />
          <span>{savedMsg}</span>
        </div>
      )}

      <div className="bg-[#0F172A] border border-[#1E293B] rounded-md p-5 space-y-4">
        <h3 className="font-semibold text-sm text-white">
          Brand &amp; Contact Information
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div>
            <label className="block font-medium text-[#94A3B8] mb-1">Salon Name</label>
            <input
              value={form.salon_name}
              onChange={(e) => setForm({ ...form, salon_name: e.target.value })}
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label className="block font-medium text-[#94A3B8] mb-1">Phone</label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label className="block font-medium text-[#94A3B8] mb-1">WhatsApp (digits w/ country code)</label>
            <input
              value={form.whatsapp_number}
              onChange={(e) => setForm({ ...form, whatsapp_number: e.target.value })}
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label className="block font-medium text-[#94A3B8] mb-1">Locality</label>
            <input
              value={form.locality}
              onChange={(e) => setForm({ ...form, locality: e.target.value })}
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label className="block font-medium text-[#94A3B8] mb-1">City</label>
            <input
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label className="block font-medium text-[#94A3B8] mb-1">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className={INPUT_CLS}
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <label className="block font-medium text-[#94A3B8] mb-1">Street Address</label>
            <input
              value={form.address_line}
              onChange={(e) => setForm({ ...form, address_line: e.target.value })}
              className={INPUT_CLS}
            />
          </div>
        </div>
      </div>

      <div className="bg-[#0F172A] border border-[#1E293B] rounded-md p-5 space-y-4">
        <h3 className="font-semibold text-sm text-white">Booking Policies</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
          <div>
            <label className="block font-medium text-[#94A3B8] mb-1">Buffer Between Slots (mins)</label>
            <input
              type="number"
              min={0}
              max={120}
              value={form.booking_buffer_minutes}
              onChange={(e) =>
                setForm({ ...form, booking_buffer_minutes: Number(e.target.value) })
              }
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label className="block font-medium text-[#94A3B8] mb-1">Advance Booking Limit (days)</label>
            <input
              type="number"
              min={1}
              max={180}
              value={form.advance_booking_days}
              onChange={(e) =>
                setForm({ ...form, advance_booking_days: Number(e.target.value) })
              }
              className={INPUT_CLS}
            />
          </div>
          <label className="inline-flex items-center gap-2 pt-4 text-[#CBD5E1]">
            <input
              type="checkbox"
              checked={form.auto_confirm_appointments}
              onChange={(e) =>
                setForm({ ...form, auto_confirm_appointments: e.target.checked })
              }
            />
            Auto-confirm new bookings
          </label>
        </div>

        <div className="pt-2 space-y-2">
          <p className="font-medium text-white">Weekly Operating Hours</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {Object.entries(form.weekly_hours).map(([day, slot]) => (
              <div
                key={day}
                className="flex items-center justify-between gap-2 border border-[#1E293B] bg-[#05070B] rounded px-3 py-1.5"
              >
                <span className="font-medium w-24 text-[#CBD5E1]">
                  {DAY_LABELS[day as keyof typeof DAY_LABELS]}
                </span>
                <input
                  type="time"
                  disabled={slot.is_closed}
                  value={slot.open}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      weekly_hours: {
                        ...form.weekly_hours,
                        [day]: { ...slot, open: e.target.value },
                      },
                    })
                  }
                  className="border border-[#1E293B] bg-[#0F172A] text-white rounded px-2 py-1"
                />
                <span className="text-[#64748B]">to</span>
                <input
                  type="time"
                  disabled={slot.is_closed}
                  value={slot.close}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      weekly_hours: {
                        ...form.weekly_hours,
                        [day]: { ...slot, close: e.target.value },
                      },
                    })
                  }
                  className="border border-[#1E293B] bg-[#0F172A] text-white rounded-md px-2 py-1"
                />
                <label className="inline-flex items-center gap-1 text-[#94A3B8]">
                  <input
                    type="checkbox"
                    checked={slot.is_closed}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        weekly_hours: {
                          ...form.weekly_hours,
                          [day]: { ...slot, is_closed: e.target.checked },
                        },
                      })
                    }
                  />
                  Closed
                </label>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleResetDemo}
          className="inline-flex items-center gap-1.5 border border-rose-500/40 text-rose-300 px-4 py-2 rounded-md hover:bg-rose-950/40"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset Local Demo Data
        </button>
        <button
          type="submit"
          disabled={saving}
          className="bg-gradient-to-r from-[#2563EB] to-[#3B82F6] text-white px-6 py-2.5 rounded-md font-semibold hover:brightness-110"
        >
          {saving ? "Saving..." : "Save All Settings"}
        </button>
      </div>
    </form>
  );
}
