"use client";

import { useRef, useState, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Float, ContactShadows, Environment } from "@react-three/drei";
import * as THREE from "three";

function RightSideOrangeGlassBall({
  mouse,
}: {
  mouse: React.MutableRefObject<{ x: number; y: number }>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const { viewport } = useThree();

  const isMobile = viewport.width < 5.0;
  // In the reference image, the ball sits on the ground on the right side
  const targetPosX = isMobile ? 0.6 : 1.85;
  const targetPosY = isMobile ? -0.35 : -0.68;
  const ballScale = isMobile ? 0.28 : 0.33;
  const shadowScale = isMobile ? 1.4 : 1.7;

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    // Smooth subtle mouse parallax
    const targetX = targetPosX + mouse.current.x * 0.12;
    const targetY = targetPosY + mouse.current.y * 0.08;

    groupRef.current.position.x = THREE.MathUtils.damp(
      groupRef.current.position.x,
      targetX,
      3,
      delta
    );
    groupRef.current.position.y = THREE.MathUtils.damp(
      groupRef.current.position.y,
      targetY + Math.sin(state.clock.elapsedTime * 1.0) * 0.015,
      3,
      delta
    );

    // Continuous slow rotation to catch highlights
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.4;
      meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.5) * 0.08;
    }
  });

  return (
    <group ref={groupRef} position={[targetPosX, targetPosY, 0.2]}>
      {/* Orange Glass Sphere on the right side, grounded like the reference image */}
      <Float speed={1.2} rotationIntensity={0.08} floatIntensity={0.08}>
        <mesh ref={meshRef} castShadow receiveShadow scale={ballScale}>
          <sphereGeometry args={[1, 64, 64]} />
          <meshPhysicalMaterial
            color="#F26B2A"
            emissive="#E05514"
            emissiveIntensity={0.32}
            roughness={0.04}
            metalness={0.02}
            transmission={0.86}
            thickness={1.6}
            ior={1.54}
            reflectivity={0.98}
            clearcoat={1.0}
            clearcoatRoughness={0.02}
            attenuationColor="#FFAA77"
            attenuationDistance={1.2}
          />
        </mesh>
      </Float>

      {/* Realistic contact floor shadow grounded directly beneath the sphere */}
      <ContactShadows
        position={[0, -ballScale - 0.02, 0]}
        opacity={0.85}
        scale={shadowScale}
        blur={1.4}
        far={1.5}
        color="#171C24"
      />
    </group>
  );
}

export default function HeroObjectClient() {
  const containerRef = useRef<HTMLDivElement>(null);
  const mouse = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isVisible, setIsVisible] = useState(true);

  // Mouse move listener for smooth parallax
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // Performance: Pause rendering when not visible or scrolled off
  useEffect(() => {
    const handleVisibilityChange = () => {
      setIsVisible(!document.hidden);
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting && !document.hidden);
      },
      { threshold: 0.05 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 w-full h-full pointer-events-none select-none z-10"
      aria-hidden="true"
    >
      <Canvas
        frameloop={isVisible ? "always" : "never"}
        camera={{ position: [0, 0, 4.4], fov: 38 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        style={{ pointerEvents: "none" }}
      >
        <ambientLight intensity={1.2} />
        <directionalLight position={[6, 8, 6]} intensity={2.2} color="#FFFFFF" />
        <directionalLight position={[-6, -2, -3]} intensity={0.8} color="#CBD2D7" />
        <pointLight position={[2, 1, 3]} intensity={1.6} color="#FFBA88" />
        <pointLight position={[3, -1, 2]} intensity={1.5} color="#F26B2A" />
        <pointLight position={[1, 0, 2]} intensity={1.0} color="#FFFFFF" />

        <Environment preset="studio" />
        <RightSideOrangeGlassBall mouse={mouse} />
      </Canvas>
    </div>
  );
}
