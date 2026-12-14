"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useThree } from "@react-three/fiber";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CrystalModel } from "./CrystalModel";
import { StudioLighting } from "./StudioLighting";
import { CrystalAssemblyIntro } from "./CrystalAssemblyIntro";
import { HeroAmbientMotion } from "./HeroAmbientMotion";

gsap.registerPlugin(ScrollTrigger);

interface SceneRigProps {
  reducedMotion: boolean;
  triggerSelector: string;
}

function ScrollChoreographedRig({ reducedMotion, triggerSelector }: SceneRigProps) {
  const crystalGroupRef = useRef<THREE.Group>(null);
  const introGroupRef = useRef<THREE.Group>(null);
  const { camera, size } = useThree();

  useEffect(() => {
    if (reducedMotion || !crystalGroupRef.current) return;

    const isMobile = size.width < 768;
    const group = crystalGroupRef.current;

    const ctx = gsap.context(() => {
      // Initial hero pose
      gsap.set(group.position, {
        x: isMobile ? 0 : 0.8,
        y: isMobile ? 0.62 : 0.04,
        z: 0,
      });
      gsap.set(group.scale, {
        x: isMobile ? 0.4 : 0.8,
        y: isMobile ? 0.4 : 0.8,
        z: isMobile ? 0.4 : 0.8,
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: triggerSelector,
          start: "top top",
          end: "bottom bottom",
          scrub: 1.15,
        },
      });

      // Act 1 -> Act 2: Crystal glides across to left showcase position
      tl.to(
        group.position,
        {
          x: isMobile ? 0 : -1.1,
          y: isMobile ? 0.3 : 0.15,
          z: isMobile ? -0.35 : 0.15,
          ease: "power2.inOut",
          duration: 0.48,
        },
        0
      )
        .to(
          group.rotation,
          {
            y: Math.PI * 0.65,
            x: 0.08,
            ease: "none",
            duration: 0.55,
          },
          0
        )
        .to(
          group.scale,
          {
            x: isMobile ? 0.34 : 0.94,
            y: isMobile ? 0.34 : 0.94,
            z: isMobile ? 0.34 : 0.94,
            ease: "power2.inOut",
            duration: 0.48,
          },
          0
        )
        .to(
          camera.position,
          {
            x: isMobile ? 0 : -0.15,
            y: 0.42,
            z: isMobile ? 4.3 : 3.95,
            ease: "power2.inOut",
            duration: 0.48,
          },
          0
        )
        // Act 2 -> Act 3: Crystal sweeps back to center-stage for kinetic showcase spin
        .to(
          group.position,
          {
            x: 0,
            y: isMobile ? 0.18 : 0.02,
            z: isMobile ? -0.2 : 0.35,
            ease: "power2.inOut",
            duration: 0.45,
          },
          0.55
        )
        .to(
          group.rotation,
          {
            y: Math.PI * 1.65,
            x: -0.06,
            z: 0.06,
            ease: "power1.inOut",
            duration: 0.45,
          },
          0.55
        )
        .to(
          group.scale,
          {
            x: isMobile ? 0.48 : 0.9,
            y: isMobile ? 0.48 : 0.9,
            z: isMobile ? 0.48 : 0.9,
            ease: "power2.inOut",
            duration: 0.45,
          },
          0.55
        )
        .to(
          camera.position,
          {
            x: 0,
            y: 0.25,
            z: isMobile ? 4.1 : 3.55,
            ease: "power2.inOut",
            duration: 0.45,
          },
          0.55
        );
    });

    return () => ctx.revert();
  }, [camera, reducedMotion, size.width, triggerSelector]);

  return (
    <>
      <StudioLighting preset="atelier" />
      <HeroAmbientMotion reducedMotion={reducedMotion} />
      {/* Opening assembly: the crystal forms from scattered shards at the centre, then glides to its hero pose */}
      <group ref={introGroupRef}>
        <CrystalModel
          groupRef={crystalGroupRef}
          variant="clear"
          autoRotate={!reducedMotion}
          rotationSpeed={0.14}
          floatAmplitude={reducedMotion ? 0 : 0.06}
          interactiveTilt={!reducedMotion}
          reducedMotion={reducedMotion}
        />
        <CrystalAssemblyIntro
          crystalGroupRef={crystalGroupRef}
          introGroupRef={introGroupRef}
          enabled={!reducedMotion}
          // Assemble at the hero's own size, so after joining the crystal only glides (no shrink).
          centerPose={
            size.width < 768
              ? { x: 0, y: 0.15, scale: 0.4 }
              : { x: 0, y: 0.05, scale: 0.8 }
          }
        />
      </group>
    </>
  );
}

export default function HeroScrollScene({
  triggerSelector = "#hero-intro-band",
}: {
  triggerSelector?: string;
}) {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  return (
    <div className="w-full h-full pointer-events-none">
      <Canvas
        dpr={[1, 1.85]}
        camera={{ position: [0, 0.3, 3.65], fov: 38, near: 0.1, far: 50 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
          toneMapping: THREE.AgXToneMapping,
          toneMappingExposure: 1.08,
        }}
      >
        <Suspense fallback={null}>
          <ScrollChoreographedRig
            reducedMotion={reducedMotion}
            triggerSelector={triggerSelector}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}
