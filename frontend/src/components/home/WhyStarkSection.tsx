"use client";

import { useState } from "react";
import { motion } from "motion/react";

interface FlipCardData {
  number: string;
  category: string;
  front: {
    badge: string;
    title: string;
    subtitle: string;
    points: string[];
  };
  back: {
    badge: string;
    title: string;
    subtitle: string;
    points: string[];
    benefit: string;
  };
}

const CARDS: FlipCardData[] = [
  {
    number: "01",
    category: "Architecture",
    front: {
      badge: "CONVENTIONAL AGENTS",
      title: "Fragile Prompt Chains",
      subtitle: "Unstructured prompt loops that fail in edge cases",
      points: [
        "Unbounded while-loops consuming tokens",
        "Implicit state transitions without rollback",
        "Zero recovery after transient tool errors",
      ],
    },
    back: {
      badge: "STARK RUNTIME",
      title: "Grounded State Graphs",
      subtitle: "Formally compiled graphs with guaranteed bounds",
      points: [
        "Deterministic graph checkpoints & routing",
        "Guaranteed bounded iteration limits",
        "Automatic fallback and recovery paths",
      ],
      benefit: "Eliminates infinite loops and unexpected runaway costs",
    },
  },
  {
    number: "02",
    category: "Security",
    front: {
      badge: "UNPROTECTED STACKS",
      title: "Leaky Context Windows",
      subtitle: "Passing unredacted database schemas into models",
      points: [
        "Raw credentials exposed to model memory",
        "Unchecked external API mutations",
        "Context bloat causing reasoning degradation",
      ],
    },
    back: {
      badge: "STARK RUNTIME",
      title: "Sandboxed Isolation",
      subtitle: "Strict air-gapped boundaries for tool invocations",
      points: [
        "Ephemeral containerized process isolation",
        "Granular token redacting & scoped keys",
        "Strict per-step context pruning",
      ],
      benefit: "Safeguards production data and shields critical credentials",
    },
  },
  {
    number: "03",
    category: "Observability",
    front: {
      badge: "BLACK BOX RUNTIMES",
      title: "Opaque Execution Dumps",
      subtitle: "Single stdout streams with no forensic depth",
      points: [
        "Missing timestamps between agent turns",
        "No historical state inspection or diffs",
        "Post-incident debugging takes hours",
      ],
    },
    back: {
      badge: "STARK RUNTIME",
      title: "Deterministic Replays",
      subtitle: "Step-level state persistence with full auditability",
      points: [
        "Immutable execution checkpoint archives",
        "Exact point-in-time state reproduction",
        "Sub-second forensic trace lookups",
      ],
      benefit: "Enables instant root-cause analysis across any historical run",
    },
  },
  {
    number: "04",
    category: "Integrations",
    front: {
      badge: "PROPRIETARY LOCK-IN",
      title: "Walled Gardens",
      subtitle: "Custom tool wrappers locked to single providers",
      points: [
        "Heavy rewrites when switching agent frameworks",
        "Brittle custom glue code for every database",
        "Vendor-controlled runtime constraints",
      ],
    },
    back: {
      badge: "STARK RUNTIME",
      title: "Open Protocol Native",
      subtitle: "Built around open Model Context Protocol standards",
      points: [
        "Plug-and-play MCP tool servers",
        "Reusable connectors across enterprise stacks",
        "Zero proprietary framework lock-in",
      ],
      benefit: "Freedom to connect any external database, API, or agent system",
    },
  },
];

