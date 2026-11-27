"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";

interface PillarCard {
  id: string;
  number: string;
  tag: string;
  title: string;
  subtitle: string;
  description: string;
  features: string[];
  gradientClass: string;
  buttonClass: string;
}

const PILLARS: PillarCard[] = [
  {
    id: "orchestration",
    number: "01",
    tag: "Core Runtime",
    title: "Stateful Graph Orchestration",
    subtitle: "Deterministic multi-agent execution loops with bounded iterations",
    description:
      "Coordinates multi-agent workflows through structured graph checkpoints, ensuring reproducible decisions, conditional routing, and automatic fallback paths.",
    features: [
      "Deterministic checkpoint persistence",
      "Dynamic multi-agent routing",
      "Guaranteed execution termination",
    ],
    gradientClass: "from-[#FFF6F0] via-white to-[#FDEEE4] border-orange/30 text-ink shadow-slab",
    buttonClass: "bg-ink text-white hover:bg-slate-deep",
  },
  {
    id: "sandbox",
    number: "02",
    tag: "Security Layer",
    title: "Hardened Process Isolation",
    subtitle: "Sandboxed environments for tool execution and external APIs",
    description:
      "Every tool invocation executes in an ephemeral container with strictly bounded memory and network allowances. Model context is strictly air-gapped.",
    features: [
      "Ephemeral process isolation",
      "Granular network allowances",
      "Automated credential shielding",
    ],
    gradientClass: "from-[#F0F4F8] via-white to-mist border-ground text-ink shadow-slab",
    buttonClass: "bg-slate-deep text-white hover:bg-ink",
  },
  {
    id: "knowledge",
    number: "03",
    tag: "Data Ingestion",
    title: "Grounded Knowledge Engine",
    subtitle: "High-density vector embeddings and structured semantic search",
    description:
      "Combines 768-dimensional Google Gemini embeddings with pgvector storage to deliver grounded retrieval with zero hallucination drift.",
    features: [
      "High-density vector embeddings",
      "Chunk deduplication & ranking",
      "Zero hallucinatory drift",
    ],
    gradientClass: "from-white via-paper to-mist border-ground text-ink shadow-slab",
    buttonClass: "bg-ink text-white hover:bg-slate-deep",
  },
  {
    id: "human",
    number: "04",
    tag: "Safety Checkpoints",
    title: "Human Gateway Verification",
    subtitle: "Interactive sign-off gates before irreversible operations",
    description:
      "High-risk database mutations pause workflow execution for explicit human approval. Workflows resume deterministically once reviewed.",
    features: [
      "Configurable risk thresholds",
      "Interactive diff inspections",
      "Audited review timelines",
    ],
    gradientClass: "from-[#FFF1E8] via-white to-[#FFE6D6] border-orange/40 text-ink shadow-slab",
    buttonClass: "bg-orange hover:bg-orange-deep text-ink hover:text-white",
  },
  {
    id: "observability",
    number: "05",
    tag: "Telemetry & Logs",
    title: "Forensic Observability & Traces",
    subtitle: "Step-level execution replays and token breakdown across all turns",
    description:
      "Inspect every prompt, tool payload, and model reasoning trace across all agents in real time. Point-in-time replays enable sub-second root cause diagnosis.",
    features: [
      "Real-time event streams",
      "Step-by-step state replays",
      "Token usage & execution traces",
    ],
    gradientClass: "from-slate-deep via-slate-deep to-ink border-slate/80 text-white shadow-2xl",
    buttonClass: "bg-white text-ink hover:bg-mist",
  },
  {
    id: "ecosystem",
    number: "06",
    tag: "Interoperability",
    title: "Open Model Context Protocol",
    subtitle: "Standards-compliant tool connectors with zero proprietary lock-in",
    description:
      "Connects internal enterprise databases, code sandboxes, and custom APIs through open Model Context Protocol standards without custom glue code.",
    features: [
      "Native MCP client integration",
      "Pluggable tool definitions",
      "Zero proprietary lock-in",
    ],
    gradientClass: "from-[#F3F6F9] via-white to-[#E8EEF3] border-ground text-ink shadow-slab",
    buttonClass: "bg-ink text-white hover:bg-slate-deep",
  },
];

