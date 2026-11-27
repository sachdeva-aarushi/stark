"use client";

import dynamic from "next/dynamic";

const DynamicHeroGradientClient = dynamic(
  () => import("./HeroGradientClient"),
  {
    ssr: false,
    loading: () => (
      <div className="absolute inset-0 bg-gradient-to-b from-paper via-mist to-white pointer-events-none" />
    ),
  }
);

export function HeroGradient() {
  return <DynamicHeroGradientClient />;
}
