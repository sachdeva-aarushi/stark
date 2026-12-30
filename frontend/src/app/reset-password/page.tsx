"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthShell, PasswordInput } from "@/components/auth/AuthShell";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (!isSupabaseConfigured()) {
      setError("Supabase Auth is not configured.");
      return;
    }

    setIsSubmitting(true);
    try {
      const supabase = getSupabaseClient();
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) {
        setError(updateError.message);
        setIsSubmitting(false);
        return;
      }

      setSuccess(true);
      setIsSubmitting(false);
      setTimeout(() => router.replace("/dashboard"), 1200);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update password.");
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
          Set a new password
        </h1>
        <p className="mt-1.5 text-sm text-[#77736F]">
          Choose a strong password for your STARK account.
        </p>
      </div>

      {success ? (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-[#287A55]/10 border border-[#287A55]/25 text-xs text-[#287A55]">
            Password updated successfully. Redirecting to your workspace...
          </div>
          <Link
            href="/dashboard"
            className="block w-full text-center py-2.5 px-4 bg-[#272522] hover:bg-[#3A3733] text-[#FFFFFF] text-sm font-medium rounded-xl transition-colors"
          >
            Continue to Dashboard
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

          <PasswordInput
            id="reset-password"
            label="New password"
            value={password}
            onChange={setPassword}
            placeholder="Minimum 8 characters"
            autoComplete="new-password"
          />

          <PasswordInput
            id="reset-confirm-password"
            label="Confirm new password"
            value={confirmPassword}
            onChange={setConfirmPassword}
            placeholder="Re-enter your password"
            autoComplete="new-password"
          />

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 px-4 bg-[#272522] hover:bg-[#3A3733] text-[#FFFFFF] text-sm font-medium rounded-xl transition-colors disabled:opacity-50"
          >
            {isSubmitting ? "Updating password..." : "Update Password"}
          </button>
        </form>
      )}
    </AuthShell>
  );
}
