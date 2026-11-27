"use client";

import { useRef, useState } from "react";
import { motion } from "motion/react";

interface ProblemItem {
  id: string;
  number: string;
  tag: string;
  title: string;
  description: string;
  impact: string;
  bgClass: string;
  textClass: string;
  initialX: number;
  initialY: number;
  initialRotate: number;
}

const PROBLEMS: ProblemItem[] = [
  {
    id: "p1",
    number: "01",
    tag: "Execution Hazard",
    title: "Unbounded Model Loops",
    description:
      "Agents running without formal graph checkpoints loop indefinitely when tools return ambiguous data, exhausting tokens without converging.",
    impact: "Uncontrolled token spend and runaway hanging processes",
    bgClass: "bg-ink text-white border-slate/60 shadow-2xl",
    textClass: "text-white",
    initialX: -260,
    initialY: -80,
    initialRotate: -10,
  },
  {
    id: "p2",
    number: "02",
    tag: "Security Breach",
    title: "Unsandboxed Tool Calls",
    description:
      "Dispatching raw database mutations or API calls without isolated containers or parameter filters risks production schema corruption.",
    impact: "Permanent data mutation without audit trails",
    bgClass: "bg-gradient-to-b from-white to-paper text-slate-deep border-border shadow-slab",
    textClass: "text-ink",
    initialX: 250,
    initialY: -90,
    initialRotate: 12,
  },
  {
    id: "p3",
    number: "03",
    tag: "Observability Void",
    title: "Silent Black Boxes",
    description:
      "Monolithic agent scripts log unstructured text stdout, making forensic state inspection and retrospective debugging practically impossible.",
    impact: "Zero forensic history during critical incidents",
    bgClass: "bg-slate-deep text-white border-slate/80 shadow-xl",
    textClass: "text-white",
    initialX: -280,
    initialY: 90,
    initialRotate: 7,
  },
  {
    id: "p4",
    number: "04",
    tag: "Context Degradation",
    title: "Leaky Context Windows",
    description:
      "Stuffing raw credentials, full database schemas, and unparsed error stacks into subsequent turns induces cognitive drift and hallucinations.",
    impact: "Cascading hallucinations across downstream turns",
    bgClass: "bg-gradient-to-b from-white via-white to-mist text-slate-deep border-border shadow-slab",
    textClass: "text-ink",
    initialX: 260,
    initialY: 85,
    initialRotate: -8,
  },
  {
    id: "p5",
    number: "05",
    tag: "Governance Gap",
    title: "Ungoverned Commits",
    description:
      "Autonomous systems executing high-stakes decisions without deterministic human review gates risk shipping unauthorized changes.",
    impact: "High-value enterprise operations committing blindly",
    bgClass: "bg-ink text-white border-orange/40 shadow-2xl ring-1 ring-orange/30",
    textClass: "text-white",
    initialX: 0,
    initialY: 0,
    initialRotate: 1,
  },
];

