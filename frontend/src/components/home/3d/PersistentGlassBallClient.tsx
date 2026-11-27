"use client";

import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, MeshTransmissionMaterial } from "@react-three/drei";
import { useScroll, useTransform, useSpring, useMotionValue, useMotionValueEvent, motion } from "motion/react";
import type { MotionValue } from "motion/react";
import * as THREE from "three";

/* ─── Waypoints: each section drives position & scale ─── */
const WAYPOINTS = [
  // Hero: large, bottom-right
  { scrollRange: [0, 0.12], x: 68, y: 72, scale: 1.0 },
  // Problem: smaller, left side
  { scrollRange: [0.12, 0.22], x: 8, y: 55, scale: 0.6 },
  // Platform (drum): hidden / tiny
  { scrollRange: [0.22, 0.42], x: 50, y: 90, scale: 0.25 },
  // Process: peeks in from right
  { scrollRange: [0.42, 0.56], x: 88, y: 40, scale: 0.5 },
  // Studio: small accent, top-left
  { scrollRange: [0.56, 0.66], x: 6, y: 20, scale: 0.45 },
  // Why Stark: mid-right
  { scrollRange: [0.66, 0.76], x: 85, y: 60, scale: 0.55 },
  // Open Design: near center-left
  { scrollRange: [0.76, 0.86], x: 12, y: 50, scale: 0.5 },
  // Close: large, centered
  { scrollRange: [0.86, 1.0], x: 50, y: 60, scale: 0.9 },
] as const;

function GlassSphere() {
  const meshRef = useRef<THREE.Mesh>(null);
  const timeRef = useRef(0);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    timeRef.current += delta;

    // Gentle idle bounce
    meshRef.current.position.y = Math.sin(timeRef.current * 0.9) * 0.08;

    // Subtle squash & stretch
    const squash = 1 + Math.sin(timeRef.current * 1.2) * 0.02;
    meshRef.current.scale.set(1 / squash, squash, 1 / squash);
  });

  return (
    <Float speed={1.4} rotationIntensity={0.3} floatIntensity={0.4}>
      <mesh ref={meshRef}>
        <sphereGeometry args={[1, 64, 64]} />
        <MeshTransmissionMaterial
          backside
          samples={6}
          thickness={0.4}
          chromaticAberration={0.15}
          anisotropy={0.2}
          distortion={0.1}
          distortionScale={0.2}
          temporalDistortion={0.1}
          ior={1.25}
          color="#CBD2D7"
          roughness={0.05}
          transmission={0.98}
        />
      </mesh>
    </Float>
  );
}

function PersistentGlassBallInner() {
  const { scrollYProgress } = useScroll();

  // Build interpolation arrays from waypoints
  const scrollInputs = useMemo(
    () => WAYPOINTS.map((wp) => wp.scrollRange[0]),
    []
  );
  const xOutputs = useMemo(() => WAYPOINTS.map((wp) => wp.x), []);
  const yOutputs = useMemo(() => WAYPOINTS.map((wp) => wp.y), []);
  const scaleOutputs = useMemo(() => WAYPOINTS.map((wp) => wp.scale), []);

  const rawX = useTransform(scrollYProgress, scrollInputs, xOutputs);
  const rawY = useTransform(scrollYProgress, scrollInputs, yOutputs);
  const rawScale = useTransform(scrollYProgress, scrollInputs, scaleOutputs);

  // Spring-smooth for organic motion — use intermediate MotionValues
  const springX = useMotionValue(68);
  const springY = useMotionValue(72);
  const springScale = useMotionValue(1.0);

  useMotionValueEvent(rawX, "change", (v) => springX.set(v));
  useMotionValueEvent(rawY, "change", (v) => springY.set(v));
  useMotionValueEvent(rawScale, "change", (v) => springScale.set(v));

  const x = useSpring(springX, { stiffness: 80, damping: 25 });
  const y = useSpring(springY, { stiffness: 80, damping: 25 });
  const scale = useSpring(springScale, { stiffness: 100, damping: 30 });

  return (
    <motion.div
      className="fixed z-30 pointer-events-none"
      style={{
        left: useTransform(x, (v) => `${v}vw`),
        top: useTransform(y, (v) => `${v}vh`),
        width: useTransform(scale, (v) => `${v * 160}px`),
        height: useTransform(scale, (v) => `${v * 160}px`),
        transform: "translate(-50%, -50%)",
      }}
      aria-hidden
    >
      <Canvas
        gl={{ antialias: true, alpha: true }}
        camera={{ position: [0, 0, 4], fov: 35 }}
        style={{ background: "transparent" }}
        dpr={[1, 1.5]}
      >
        <ambientLight intensity={0.6} />
        <directionalLight position={[5, 5, 5]} intensity={0.8} />
        <directionalLight position={[-3, -2, 4]} intensity={0.3} color="#F8A26B" />
        <GlassSphere />
      </Canvas>
    </motion.div>
  );
}

export function PersistentGlassBall() {
  return <PersistentGlassBallInner />;
}
