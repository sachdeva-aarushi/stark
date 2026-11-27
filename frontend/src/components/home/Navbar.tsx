"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const NAV_LINKS = [
  { label: "Problem", href: "#problem" },
  { label: "Platform", href: "#platform" },
  { label: "Process", href: "#process" },
  { label: "Studio", href: "#studio" },
  { label: "Why Stark", href: "#why" },
  { label: "Open Design", href: "#open" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 h-16 transition-all duration-300 ${
        scrolled
          ? "bg-white/80 backdrop-blur-md border-b border-ground/80 shadow-sm"
          : "bg-transparent border-b border-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-full flex items-center justify-between">
        {/* Brand wordmark */}
        <Link
          href="/"
          className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-ink sm:text-white flex items-baseline gap-0.5 select-none flex-shrink-0 drop-shadow-xs"
        >
          <span>stark</span>
          <span className="text-orange text-xl sm:text-2xl leading-none">.</span>
        </Link>

        {/* Quiet desktop nav links */}
        <nav className="hidden md:flex items-center gap-8 text-[13px] font-sans font-semibold text-white/90 tracking-wide">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="hover:text-white hover:drop-shadow-sm transition-all duration-150"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Action items */}
        <div className="flex items-center gap-2.5 sm:gap-5 flex-shrink-0">
          <Link
            href="/login"
            className="text-xs sm:text-[13px] font-sans font-medium text-white/90 hover:text-white transition-colors"
          >
            Sign in
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-orange hover:bg-orange-deep text-ink hover:text-white font-sans text-xs sm:text-[13px] font-semibold transition-all duration-200 shadow-sm hover:shadow"
          >
            Launch platform
          </Link>
        </div>
      </div>
    </header>
  );
}
