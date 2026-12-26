"use client";

import React, { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";

const QUICK_SUBJECTS = [
  "Haircut / Fade Query",
  "Beard / Shave Query",
  "Hair Spa / Facial",
  "Groom / Group Booking",
  "Reschedule / Timing",
  "Other",
];

export function ContactForm() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          email,
          subject,
          message,
          website_url: websiteUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to send message.");
      } else {
        setSent(true);
        setName("");
        setPhone("");
        setEmail("");
        setSubject("");
        setMessage("");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (sent) {
    return (
      <div className="border border-[#3B82F6]/40 bg-[#05070B] p-8 text-center space-y-3">
        <CheckCircle2 className="h-10 w-10 text-[#60A5FA] mx-auto" />
        <h3 className="font-editorial text-3xl text-white">
          Message Received
        </h3>
        <p className="text-sm text-[#94A3B8]">
          Thanks for reaching out. Our desk will get back to you shortly.
        </p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="mt-2 border border-[#3B82F6] text-[#60A5FA] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em]"
        >
          Send Another Message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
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

      {error && (
        <div className="border border-rose-500/50 bg-rose-950/40 px-4 py-3 text-sm text-rose-300">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#94A3B8] mb-1.5">
            Full Name *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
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
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98000 00000"
            className="w-full border border-[#1E293B] bg-[#05070B] text-white px-4 py-3 text-sm focus:border-[#3B82F6] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#94A3B8] mb-1.5">
            Email (Optional)
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border border-[#1E293B] bg-[#05070B] text-white px-4 py-3 text-sm focus:border-[#3B82F6] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#94A3B8] mb-1.5">
            Subject *
          </label>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {QUICK_SUBJECTS.map((item) => {
              const active = subject === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setSubject(item === "Other" ? "" : item)}
                  className={`px-2.5 py-1 text-[11px] font-medium border transition ${
                    active
                      ? "border-[#3B82F6] bg-[#2563EB] text-white"
                      : "border-[#1E293B] bg-[#05070B] text-[#94A3B8] hover:border-[#3B82F6] hover:text-white"
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
          <input
            type="text"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Pick a quick subject above or type your own..."
            className="w-full border border-[#1E293B] bg-[#05070B] text-white px-4 py-3 text-sm focus:border-[#3B82F6] focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#94A3B8] mb-1.5">
          Message *
        </label>
        <textarea
          rows={4}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full border border-[#1E293B] bg-[#05070B] text-white px-4 py-3 text-sm focus:border-[#3B82F6] focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center gap-2 bg-gradient-to-r from-[#2563EB] to-[#3B82F6] text-white px-7 py-3.5 text-xs font-bold uppercase tracking-[0.18em] hover:brightness-110 disabled:opacity-60"
      >
        <Send className="h-3.5 w-3.5" />
        <span>{submitting ? "Sending..." : "Send Message"}</span>
      </button>
    </form>
  );
}
