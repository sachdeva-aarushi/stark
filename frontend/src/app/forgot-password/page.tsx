"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AuthShell } from "@/components/auth/AuthShell";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import { useAuth } from "@/lib/auth";

export default function ForgotPasswordPage() {
  useAuth(false);

  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim()) {
      setError("Please enter your account email address.");
      return;
    }

    if (!isSupabaseConfigured()) {
      setError("Supabase Auth is not configured.");
      return;
    }

    setIsSubmitting(true);
    try {
      const supabase = getSupabaseClient();
      const origin = typeof window !== "undefined" ? window.location.origin : "";
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        {
          redirectTo: origin ? `${origin}/reset-password` : undefined,
        }
      );

      if (resetError) {
        setError(resetError.message);
        setIsSubmitting(false);
        return;
      }

      setSent(true);
      setIsSubmitting(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send reset link.");
      setIsSubmitting(false);
    }
  };

  return (
    <AuthShell>
      <div className="mb-6">
        <div className="text-xs font-semibold tracking-[0.2em] uppercase text-[#E97932] mb-2">
          STARK
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#252321]">
          Reset your password
        </h1>
        <p className="mt-1.5 text-sm text-[#77736F]">
          Enter the email associated with your account and we&apos;ll send a recovery link.
        </p>
      </div>

      {sent ? (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-[#287A55]/10 border border-[#287A55]/25 text-xs text-[#287A55] leading-relaxed">
            If an account exists for <strong>{email.trim()}</strong>, a password
            reset link has been sent. Check your inbox to continue.
          </div>
          <Link
            href="/login"
            className="block w-full text-center py-2.5 px-4 bg-[#272522] hover:bg-[#3A3733] text-[#FFFFFF] text-sm font-medium rounded-xl transition-colors"
          >
            Back to Sign In
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {error && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-[#C0392B]/8 border border-[#C0392B]/25 text-xs text-[#C0392B]"
            >
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="forgot-email"
              className="block text-xs font-medium text-[#252321] mb-1.5"
            >
              Email address
            </label>
            <input
              id="forgot-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              autoComplete="email"
              required
              className="w-full px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-[#E5E1DA] rounded-xl text-[#252321] placeholder-[#99938D] focus:outline-none focus:border-[#E97932] focus:ring-2 focus:ring-[#E97932]/15 transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 px-4 bg-[#272522] hover:bg-[#3A3733] text-[#FFFFFF] text-sm font-medium rounded-xl transition-colors disabled:opacity-50"
          >
            {isSubmitting ? "Sending link..." : "Send Reset Link"}
          </button>

          <div className="text-center pt-2">
            <Link
              href="/login"
              className="text-xs font-medium text-[#77736F] hover:text-[#252321] transition-colors"
            >
              Back to Sign In
            </Link>
          </div>
        </form>
      )}
    </AuthShell>
  );
}
