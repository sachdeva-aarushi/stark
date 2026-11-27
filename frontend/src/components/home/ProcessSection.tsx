"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, useSpring } from "motion/react";

interface Stage {
  number: string;
  tag: string;
  title: string;
  subtitle: string;
  description: string;
  meta: string;
  rotateDeg: number;
  isAccent?: boolean;
}

const STAGES: Stage[] = [
  {
    number: "1",
    tag: "Stage 01 • Intake",
    title: "Graph Compilation",
    subtitle: "Trigger validation and deterministic path planning",
    description:
      "Ingests unstructured triggers, parses operational bounds, and compiles a stateful execution graph with explicit checkpoints and termination bounds.",
    meta: "INITIALIZATION RUNTIME",
    rotateDeg: -3,
  },
  {
    number: "2",
    tag: "Stage 02 • Grounding",
    title: "Context Retrieval & Filtering",
    subtitle: "High-density embeddings and ranked fact injection",
    description:
      "Queries high-density vector representations and structured metadata. Injects verified document chunks into runtime state while discarding irrelevant conversational drift.",
    meta: "DUAL-INDEX RETRIEVAL",
    rotateDeg: 2,
  },
  {
    number: "3",
    tag: "Stage 03 • Execution",
    title: "Multi-Agent Reasoning & Tools",
    subtitle: "Coordinated agent loops within hardened sandboxes",
    description:
      "Specialized agents invoke external APIs, execute ephemeral code, and query databases via standard protocols under strict resource and network boundaries.",
    meta: "SANDBOXED PROTOCOL",
    rotateDeg: -4,
  },
  {
    number: "4",
    tag: "Stage 04 • Governance",
    title: "Human Verification Checkpoint",
    subtitle: "Granular approval gates before irreversible mutations",
    description:
      "High-impact operations pause execution, issuing interactive diff previews to authorized team leads. Execution resumes deterministically upon approval.",
    meta: "SECURITY GATEWAY",
    rotateDeg: 3,
    isAccent: true, // Bold orange pitch-deck card matching reference
  },
  {
    number: "5",
    tag: "Stage 05 • Telemetry",
    title: "Terminal Execution & State Replay",
    subtitle: "Idempotent commit and complete execution history",
    description:
      "Mutations commit with full idempotency keys. The entire state trajectory, token costs, and forensic traces are immutably archived for post-incident auditability.",
    meta: "IMMUTABLE AUDIT LOG",
    rotateDeg: -1,
  },
];

