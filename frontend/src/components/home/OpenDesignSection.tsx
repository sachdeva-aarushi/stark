"use client";

import { motion } from "motion/react";

interface McpPlate {
  name: string;
  category: string;
  detail: string;
  angle: number; // orbital angle in degrees
  radius: number; // distance from center in px
}

const MCP_PLATES: McpPlate[] = [
  {
    name: "PostgreSQL & pgvector",
    category: "Database Server",
    detail: "Strictly scoped read/write queries with parameter validation",
    angle: 0,
    radius: 220,
  },
  {
    name: "Docker Code Sandbox",
    category: "Compute Server",
    detail: "Isolated Python & Node execution with ephemeral RAM limits",
    angle: 60,
    radius: 230,
  },
  {
    name: "GitHub & Version Control",
    category: "Developer Server",
    detail: "Branch creation, audited commit diffs, and pull request gating",
    angle: 120,
    radius: 220,
  },
  {
    name: "Enterprise File Store",
    category: "Storage Server",
    detail: "Signed S3 & Supabase document retrieval with chunk validation",
    angle: 180,
    radius: 230,
  },
  {
    name: "Slack & Email Gatekeeper",
    category: "Notification Server",
    detail: "Interactive human sign-off prompts with callback webhooks",
    angle: 240,
    radius: 220,
  },
  {
    name: "Custom Internal APIs",
    category: "Protocol Client",
    detail: "Standard JSON-RPC 2.0 schema over SSE or secure stdio",
    angle: 300,
    radius: 230,
  },
];

export function OpenDesignSection() {
  return (
    <section id="open" className="relative w-full py-28 sm:py-36 px-6 bg-paper border-t border-ground/60 overflow-hidden">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="max-w-3xl mb-16 sm:mb-20 text-center sm:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-ground mb-4 shadow-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-orange" />
            <span className="text-[11px] font-sans font-bold tracking-[0.1em] uppercase text-slate">
              EXTENSIBLE PROTOCOL • MODEL CONTEXT PROTOCOL
            </span>
          </div>

          <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl font-normal text-ink tracking-tight leading-[1.1] mb-5">
            Pluggable tools.{" "}
            <span className="italic text-orange-deep">Zero proprietary bridges</span>.
          </h2>

          <p className="font-sans text-base sm:text-lg text-slate max-w-2xl leading-relaxed">
            Connect any internal data source, external service, or custom sandbox
            using the open Model Context Protocol standard.
          </p>
        </div>

        {/* Orbiting Plates Display */}
        <div className="relative w-full min-h-[520px] rounded-slab-lg bg-white border border-[#D5DBE0] shadow-slab p-8 sm:p-12 flex items-center justify-center overflow-hidden">
          {/* Subtle concentric orbit rings in background */}
          <div className="absolute w-[440px] h-[440px] rounded-full border border-ground/60 pointer-events-none" />
          <div className="absolute w-[680px] h-[680px] rounded-full border border-ground/40 pointer-events-none" />

          {/* Central Runtime Kernel Hub */}
          <div className="relative z-20 rounded-2xl p-6 bg-slate-deep text-white border border-slate shadow-2xl text-center max-w-xs flex flex-col items-center">
            <span className="w-2.5 h-2.5 rounded-full bg-orange animate-ping mb-3" />
            <span className="text-[10px] font-mono tracking-widest uppercase text-steel block mb-1">
              CORE RUNTIME
            </span>
            <h4 className="font-serif text-xl font-normal text-white mb-2">
              STARK Kernel
            </h4>
            <p className="text-xs font-sans text-silver leading-relaxed">
              Standardized MCP Client coordinating secure tool calls across all active agents.
            </p>
          </div>

          {/* Desktop Orbiting Plates (Grid on mobile, circular layout on md+) */}
          <div className="hidden lg:block absolute inset-0 pointer-events-none">
            {MCP_PLATES.map((plate) => {
              // Calculate radial position
              const rad = (plate.angle * Math.PI) / 180;
              // Center coordinates: 50% left, 50% top
              const xOffset = Math.cos(rad) * plate.radius * 1.5;
              const yOffset = Math.sin(rad) * plate.radius * 0.9;

              return (
                <div
                  key={plate.name}
                  style={{
                    position: "absolute",
                    left: `calc(50% + ${xOffset}px)`,
                    top: `calc(50% + ${yOffset}px)`,
                    transform: "translate(-50%, -50%)",
                  }}
                  className="pointer-events-auto rounded-xl p-4 bg-gradient-to-b from-white to-paper border border-[#D5DBE0] shadow-md hover:shadow-xl transition-all duration-300 w-56 group cursor-default"
                >
                  <span className="text-[9px] font-mono uppercase tracking-wider text-steel block mb-1">
                    {plate.category}
                  </span>
                  <h5 className="font-sans text-xs font-bold text-ink mb-1 group-hover:text-orange transition-colors">
                    {plate.name}
                  </h5>
                  <p className="text-[10px] font-sans text-slate leading-tight">
                    {plate.detail}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Mobile Grid Layout */}
          <div className="lg:hidden mt-10 grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
            {MCP_PLATES.map((plate) => (
              <div
                key={plate.name}
                className="rounded-xl p-4 bg-paper border border-ground text-left"
              >
                <span className="text-[9px] font-mono uppercase text-steel block mb-1">
                  {plate.category}
                </span>
                <h5 className="font-sans text-xs font-bold text-ink mb-1">
                  {plate.name}
                </h5>
                <p className="text-[11px] font-sans text-slate leading-snug">
                  {plate.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