function FlipCard({ card }: { card: FlipCardData }) {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <div
      onClick={() => setIsFlipped(!isFlipped)}
      onMouseEnter={() => setIsFlipped(true)}
      onMouseLeave={() => setIsFlipped(false)}
      className="relative w-full h-[380px] sm:h-[400px] [perspective:1400px] cursor-pointer group"
    >
      <motion.div
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        style={{ transformStyle: "preserve-3d" }}
        className="w-full h-full relative"
      >
        {/* FRONT FACE (Light architectural slab) */}
        <div
          style={{ backfaceVisibility: "hidden" }}
          className="absolute inset-0 rounded-slab p-7 sm:p-8 bg-gradient-to-b from-white via-white to-paper border border-[#D5DBE0] shadow-slab flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-mist text-[10px] font-mono font-bold tracking-wider uppercase text-slate">
                {card.front.badge}
              </span>
              <span className="font-serif text-3xl font-bold text-silver/60">
                {card.number}
              </span>
            </div>

            <h3 className="font-serif text-2xl font-normal text-ink mb-1.5">
              {card.front.title}
            </h3>

            <p className="text-xs font-sans text-steel mb-5 leading-snug">
              {card.front.subtitle}
            </p>

            <div className="space-y-2">
              {card.front.points.map((pt) => (
                <div
                  key={pt}
                  className="flex items-start gap-2 text-xs font-sans text-slate"
                >
                  <span className="text-steel font-bold leading-none mt-0.5">&times;</span>
                  <span>{pt}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-ground/80 pt-3 flex items-center justify-between text-xs font-sans text-steel">
            <span className="text-[10px] font-mono uppercase tracking-widest">
              FLIP TO INSPECT
            </span>
            <span className="text-orange font-semibold group-hover:translate-x-1 transition-transform">
              Compare &rarr;
            </span>
          </div>
        </div>

        {/* BACK FACE (Dark Slate Deep Slab with Orange Accents) */}
        <div
          style={{
            backfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
          }}
          className="absolute inset-0 rounded-slab p-7 sm:p-8 bg-slate-deep text-white border border-slate/60 shadow-2xl flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-orange/20 text-orange text-[10px] font-mono font-bold tracking-wider uppercase border border-orange/30">
                {card.back.badge}
              </span>
              <span className="font-serif text-3xl font-bold text-white/30">
                {card.number}
              </span>
            </div>

            <h3 className="font-serif text-2xl font-normal text-white mb-1.5">
              {card.back.title}
            </h3>

            <p className="text-xs font-sans text-orange-light mb-5 leading-snug">
              {card.back.subtitle}
            </p>

            <div className="space-y-2">
              {card.back.points.map((pt) => (
                <div
                  key={pt}
                  className="flex items-start gap-2 text-xs font-sans text-silver"
                >
                  <span className="text-orange font-bold leading-none mt-0.5">&check;</span>
                  <span>{pt}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-white/15 pt-3">
            <span className="text-[9px] font-mono uppercase tracking-widest text-steel block mb-1">
              THE STARK GUARANTEE
            </span>
            <p className="text-xs font-sans text-white font-medium leading-relaxed">
              {card.back.benefit}
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export function WhyStarkSection() {
  return (
    <section id="why" className="relative w-full py-28 sm:py-36 px-6 bg-white border-t border-ground/60">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="max-w-3xl mb-16 sm:mb-20">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-paper border border-ground mb-4 shadow-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-orange" />
            <span className="text-[11px] font-sans font-bold tracking-[0.1em] uppercase text-slate">
              ARCHITECTURAL ADVANTAGE
            </span>
          </div>

          <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl font-normal text-ink tracking-tight leading-[1.1] mb-5">
            Engineered for certainty, not{" "}
            <span className="italic text-orange-deep">probabilistic luck</span>.
          </h2>

          <p className="font-sans text-base sm:text-lg text-slate max-w-2xl leading-relaxed">
            Built from first principles to turn experimental autonomous models
            into dependable enterprise infrastructure.
          </p>
        </div>

        {/* 2x2 Grid of 3D Flipping Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 [perspective:1600px]">
          {CARDS.map((card) => (
            <FlipCard key={card.number} card={card} />
          ))}
        </div>
      </div>
    </section>
  );
}
