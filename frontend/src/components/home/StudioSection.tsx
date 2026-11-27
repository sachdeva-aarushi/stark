"use client";

import { useRef, useState } from "react";
import { motion, useScroll, useTransform, useSpring } from "motion/react";

interface NodeItem {
  id: string;
  label: string;
  type: string;
  status: "success" | "active" | "queued";
  detail: string;
  payload: string;
}

const NODES: NodeItem[] = [
  {
    id: "trigger",
    label: "Trigger Ingestion",
    type: "HTTP Webhook",
    status: "success",
    detail: "Validated payload schema & idempotency key",
    payload: '{ "event": "order_dispute", "tenant": "enterprise" }',
  },
  {
    id: "rag",
    label: "Knowledge Retrieval",
    type: "Dual Index",
    status: "success",
    detail: "Retrieved grounded fact chunks with cosine distance",
    payload: '{ "chunks": 8, "model": "gemini-embedding-001" }',
  },
  {
    id: "reasoning",
    label: "Agent Reasoning",
    type: "Graph Cycle",
    status: "success",
    detail: "Formulated tool dispatch for financial reconciliation",
    payload: '{ "next_action": "query_postgres", "confidence": "high" }',
  },
  {
    id: "tool",
    label: "MCP Tool Call",
    type: "Sandboxed Exec",
    status: "active",
    detail: "Executed postgres_query inside container sandbox",
    payload: '{ "query": "SELECT * FROM ledger WHERE status=\'pending\'" }',
  },
  {
    id: "checkpoint",
    label: "Human Gatekeeper",
    type: "Approval Gate",
    status: "queued",
    detail: "Awaiting security lead confirmation on ledger commit",
    payload: '{ "approval_status": "pending_signature", "timeout": 300 }',
  },
];

