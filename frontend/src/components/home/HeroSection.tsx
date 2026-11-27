"use client";

import Link from "next/link";
import { HeroGradient } from "./3d/HeroGradient";
import { HeroObject } from "./3d/HeroObject";

export function HeroSection() {
  return (
    <section className="relative w-full min-h-screen flex flex-col justify-between pt-24 pb-8 sm:pb-10 px-6 sm:px-10 lg:px-16 overflow-hidden bg-[#CBD2D7] max-w-[100vw] select-none">
      {/* 1. Grainy 3D ShaderGradient Animated Background (covers full width: left, center, right) */}
      <HeroGradient />

      {/* Fine-grain tactile film overlay across the entire canvas */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.22] mix-blend-overlay z-0"
        style={{
          backgroundImage:
            "radial-gradient(rgba(23, 28, 36, 0.5) 1px, transparent 1px)",
          backgroundSize: "16px 16px",
        }}
        aria-hidden="true"
      />

      {/* 2. Giant Background Wordmark: "stark." positioned higher up so it never collides with the bottom text */}
      <div
        className="absolute inset-x-0 top-[24%] sm:top-[16%] lg:top-[10%] flex items-center justify-center pointer-events-none select-none z-[5] overflow-hidden"
        aria-hidden="true"
      >
        <span
          className="font-sans font-black text-[27vw] sm:text-[25vw] tracking-tighter leading-none select-none text-white"
          style={{
            textShadow:
              "0 2px 12px rgba(23, 28, 36, 0.18), 0 0 50px rgba(255, 255, 255, 0.95)",
          }}
        >
          stark<span className="text-white">.</span>
        </span>
      </div>

      {/* 3. 3D Translucent Orange Glass Ball grounded on the right side over the whitish floor accent */}
      <HeroObject />

      {/* TOP CONTENT ROW (High contrast against the rich silver-grey grain) */}
      <div className="relative z-20 w-full flex flex-col sm:flex-row items-start justify-between gap-8 pt-2 sm:pt-4">
        {/* Top-Left: Decorative Pin Indicator + "orchestrate with" */}
        <div className="flex items-start gap-3.5">
          <div className="flex flex-col items-center">
            <span className="w-3.5 h-3.5 rounded-full border-2 border-white bg-white/90 shadow-md" />
            <span className="w-[1.5px] h-14 bg-gradient-to-b from-white/90 to-white/20" />
          </div>
          <div className="pt-7">
            <span className="block text-xl sm:text-2xl font-sans font-normal text-white tracking-tight leading-none drop-shadow-sm">
              orchestrate
            </span>
            <span className="block text-xl sm:text-2xl font-sans font-light text-white/80 tracking-tight leading-none mt-1 drop-shadow-sm">
              with
            </span>
          </div>
        </div>

        {/* Top-Right: Editorial Eyebrow + Subtext + Arrow */}
        <div className="max-w-xs text-left sm:text-left">
          <h3 className="font-sans font-bold text-[11px] sm:text-xs uppercase tracking-[0.14em] text-white drop-shadow-sm mb-2">
            AGENTIC ORCHESTRATION.
          </h3>
          <p className="hidden sm:block font-sans text-xs text-white/85 leading-relaxed mb-3 drop-shadow-sm">
            A single runtime coordinating multi-agent systems, sandboxed tool
            calls, and human gatekeepers with total operational certainty.
          </p>
          <a
            href="#platform"
            className="hidden sm:inline-flex items-center gap-2 group text-white hover:text-orange transition-colors"
            aria-label="Explore platform architecture"
          >
            <span className="w-8 h-[1.5px] bg-white group-hover:bg-orange transition-colors shadow-xs" />
            <span className="text-base font-sans font-light leading-none">&rarr;</span>
          </a>
        </div>
      </div>

      {/* BOTTOM CONTENT ROW (Positioned comfortably below stark on the clean whitish floor accent) */}
      <div className="relative z-20 w-full flex flex-col lg:flex-row items-start lg:items-end justify-between gap-8 mt-auto pt-28 sm:pt-40 pb-2 sm:pb-4">
        {/* Bottom-Left: Main Headline + Subtitle + Action Buttons */}
        <div className="max-w-xl">
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-normal text-ink tracking-tight leading-[1.12] mb-3">
            Don&apos;t just ask AI.{" "}
            <span className="italic font-normal text-orange-deep">
              Put it to work.
            </span>
          </h1>

          <p className="font-sans text-xs sm:text-sm text-slate max-w-md leading-relaxed mb-6 font-normal">
            Stark coordinates AI agents, your documents and your tools in one
            workflow, and keeps people in charge of what ships.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/dashboard"
              className="px-6 py-2.5 rounded-full bg-ink hover:bg-slate-deep text-white font-sans text-xs font-semibold tracking-wide transition-all shadow-md hover:shadow-lg active:scale-98"
            >
              Launch STARK Platform
            </Link>
            <a
              href="#platform"
              className="px-5 py-2.5 rounded-full bg-white/80 hover:bg-white text-slate hover:text-ink border border-ground font-sans text-xs font-medium transition-all backdrop-blur-xs shadow-xs"
            >
              Explore architecture
            </a>
          </div>
        </div>

        {/* Bottom-Right: Attribution Tagline */}
        <div className="pb-1 text-left lg:text-right">
          <span className="text-xs font-sans text-steel italic">
            Architected for enterprise certainty
          </span>
        </div>
      </div>

      {/* Far-Right Floating Social Dock */}
      <div className="hidden lg:flex flex-col items-center gap-5 absolute right-6 bottom-16 z-20 text-steel">
        <a
          href="https://github.com/sachdeva-aarushi/stark"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-ink transition-colors"
          aria-label="GitHub"
        >
          <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fillRule="evenodd"
              d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
              clipRule="evenodd"
            />
          </svg>
        </a>
        <a href="#" className="hover:text-ink transition-colors" aria-label="X">
          <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
        </a>
        <a href="#" className="hover:text-ink transition-colors" aria-label="LinkedIn">
          <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
          </svg>
        </a>
      </div>
    </section>
  );
}
