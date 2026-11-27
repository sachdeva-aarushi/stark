"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";

export function CloseSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  /* Mask-reveal: the headline clips from 0% width to 100% as the user scrolls in */
  const clipRight = useTransform(scrollYProgress, [0.1, 0.45], [100, 0]);

  return (
    <section
      id="close"
      ref={sectionRef}
      className="relative w-full py-32 sm:py-44 px-6 bg-white border-t border-ground/60 overflow-hidden"
    >
      {/* Background ghost word */}
      <div
        aria-hidden
        className="pointer-events-none select-none absolute inset-0 flex items-center justify-center"
      >
        <span className="font-serif italic text-[12vw] sm:text-[10vw] text-mist/50 tracking-tight whitespace-nowrap leading-none">
          launch.
        </span>
      </div>

      <div className="max-w-4xl mx-auto relative z-10 text-center flex flex-col items-center">
        {/* Eyebrow */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-paper border border-ground mb-8 shadow-xs">
          <span className="w-1.5 h-1.5 rounded-full bg-orange" />
          <span className="text-[11px] font-sans font-bold tracking-[0.1em] uppercase text-slate">
            GET STARTED
          </span>
        </div>

        {/* Masked headline */}
        <motion.div
          style={{ clipPath: useTransform(clipRight, (v) => `inset(0 ${v}% 0 0)`) }}
        >
          <h2 className="font-serif text-4xl sm:text-5xl md:text-7xl font-normal text-ink tracking-tight leading-[1.08] mb-6">
            Start building{" "}
            <span className="italic text-orange-deep">autonomous workflows</span>{" "}
            today.
          </h2>
        </motion.div>

        <p className="font-sans text-base sm:text-lg text-slate max-w-2xl leading-relaxed mb-10">
          Deploy your first agent workflow in minutes. No infrastructure to manage,
          no proprietary lock-in, and full human oversight from day one.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <a
            href="/dashboard"
            className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-ink text-white font-sans font-semibold text-sm hover:bg-slate-deep transition-colors shadow-lg hover:shadow-xl"
          >
            Launch STARK Platform
            <span aria-hidden className="ml-1">→</span>
          </a>
          <a
            href="#platform"
            className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full border border-ground text-slate font-sans font-semibold text-sm hover:border-slate hover:text-ink transition-colors"
          >
            Explore the platform
          </a>
        </div>
      </div>
    </section>
  );
}