export function PlatformSection() {
  const [activeIndex, setActiveIndex] = useState(2); // Start on 3rd card for balanced arc

  const handlePrev = () => {
    setActiveIndex((prev) => (prev > 0 ? prev - 1 : PILLARS.length - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev < PILLARS.length - 1 ? prev + 1 : 0));
  };

  return (
    <section
      id="platform"
      className="relative w-full py-28 sm:py-36 px-4 sm:px-6 bg-white overflow-hidden select-none border-t border-ground/60"
    >
      <div className="max-w-7xl mx-auto flex flex-col items-center">
        {/* Section Header */}
        <div className="max-w-3xl text-center mb-16 sm:mb-20">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-paper border border-ground mb-4 shadow-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-orange" />
            <span className="text-[11px] font-sans font-bold tracking-[0.1em] uppercase text-slate">
              SCREEN RECORDING 2 • ARC CAROUSEL RUNTIME
            </span>
          </div>

          <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl font-normal text-ink tracking-tight leading-[1.1] mb-5">
            The six pillars of{" "}
            <span className="italic text-orange-deep">autonomous operations</span>.
          </h2>

          <p className="font-sans text-base sm:text-lg text-slate max-w-2xl mx-auto leading-relaxed">
            Drag, click, or step through the curved arc carousel to inspect the architectural foundations of STARK.
          </p>
        </div>

        {/* ─── ARC CAROUSEL CONTAINER (Reference: Screen Recording 2) ─── */}
        <div className="relative w-full h-[540px] sm:h-[600px] flex items-center justify-center overflow-visible my-4">
          {/* Subtle curved arc baseline guide */}
          <div
            className="absolute bottom-10 w-[120%] max-w-[1100px] h-[340px] rounded-[100%] border-t border-ground/70 pointer-events-none"
            aria-hidden="true"
          />

          {/* Cards along the curved arc */}
          <div className="relative w-full max-w-[420px] h-[450px] sm:h-[480px] flex items-center justify-center">
            {PILLARS.map((pillar, idx) => {
              const offset = idx - activeIndex;
              const isActive = offset === 0;

              // Arc math matching Screen Recording 2
              // Horizontal displacement
              const xTranslation = offset * 250;
              // Arc curvature: parabolic lift/drop
              const yTranslation = Math.pow(offset, 2) * 22;
              // Angular rotation along arc
              const zRotation = offset * 11;
              // Perspective 3D yaw
              const yRotation = offset * -12;
              // Scale falloff
              const scale = Math.max(0.72, 1 - Math.abs(offset) * 0.1);
              // Z-index stacking
              const zIndex = 30 - Math.abs(offset) * 5;
              // Opacity
              const opacity = Math.max(0.3, 1 - Math.abs(offset) * 0.28);

              return (
                <motion.div
                  key={pillar.id}
                  onClick={() => setActiveIndex(idx)}
                  animate={{
                    x: xTranslation,
                    y: yTranslation,
                    rotateZ: zRotation,
                    rotateY: yRotation,
                    scale: scale,
                    opacity: opacity,
                  }}
                  transition={{
                    type: "spring",
                    stiffness: 240,
                    damping: 24,
                  }}
                  style={{
                    zIndex,
                    transformStyle: "preserve-3d",
                  }}
                  className={`absolute w-[280px] sm:w-[330px] h-[430px] sm:h-[450px] rounded-slab p-6 sm:p-7 bg-gradient-to-b border flex flex-col justify-between cursor-pointer group transition-shadow ${pillar.gradientClass}`}
                >
                  {/* Card Top Icon & Number */}
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      {/* Decorative star emblem from reference */}
                      <div className="w-8 h-8 rounded-full bg-white/80 border border-ground flex items-center justify-center shadow-xs">
                        <svg
                          className="w-4 h-4 text-orange"
                          viewBox="0 0 24 24"
                          fill="currentColor"
                        >
                          <path d="M12 2l2.4 6.6L21 9.5l-5.3 4.6 1.7 6.9L12 17.3 6.6 21l1.7-6.9L3 9.5l6.6-.9L12 2z" />
                        </svg>
                      </div>
                      <span className="font-serif text-3xl font-bold opacity-30">
                        {pillar.number}
                      </span>
                    </div>

                    <span className="text-[10px] font-mono uppercase tracking-wider text-steel block mb-1">
                      {pillar.tag}
                    </span>

                    <h3 className="font-serif text-xl sm:text-2xl font-normal mb-2 leading-tight">
                      {pillar.title}
                    </h3>

                    <p className="text-xs font-sans leading-relaxed opacity-80 mb-4 line-clamp-3">
                      {pillar.subtitle}
                    </p>
                  </div>

                  {/* Feature highlights */}
                  <div>
                    <div className="border-t border-ground/60 pt-3 mb-4 space-y-1.5">
                      {pillar.features.map((feat) => (
                        <div key={feat} className="flex items-center gap-2 text-xs font-sans">
                          <span className="w-1.5 h-1.5 rounded-full bg-orange flex-shrink-0" />
                          <span className="truncate">{feat}</span>
                        </div>
                      ))}
                    </div>

                    {/* Bottom Action Button (matching "READ MORE" button in reference) */}
                    <button
                      className={`w-full py-2.5 rounded-full text-xs font-sans font-semibold tracking-wide shadow-sm transition-all ${pillar.buttonClass}`}
                    >
                      READ MORE
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* ─── CONTROLS: PREV / NEXT ARROWS + PAGINATION DOTS ─── */}
        <div className="flex items-center gap-6 mt-8 z-30">
          <button
            onClick={handlePrev}
            className="w-10 h-10 rounded-full border border-ground bg-paper hover:bg-white text-slate hover:text-ink flex items-center justify-center transition-all shadow-xs active:scale-95"
            aria-label="Previous card in arc"
          >
            &larr;
          </button>

          {/* Dots */}
          <div className="flex items-center gap-2">
            {PILLARS.map((_, i) => (
              <button
                key={i}
                onClick={() => setActiveIndex(i)}
                className={`transition-all duration-300 rounded-full ${
                  i === activeIndex
                    ? "w-7 h-2 bg-orange"
                    : "w-2 h-2 bg-ground hover:bg-steel"
                }`}
                aria-label={`Jump to card ${i + 1}`}
              />
            ))}
          </div>

          <button
            onClick={handleNext}
            className="w-10 h-10 rounded-full border border-ground bg-paper hover:bg-white text-slate hover:text-ink flex items-center justify-center transition-all shadow-xs active:scale-95"
            aria-label="Next card in arc"
          >
            &rarr;
          </button>
        </div>
      </div>
    </section>
  );
}
