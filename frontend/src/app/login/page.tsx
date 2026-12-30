"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthShell, PasswordInput } from "@/components/auth/AuthShell";
import { useAuth } from "@/lib/auth";

export default function LoginPage() {
  const router = useRouter();
  const { signIn, isConfigured } = useAuth(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError("Please enter both your email address and password.");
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
      const result = await signIn(email, password, rememberMe);
      if (result.error) {
        setError(result.error);
        setIsSubmitting(false);
        return;
      }
      router.replace("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in.");
      setIsSubmitting(false);
    }
  };

  return (
    <AuthShell>
      <div className="mb-7">
        <div className="text-xs font-semibold tracking-[0.2em] uppercase text-[#E97932] mb-2">
          STARK
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#252321]">
          Welcome back
        </h1>
        <p className="mt-1.5 text-sm text-[#77736F]">
          Sign in to access your workspaces, agents, and workflow executions.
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
            htmlFor="login-email"
            className="block text-xs font-medium text-[#252321] mb-1.5"
          >
            Email
          </label>
          <input
            id="login-email"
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
          id="login-password"
          label="Password"
          value={password}
          onChange={setPassword}
          placeholder="Enter your password"
          autoComplete="current-password"
        />

        <div className="flex items-center justify-between pt-1">
          <label className="inline-flex items-center gap-2 text-xs text-[#77736F] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-3.5 h-3.5 rounded border-[#E5E1DA] text-[#272522] focus:ring-[#E97932]"
            />
            <span>Remember me</span>
          </label>

          <Link
            href="/forgot-password"
            className="text-xs font-medium text-[#252321] hover:text-[#E97932] transition-colors"
          >
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full mt-2 py-2.5 px-4 bg-[#272522] hover:bg-[#3A3733] text-[#FFFFFF] text-sm font-medium rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
        >
          {isSubmitting ? "Signing in..." : "Sign In"}
        </button>
      </form>

      <div className="mt-6 pt-5 border-t border-[#E5E1DA] text-center text-xs text-[#77736F]">
        New to STARK?{" "}
        <Link
          href="/signup"
          className="font-semibold text-[#252321] hover:text-[#E97932] transition-colors"
        >
          Create Account
        </Link>
      </div>
    </AuthShell>
  );
}
