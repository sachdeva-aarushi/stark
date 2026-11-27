"use client";

import dynamic from "next/dynamic";

const DynamicHeroObjectClient = dynamic(() => import("./HeroObjectClient"), {
  ssr: false,
});

export function HeroObject() {
  return <DynamicHeroObjectClient />;
}