function StackingCard({
  stage,
  index,
  total,
  progress,
}: {
  stage: Stage;
  index: number;
  total: number;
  progress: any;
}) {
  const step = 1 / total;
  const start = index * step;
  const end = (index + 1) * step;

  // Vertical sliding and stacking
  const y = useTransform(
    progress,
    [
      Math.max(0, start - step * 0.4),
      start,
      end,
      Math.min(1, end + step * 0.4),
    ],
    [
      index === 0 ? 0 : 220,
      0,
      -28 * (total - 1 - index),
      -36 * (total - 1 - index),
    ]
  );

  const scale = useTransform(
    progress,
    [
      Math.max(0, start - step * 0.4),
      start,
      end,
      Math.min(1, end + step * 0.4),
    ],
    [
      index === 0 ? 1 : 0.94,
      1,
      1 - (total - 1 - index) * 0.035,
      0.9,
    ]
  );

  const opacity = useTransform(
    progress,
    [Math.max(0, start - step * 0.25), start],
    [index === 0 ? 1 : 0, 1]
  );

  return (
    <motion.div
      style={{
        y,
        scale,
        opacity,
        rotate: stage.rotateDeg,
        zIndex: index + 10,
        transformStyle: "preserve-3d",
      }}
      className={`absolute w-full max-w-2xl rounded-slab p-8 sm:p-10 shadow-slab transition-all duration-150 border ${
        stage.isAccent
          ? "bg-[#D9531A] text-white border-orange shadow-2xl"
          : "bg-white text-slate-deep border-[#D5DBE0]"
      }`}
    >
      {/* Top Header with giant reference number */}
      <div className="flex items-start justify-between mb-4">
        <span
          className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-mono font-bold tracking-wider uppercase ${
            stage.isAccent
              ? "bg-white/20 text-white border border-white/30"
              : "bg-mist text-slate-deep border border-ground"
          }`}
        >
          {stage.tag}
        </span>
        {/* Giant Number matching Pitch Deck reference */}
        <span
          className={`font-sans font-black text-6xl sm:text-7xl leading-none select-none ${
            stage.isAccent ? "text-white/90" : "text-silver/70"
          }`}
        >
          {stage.number}
        </span>
      </div>

      {/* Title & Subtitle */}
      <h3
        className={`font-serif text-2xl sm:text-3xl md:text-4xl font-normal tracking-tight mb-2 ${
          stage.isAccent ? "text-white" : "text-ink"
        }`}
      >
        {stage.title}
      </h3>

      <p
        className={`text-xs sm:text-sm font-sans font-semibold mb-5 leading-snug ${
          stage.isAccent ? "text-orange-light" : "text-orange-deep"
        }`}
      >
        {stage.subtitle}
      </p>

      {/* Description */}
      <p
        className={`font-sans text-xs sm:text-sm leading-relaxed mb-6 font-normal ${
          stage.isAccent ? "text-white/90" : "text-slate"
        }`}
      >
        {stage.description}
      </p>

      {/* Bottom Metadata */}
      <div
        className={`border-t pt-4 flex items-center justify-between text-[11px] font-mono tracking-widest uppercase ${
          stage.isAccent
            ? "border-white/20 text-white/70"
            : "border-ground/80 text-steel"
        }`}
      >
        <span>{stage.meta}</span>
        <span className="font-sans font-semibold">STAGE 0{stage.number} OF 05</span>
      </div>
    </motion.div>
  );
}

export function ProcessSection() {
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 24,
    restDelta: 0.001,
  });

  return (
    <section
      id="process"
      ref={containerRef}
      className="relative w-full h-[360vh] bg-paper border-t border-ground/60"
    >
      {/* Sticky Deck Frame */}
      <div className="sticky top-0 h-screen w-full flex flex-col justify-between pt-20 pb-12 px-6 overflow-hidden select-none">
        {/* Section Header */}
        <div className="relative z-30 max-w-3xl mx-auto text-center flex flex-col items-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-ground mb-3 shadow-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-orange" />
            <span className="text-[11px] font-sans font-bold tracking-[0.1em] uppercase text-slate">
              DESIGN REFERENCE • TILTING STACK DECK
            </span>
          </div>

          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-normal text-ink tracking-tight mb-2">
            How STARK coordinates{" "}
            <span className="italic text-orange-deep">autonomous execution</span>.
          </h2>
          <p className="font-sans text-xs sm:text-sm text-steel max-w-xl">
            Scroll to observe the step-by-step lifecycle stacked deterministically on the runtime.
          </p>
        </div>

        {/* Stacking Cards Stage */}
        <div className="relative z-20 w-full flex-1 flex items-center justify-center [perspective:1400px]">
          <div className="relative w-full max-w-2xl h-[400px] sm:h-[430px] flex items-center justify-center">
            {STAGES.map((stage, idx) => (
              <StackingCard
                key={stage.number}
                stage={stage}
                index={idx}
                total={STAGES.length}
                progress={smoothProgress}
              />
            ))}
          </div>
        </div>

        {/* Progress Timeline Indicator */}
        <div className="relative z-30 max-w-xs mx-auto w-full flex items-center justify-between text-xs font-mono text-steel">
          <span>01 / INTAKE</span>
          <div className="flex-1 mx-4 h-1 bg-ground rounded-full overflow-hidden">
            <motion.div
              style={{ scaleX: smoothProgress, transformOrigin: "left" }}
              className="h-full bg-orange"
            />
          </div>
          <span>05 / ARCHIVE</span>
        </div>
      </div>
    </section>
  );
}
