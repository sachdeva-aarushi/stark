"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthShell, PasswordInput } from "@/components/auth/AuthShell";
import { useAuth } from "@/lib/auth";

export default function SignupPage() {
  const router = useRouter();
  const { signUp, isConfigured } = useAuth(false);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showPrivacyNote, setShowPrivacyNote] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [verificationSent, setVerificationSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim()) {
      setError("Please enter your full name.");
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (!acceptedTerms) {
      setError("You must accept the Terms of Service and Privacy Policy to continue.");
      return;
    }
    if (!isConfigured) {
      setError(
        "Supabase Auth is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY."
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await signUp({
        email: email.trim(),
        password,
        fullName: fullName.trim(),
      });
      if (result.error) {
        setError(result.error);
        setIsSubmitting(false);
        return;
      }

      if (result.requiresEmailVerification) {
        setVerificationSent(true);
        setIsSubmitting(false);
        return;
      }

      router.replace("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create account.");
      setIsSubmitting(false);
    }
  };

  if (verificationSent) {
    return (
      <AuthShell>
        <div className="space-y-4">
          <div className="text-xs font-semibold tracking-[0.2em] uppercase text-[#E97932]">
            STARK
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#252321]">
            Verify your email
          </h1>
          <div className="p-4 rounded-xl bg-[#287A55]/10 border border-[#287A55]/25 text-xs text-[#287A55] leading-relaxed">
            We sent a confirmation link to <strong>{email.trim()}</strong>. Please
            verify your email address before signing in to your STARK workspace.
          </div>
          <div className="pt-2">
            <Link
              href="/login"
              className="block w-full text-center py-2.5 px-4 bg-[#272522] hover:bg-[#3A3733] text-[#FFFFFF] text-sm font-medium rounded-xl transition-colors"
            >
              Return to Sign In
            </Link>
          </div>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <div className="mb-6">
        <div className="text-xs font-semibold tracking-[0.2em] uppercase text-[#E97932] mb-2">
          STARK
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#252321]">
          Create your account
        </h1>
        <p className="mt-1.5 text-sm text-[#77736F]">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-[#252321] hover:text-[#E97932] transition-colors"
          >
            Log in.
          </Link>
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {error && (
          <div
            role="alert"
            className="p-3.5 rounded-xl bg-[#C0392B]/8 border border-[#C0392B]/25 text-xs text-[#C0392B] leading-relaxed"
          >
            {error}
          </div>
        )}

        <div>
          <label
            htmlFor="signup-name"
            className="block text-xs font-medium text-[#252321] mb-1.5"
          >
            Full name
          </label>
          <input
            id="signup-name"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Alex Rivera"
            autoComplete="name"
            required
            className="w-full px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-[#E5E1DA] rounded-xl text-[#252321] placeholder-[#99938D] focus:outline-none focus:border-[#E97932] focus:ring-2 focus:ring-[#E97932]/15 transition-colors"
          />
        </div>

        <div>
          <label
            htmlFor="signup-email"
            className="block text-xs font-medium text-[#252321] mb-1.5"
          >
            Email address
          </label>
          <input
            id="signup-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@company.com"
            autoComplete="email"
            required
            className="w-full px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-[#E5E1DA] rounded-xl text-[#252321] placeholder-[#99938D] focus:outline-none focus:border-[#E97932] focus:ring-2 focus:ring-[#E97932]/15 transition-colors"
          />
        </div>

        <PasswordInput
          id="signup-password"
          label="Password"
          value={password}
          onChange={setPassword}
          placeholder="Minimum 8 characters"
          autoComplete="new-password"
        />

        <PasswordInput
          id="signup-confirm-password"
          label="Confirm password"
          value={confirmPassword}
          onChange={setConfirmPassword}
          placeholder="Re-enter your password"
          autoComplete="new-password"
        />

        <div className="pt-1">
          <label className="flex items-start gap-2.5 text-xs text-[#77736F] cursor-pointer select-none leading-relaxed">
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
              className="mt-0.5 w-3.5 h-3.5 rounded border-[#E5E1DA] text-[#272522] focus:ring-[#E97932]"
            />
            <span>
              I agree to the{" "}
              <button
                type="button"
                onClick={() => setShowPrivacyNote((prev) => !prev)}
                className="font-medium text-[#252321] underline underline-offset-2 hover:text-[#E97932]"
              >
                Terms of Service
              </button>{" "}
              and{" "}
              <button
                type="button"
                onClick={() => setShowPrivacyNote((prev) => !prev)}
                className="font-medium text-[#252321] underline underline-offset-2 hover:text-[#E97932]"
              >
                Privacy Policy
              </button>
              .
            </span>
          </label>

          {showPrivacyNote && (
            <div className="mt-2.5 p-3 rounded-xl bg-[#FFFFFF] border border-[#E5E1DA] text-[11px] text-[#77736F] leading-relaxed">
              STARK isolates your workspaces, documents, and workflow executions
              under authenticated tenant boundaries. Credentials are managed
              exclusively through Supabase Auth and never stored in plaintext.
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-2.5 px-4 bg-[#272522] hover:bg-[#3A3733] text-[#FFFFFF] text-sm font-medium rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
        >
          {isSubmitting ? "Creating account..." : "Sign Up"}
        </button>
      </form>
    </AuthShell>
  );
}