export function StudioSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeStep, setActiveStep] = useState(3);
  const [activeTab, setActiveTab] = useState<"graph" | "inspector" | "replay">("graph");

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "center center"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 24,
    restDelta: 0.001,
  });

  // 3D flattening tilt
  const rotateX = useTransform(smoothProgress, [0, 1], ["20deg", "0deg"]);
  const scale = useTransform(smoothProgress, [0, 1], [0.94, 1]);
  const opacity = useTransform(smoothProgress, [0, 0.4, 1], [0.6, 0.95, 1]);

  return (
    <section
      id="studio"
      ref={containerRef}
      className="relative w-full py-28 sm:py-36 px-4 sm:px-6 bg-paper border-t border-ground/60 overflow-hidden"
    >
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="max-w-3xl mb-14 sm:mb-18 text-center sm:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-ground mb-4 shadow-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-orange" />
            <span className="text-[11px] font-sans font-bold tracking-[0.1em] uppercase text-slate">
              SCREEN RECORDING 4 • INTERACTIVE STUDIO SLAB
            </span>
          </div>

          <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl font-normal text-ink tracking-tight leading-[1.1] mb-5">
            Total visibility into{" "}
            <span className="italic text-orange-deep">every agent step</span>.
          </h2>

          <p className="font-sans text-base sm:text-lg text-slate max-w-2xl leading-relaxed">
            Inspect live graph state transitions, sandboxed tool payloads, and deterministic checkpoint replays in real time.
          </p>
        </div>

        {/* 3D Flattening Studio Stage (Reference: Screen Recording 4 Stadium Slab) */}
        <div className="w-full [perspective:1800px] flex items-center justify-center">
          <motion.div
            style={{
              rotateX,
              scale,
              opacity,
              transformStyle: "preserve-3d",
            }}
            className="w-full rounded-slab-lg bg-slate-deep border border-slate/60 shadow-2xl p-6 sm:p-8 md:p-10 text-white overflow-hidden relative"
          >
            {/* Top Bar with Window Dots & Tabs */}
            <div className="flex flex-wrap items-center justify-between pb-6 border-b border-white/10 gap-4">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-[#EF4444]" />
                  <div className="w-3 h-3 rounded-full bg-[#F59E0B]" />
                  <div className="w-3 h-3 rounded-full bg-[#10B981]" />
                </div>
                <span className="text-xs font-mono text-steel pl-2 border-l border-white/10">
                  SESSION: stk_enterprise_live
                </span>
              </div>

              {/* Interactive Tabs (Reference: Screen Recording 4) */}
              <div className="flex items-center gap-1 p-1 rounded-full bg-white/5 border border-white/10 text-xs font-mono">
                {(["graph", "inspector", "replay"] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-3 py-1 rounded-full uppercase tracking-wider transition-all ${
                      activeTab === tab
                        ? "bg-orange text-white shadow-xs font-bold"
                        : "text-steel hover:text-white"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3 text-xs font-mono">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  STATE: LIVE
                </span>
              </div>
            </div>

            {/* Main Studio Body: Split View (Interactive Node Timeline + Live State Inspector) */}
            <div className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: 5-Step Node Graph */}
              <div className="lg:col-span-7 space-y-3">
                <span className="text-[10px] font-mono uppercase tracking-widest text-steel block mb-2">
                  EXECUTION PIPELINE • SELECT STEP TO INSPECT
                </span>
                {NODES.map((node, idx) => (
                  <div
                    key={node.id}
                    onClick={() => setActiveStep(idx)}
                    className={`rounded-2xl p-4 border cursor-pointer transition-all duration-200 flex items-center justify-between gap-4 ${
                      activeStep === idx
                        ? "bg-white/15 border-orange shadow-lg ring-1 ring-orange/40"
                        : "bg-white/5 hover:bg-white/10 border-white/10"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center font-mono text-xs font-bold text-steel">
                        0{idx + 1}
                      </div>
                      <div>
                        <h4 className="font-serif text-sm sm:text-base font-normal text-white">
                          {node.label}
                        </h4>
                        <span className="text-[10px] font-mono text-orange-light block">
                          {node.type}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span
                        className={`text-[10px] font-mono uppercase px-2.5 py-0.5 rounded-full ${
                          node.status === "success"
                            ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                            : node.status === "active"
                            ? "bg-orange/20 text-orange-light border border-orange/40 animate-pulse"
                            : "bg-steel/20 text-steel border border-steel/30"
                        }`}
                      >
                        {node.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Right Column: Live Inspector Panel (Reference: Screen Recording 4 interactive calculator card) */}
              <div className="lg:col-span-5 rounded-2xl p-6 bg-white/5 border border-white/10 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-4">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-steel">
                      STEP 0{activeStep + 1} PAYLOAD INSPECTOR
                    </span>
                    <span className="text-[11px] font-mono text-orange-light font-bold">
                      {NODES[activeStep].type}
                    </span>
                  </div>

                  <h4 className="font-serif text-lg font-normal text-white mb-2">
                    {NODES[activeStep].label}
                  </h4>
                  <p className="text-xs font-sans text-silver leading-relaxed mb-4">
                    {NODES[activeStep].detail}
                  </p>

                  <div className="rounded-xl p-3 bg-ink/90 border border-white/10 font-mono text-xs text-emerald-400 overflow-x-auto mb-4">
                    <code>{NODES[activeStep].payload}</code>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs font-sans">
                  <span className="text-steel">DETERMINISTIC BOUNDS: OK</span>
                  <button className="px-3.5 py-1.5 rounded-full bg-orange hover:bg-orange-deep text-ink hover:text-white font-semibold transition-all shadow-xs">
                    Replay Step
                  </button>
                </div>
              </div>
            </div>

            {/* Bottom Forensic Event Stream */}
            <div className="pt-5 border-t border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs font-mono">
              <div className="flex items-center gap-2 text-steel">
                <span className="text-emerald-400">&gt;</span>
                <span>
                  [CHECKPOINT ACTIVE] Node {activeStep + 1} ({NODES[activeStep].label}) inspected. Zero state leakage detected.
                </span>
              </div>
              <span className="px-2.5 py-1 rounded bg-orange/20 text-orange-light border border-orange/30 text-[11px] font-bold">
                AUDITED RUNTIME
              </span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
