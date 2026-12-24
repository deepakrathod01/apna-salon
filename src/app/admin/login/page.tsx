"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock } from "lucide-react";
import { SalonLogo } from "@/components/brand/SalonLogo";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid credentials");
      } else {
        router.push("/admin");
        router.refresh();
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#05070B] via-[#0B1120] to-[#05070B] flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-[#0F172A] border border-[#1E293B] p-8 space-y-6 shadow-[0_20px_60px_rgba(0,0,0,0.65)]">
        <div className="flex flex-col items-center text-center space-y-3">
          <SalonLogo variant="light" />
          <div className="pt-2">
            <h1 className="font-editorial text-3xl text-white">
              Salon Backstage
            </h1>
            <p className="text-xs text-[#94A3B8] mt-1">
              Authorized administrator access only
            </p>
          </div>
        </div>

        {error && (
          <div className="border border-rose-500/40 bg-rose-950/40 px-4 py-3 text-xs text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#94A3B8] mb-1.5"
            >
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@apnasalon.in"
              className="w-full border border-[#1E293B] bg-[#05070B] text-white px-3.5 py-2.5 text-sm rounded-md focus:border-[#3B82F6] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#94A3B8] mb-1.5"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-[#1E293B] bg-[#05070B] text-white px-3.5 py-2.5 text-sm rounded-md focus:border-[#3B82F6] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#2563EB] to-[#3B82F6] text-white py-3 rounded-md text-xs font-bold uppercase tracking-[0.16em] hover:brightness-110 disabled:opacity-60 transition"
          >
            <Lock className="h-3.5 w-3.5" />
            <span>{loading ? "Signing in..." : "Sign In to Backstage"}</span>
          </button>
        </form>

        <div className="pt-4 border-t border-[#1E293B] text-center">
          <Link
            href="/"
            className="text-xs text-[#94A3B8] hover:text-[#60A5FA] transition"
          >
            ← Return to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
}
