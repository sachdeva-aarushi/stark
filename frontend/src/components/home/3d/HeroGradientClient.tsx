"use client";

import { ShaderGradientCanvas, ShaderGradient } from "@shadergradient/react";

export const GRADIENT_SPEED = 0.03;

export default function HeroGradientClient() {
  return (
    <div className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden select-none">
      <ShaderGradientCanvas
        pixelDensity={1.2}
        pointerEvents="none"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          pointerEvents: "none",
        }}
      >
        <ShaderGradient
          control="props"
          type="plane"
          animate="on"
          uSpeed={GRADIENT_SPEED}
          uStrength={1.8}
          uDensity={1.3}
          uFrequency={5.5}
          uAmplitude={0}
          positionX={0}
          positionY={0}
          positionZ={0}
          rotationX={0}
          rotationY={0}
          rotationZ={0}
          color1="#CBD2D7"
          color2="#9AA5AF"
          color3="#B4BEC7"
          reflection={0.12}
          wireframe={false}
          grain="on"
          grainBlending={0.22}
          brightness={1.0}
          cAzimuthAngle={180}
          cPolarAngle={90}
          cDistance={3.0}
          cameraZoom={1}
          lightType="3d"
          envPreset="dawn"
        />
      </ShaderGradientCanvas>

      {/* Whitish floor accent rising smoothly up behind the bottom headline and orange ball */}
      <div className="absolute inset-x-0 bottom-0 h-64 sm:h-80 bg-gradient-to-t from-white via-white/80 to-transparent pointer-events-none z-0" />
    </div>
  );
}
