"use client";

import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Sparkles } from "@react-three/drei";

interface OrbitShardSpec {
  radius: number;
  speed: number;
  phase: number;
  inclination: number;
  yOffset: number;
  scale: [number, number, number];
  tumbleSpeed: [number, number, number];
  color: string;
}

function seededRand(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

/**
 * Additional homepage 3D animations:
 * 1. Orbiting faceted micro-crystal satellite shards on tilted orbital planes.
 * 2. Slow counter-rotating prismatic light-thread rings framing the cluster.
 * 3. Sweeping jewel-toned rim & accent lights for live specular shimmer.
 * 4. Multi-depth floating mineral starlight motes.
 */
export function HeroAmbientMotion({ reducedMotion = false }: { reducedMotion?: boolean }) {
  const orbitGroupRef = useRef<THREE.Group>(null);
  const shardRefs = useRef<(THREE.Mesh | null)[]>([]);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);
  const sweepLightARef = useRef<THREE.PointLight>(null);
  const sweepLightBRef = useRef<THREE.PointLight>(null);

  const shardSpecs = useMemo<OrbitShardSpec[]>(() => {
    const rand = seededRand(42);
    const palette = ["#F7C978", "#F472B6", "#C084FC", "#FFF7EA", "#7DD3FC"];
    return Array.from({ length: 20 }, (_, i) => ({
      radius: 1.38 + rand() * 0.95,
      speed: (0.14 + rand() * 0.18) * (i % 2 === 0 ? 1 : -1),
      phase: rand() * Math.PI * 2,
      inclination: (rand() - 0.5) * 0.85,
      yOffset: (rand() - 0.5) * 0.75,
      scale: [
        0.022 + rand() * 0.024,
        0.055 + rand() * 0.065,
        0.022 + rand() * 0.024,
      ],
      tumbleSpeed: [
        (rand() - 0.5) * 1.1,
        (rand() - 0.5) * 1.4,
        (rand() - 0.5) * 1.1,
      ],
      color: palette[i % palette.length],
    }));
  }, []);

  const shardGeo = useMemo(() => {
    const geo = new THREE.OctahedronGeometry(1, 0);
    geo.computeVertexNormals();
    return geo;
  }, []);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();

    // Subtle pointer parallax on the entire orbital field
    if (orbitGroupRef.current) {
      orbitGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        orbitGroupRef.current.rotation.x,
        state.pointer.y * 0.14,
        0.04
      );
      orbitGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        orbitGroupRef.current.rotation.y,
        state.pointer.x * 0.18,
        0.04
      );
    }

    // Orbiting micro-crystal satellites
    shardSpecs.forEach((spec, idx) => {
      const mesh = shardRefs.current[idx];
      if (!mesh) return;
      const angle = spec.phase + t * spec.speed;
      const breath = 1 + Math.sin(t * 0.7 + spec.phase) * 0.06;
      const r = spec.radius * breath;
      const x = Math.cos(angle) * r;
      const z = Math.sin(angle) * r;
      const y = spec.yOffset + Math.sin(angle) * Math.sin(spec.inclination) * r * 0.65;
      mesh.position.set(x, y, z);
      mesh.rotation.x += delta * spec.tumbleSpeed[0];
      mesh.rotation.y += delta * spec.tumbleSpeed[1];
      mesh.rotation.z += delta * spec.tumbleSpeed[2];
    });

    // Counter-rotating delicate prism halo rings
    if (ringARef.current) {
      ringARef.current.rotation.z += delta * 0.09;
      ringARef.current.rotation.x = Math.PI * 0.38 + Math.sin(t * 0.35) * 0.08;
    }
    if (ringBRef.current) {
      ringBRef.current.rotation.z -= delta * 0.07;
      ringBRef.current.rotation.y = Math.PI * 0.18 + Math.cos(t * 0.3) * 0.1;
    }

    // Sweeping jewel-toned lights to catch crystal facets dynamically
    if (sweepLightARef.current) {
      sweepLightARef.current.position.set(
        Math.cos(t * 0.45) * 3.4,
        1.5 + Math.sin(t * 0.6) * 0.8,
        Math.sin(t * 0.45) * 3.4
      );
    }
    if (sweepLightBRef.current) {
      sweepLightBRef.current.position.set(
        Math.cos(-t * 0.38 + Math.PI) * 3.2,
        -0.8 + Math.cos(t * 0.5) * 0.7,
        Math.sin(-t * 0.38 + Math.PI) * 3.2
      );
    }
  });

  return (
    <>
      {/* Dynamic Jewel-Toned Sweeping Lights */}
      <pointLight
        ref={sweepLightARef}
        intensity={14}
        distance={11}
        color="#F7C978"
      />
      <pointLight
        ref={sweepLightBRef}
        intensity={16}
        distance={12}
        color="#C084FC"
      />
      <pointLight position={[-2.8, 1.8, 1.5]} intensity={10} distance={10} color="#F472B6" />

      <group ref={orbitGroupRef}>
        {/* Orbiting Faceted Micro-Crystal Satellites */}
        {shardSpecs.map((spec, idx) => (
          <mesh
            key={idx}
            ref={(el) => {
              shardRefs.current[idx] = el;
            }}
            geometry={shardGeo}
            scale={spec.scale}
          >
            <meshPhysicalMaterial
              color={spec.color}
              emissive={spec.color}
              emissiveIntensity={0.22}
              roughness={0.05}
              metalness={0.05}
              clearcoat={1}
              clearcoatRoughness={0.04}
              iridescence={0.75}
              iridescenceIOR={1.42}
              transparent
              opacity={0.85}
            />
          </mesh>
        ))}

        {/* Fine Counter-Rotating Prismatic Halo Threads */}
        <mesh ref={ringARef} rotation={[Math.PI * 0.38, 0.25, 0]}>
          <torusGeometry args={[1.68, 0.0045, 12, 128]} />
          <meshBasicMaterial color="#F7C978" transparent opacity={0.26} />
        </mesh>

        <mesh ref={ringBRef} rotation={[-Math.PI * 0.32, 0.18, 0.4]}>
          <torusGeometry args={[1.95, 0.004, 12, 128]} />
          <meshBasicMaterial color="#C084FC" transparent opacity={0.22} />
        </mesh>

        {/* Multi-Depth Floating Mineral Dust */}
        <Sparkles
          count={48}
          scale={[5.2, 3.8, 3.6]}
          size={1.6}
          speed={reducedMotion ? 0 : 0.28}
          opacity={0.55}
          color="#F7C978"
        />
        <Sparkles
          count={36}
          scale={[4.8, 3.6, 3.4]}
          size={1.4}
          speed={reducedMotion ? 0 : 0.22}
          opacity={0.45}
          color="#E879F9"
        />
      </group>
    </>
  );
}