function FloatingDraggableCard({
  problem,
  containerRef,
}: {
  problem: ProblemItem;
  containerRef: React.RefObject<HTMLDivElement>;
}) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      drag
      dragConstraints={containerRef}
      dragElastic={0.2}
      whileDrag={{ scale: 1.06, zIndex: 50, cursor: "grabbing" }}
      whileHover={{ scale: 1.02, zIndex: 40 }}
      initial={{
        x: problem.initialX,
        y: problem.initialY,
        rotate: problem.initialRotate,
        opacity: 0,
      }}
      whileInView={{
        x: problem.initialX,
        y: problem.initialY,
        rotate: problem.initialRotate,
        opacity: 1,
      }}
      viewport={{ once: true }}
      transition={{
        type: "spring",
        stiffness: 120,
        damping: 18,
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`absolute w-[290px] sm:w-[330px] rounded-slab p-6 sm:p-7 border cursor-grab select-none transition-shadow ${problem.bgClass}`}
      style={{
        touchAction: "none",
      }}
    >
      {/* Top Header */}
      <div className="flex items-center justify-between mb-4">
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold tracking-wider uppercase ${
            problem.bgClass.includes("bg-ink") || problem.bgClass.includes("bg-slate-deep")
              ? "bg-white/10 text-orange-light border border-white/15"
              : "bg-mist text-slate-deep border border-ground"
          }`}
        >
          {problem.tag}
        </span>
        <span className="font-serif text-2xl font-bold opacity-40">
          {problem.number}
        </span>
      </div>

      {/* Title */}
      <h3 className={`font-serif text-xl font-normal mb-2 tracking-tight ${problem.textClass}`}>
        {problem.title}
      </h3>

      {/* Description */}
      <p
        className={`font-sans text-xs leading-relaxed mb-5 ${
          problem.bgClass.includes("bg-ink") || problem.bgClass.includes("bg-slate-deep")
            ? "text-silver"
            : "text-slate"
        }`}
      >
        {problem.description}
      </p>

      {/* Impact indicator */}
      <div
        className={`border-t pt-3 flex items-start gap-1.5 text-xs font-sans ${
          problem.bgClass.includes("bg-ink") || problem.bgClass.includes("bg-slate-deep")
            ? "border-white/15 text-white/90"
            : "border-ground/80 text-slate-deep"
        }`}
      >
        <span className="text-orange font-bold text-sm leading-none">&times;</span>
        <span className="text-[11px] font-medium leading-snug">{problem.impact}</span>
      </div>

      {/* Subtle drag hint */}
      <div className="mt-3 flex items-center justify-between text-[9px] font-mono uppercase tracking-widest opacity-40">
        <span>HOLD & DRAG</span>
        <span>&bull; &bull; &bull;</span>
      </div>
    </motion.div>
  );
}

export function ProblemSection() {
  const containerRef = useRef<HTMLDivElement>(null);

  return (
    <section id="problem" className="relative w-full py-28 sm:py-36 px-6 bg-paper border-t border-ground/60 overflow-hidden">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="max-w-3xl mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-ground mb-4 shadow-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-orange" />
            <span className="text-[11px] font-sans font-bold tracking-[0.1em] uppercase text-slate">
              SCREEN RECORDING 1 • INTERACTIVE PHYSICS ARENA
            </span>
          </div>

          <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl font-normal text-ink tracking-tight leading-[1.1] mb-5">
            Why autonomous workflows{" "}
            <span className="italic text-orange-deep">break down</span> in production.
          </h2>

          <p className="font-sans text-base sm:text-lg text-slate max-w-2xl leading-relaxed">
            When probabilistic models collide with mission-critical infrastructure,
            unbounded loops, unverified mutations, and silent failures derail execution.
          </p>
        </div>

        {/* Interactive Physics Arena (Reference: Screen Recording 1 Matter.js Arena) */}
        <div
          ref={containerRef}
          className="relative w-full h-[620px] sm:h-[680px] rounded-slab-lg bg-ink border border-slate shadow-2xl p-6 sm:p-10 flex items-center justify-center overflow-hidden"
          style={{
            backgroundImage:
              "radial-gradient(ellipse at 50% 50%, rgba(35, 42, 53, 0.7) 0%, rgba(23, 28, 36, 1) 100%)",
          }}
        >
          {/* Subtle fine grid overlay in background */}
          <div
            className="absolute inset-0 pointer-events-none opacity-20"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(203, 210, 215, 0.2) 1px, transparent 1px), linear-gradient(to bottom, rgba(203, 210, 215, 0.2) 1px, transparent 1px)",
              backgroundSize: "32px 32px",
            }}
          />

          {/* Central subtle branding watermark */}
          <div className="pointer-events-none select-none text-center z-0">
            <span className="font-serif italic text-6xl sm:text-8xl text-white/[0.04] tracking-tight block">
              fragility.
            </span>
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-white/20 mt-2 block">
              Drag, toss, and inspect failure modes
            </span>
          </div>

          {/* Draggable, floating problem cards (Screen Recording 1) */}
          {PROBLEMS.map((problem) => (
            <FloatingDraggableCard
              key={problem.id}
              problem={problem}
              containerRef={containerRef}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
