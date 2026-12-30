"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { StarkLogo } from "@/components/common/StarkLogo";

interface AuthShellProps {
  children: React.ReactNode;
}

export function AuthShell({ children }: AuthShellProps) {
  return (
    <div
      className="min-h-screen w-full relative flex flex-col justify-between px-4 py-8 sm:px-8 sm:py-10 font-sans text-[#252321] bg-[#FAF9F6]"
      style={{
        backgroundImage: "url('/image.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      {/* Subtle warm veil to guarantee contrast across all viewport sizes */}
      <div
        className="pointer-events-none absolute inset-0 bg-[#FAF9F6]/20"
        aria-hidden="true"
      />

      {/* Top Navigation */}
      <header className="relative z-10 w-full max-w-5xl mx-auto flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 group focus:outline-none"
        >
          <StarkLogo size={26} className="w-6 h-6 transition-transform group-hover:scale-105" />
          <span className="text-base font-semibold tracking-[0.18em] text-[#252321]">
            STARK
          </span>
        </Link>
        <span className="text-xs font-medium tracking-wider uppercase text-[#77736F]">
          Autonomous Workflow Runtime
        </span>
      </header>

      {/* Centered Authentication Card */}
      <main className="relative z-10 w-full max-w-[440px] mx-auto my-8">
        <div className="bg-[#FAF9F6]/92 backdrop-blur-md border border-[#E5E1DA] rounded-2xl shadow-[0_20px_50px_rgba(37,35,33,0.08)] p-7 sm:p-9">
          {children}
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 w-full max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#77736F]">
        <span>STARK AI Workflow Platform &copy; 2026</span>
        <span>Secured by Supabase Auth</span>
      </footer>
    </div>
  );
}

interface PasswordInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoComplete?: string;
  required?: boolean;
}

export function PasswordInput({
  id,
  label,
  value,
  onChange,
  placeholder = "Enter password",
  autoComplete = "current-password",
  required = true,
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label
        htmlFor={id}
        className="block text-xs font-medium text-[#252321] mb-1.5"
      >
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={required}
          className="w-full pl-3.5 pr-10 py-2.5 text-sm bg-[#FFFFFF] border border-[#E5E1DA] rounded-xl text-[#252321] placeholder-[#99938D] focus:outline-none focus:border-[#E97932] focus:ring-2 focus:ring-[#E97932]/15 transition-colors"
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? "Hide password" : "Show password"}
          className="absolute inset-y-0 right-0 px-3 flex items-center text-[#77736F] hover:text-[#252321] transition-colors"
        >
          {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}
