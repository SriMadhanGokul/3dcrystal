"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls, ContactShadows } from "@react-three/drei";
import {
  Maximize2,
  Minimize2,
  RotateCw,
  ZoomIn,
  ZoomOut,
  RefreshCw,
} from "lucide-react";
import { CrystalModel } from "./CrystalModel";
import { LightingPreset, StudioLighting } from "./StudioLighting";
import { CrystalShaderVariant } from "@/data/crystals";
import { cn } from "@/lib/utils";

interface InteractiveCrystalViewerProps {
  initialVariant?: CrystalShaderVariant;
  showVariantSwitcher?: boolean;
  className?: string;
  transparentBackground?: boolean;
  heightClass?: string;
}

const VARIANT_LABELS: Array<{ id: CrystalShaderVariant; label: string; swatch: string }> = [
  { id: "clear", label: "Clear Quartz", swatch: "#F4F1EC" },
  { id: "amethyst", label: "Amethyst", swatch: "#7D529E" },
  { id: "smoky", label: "Smoky Quartz", swatch: "#685549" },
  { id: "citrine", label: "Imperial Citrine", swatch: "#D6A14A" },
  { id: "rose", label: "Rose Quartz", swatch: "#E4BAB6" },
];

const CAMERA_FOV = 36;
const BASE_DISTANCE = 3.86; // distance of the default camera pose (1.9, 1.15, 3.1)
const CLUSTER_EXTENT = 2.45; // visible height/width needed to frame the cluster with margin

// Camera distance that keeps the whole cluster inside the frame for a given aspect ratio.
function fitDistance(aspect: number) {
  const tan = Math.tan(THREE.MathUtils.degToRad(CAMERA_FOV) / 2);
  const forHeight = CLUSTER_EXTENT / 2 / tan;
  const forWidth = (CLUSTER_EXTENT + 0.45) / 2 / tan / Math.max(aspect, 0.01); // extra side margin
  return THREE.MathUtils.clamp(Math.max(BASE_DISTANCE, forHeight, forWidth), 2.2, 6.2);
}

// Re-fits the camera distance whenever the canvas changes size (narrow/mobile containers).
function ViewportFit({
  controlsRef,
}: {
  controlsRef: React.RefObject<React.ComponentRef<typeof OrbitControls> | null>;
}) {
  const { size, camera } = useThree();
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    const aspect = size.width / Math.max(size.height, 1);
    const offset = camera.position.clone().sub(controls.target);
    offset.setLength(fitDistance(aspect));
    camera.position.copy(controls.target).add(offset);
    controls.update();
  }, [size.width, size.height, camera, controlsRef]);
  return null;
}

const LIGHTING_PRESETS: Array<{ id: LightingPreset; label: string }> = [
  { id: "atelier", label: "Atelier" },
  { id: "chiaroscuro", label: "Chiaroscuro" },
  { id: "daylight", label: "Gallery Light" },
];

export default function InteractiveCrystalViewer({
  initialVariant = "clear",
  showVariantSwitcher = true,
  className,
  transparentBackground = false,
  heightClass = "h-[460px] sm:h-[560px] lg:h-[640px]",
}: InteractiveCrystalViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<React.ComponentRef<typeof OrbitControls>>(null);

  const [variant, setVariant] = useState<CrystalShaderVariant>(initialVariant);
  const [lighting, setLighting] = useState<LightingPreset>("atelier");
  const [autoRotate, setAutoRotate] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    setVariant(initialVariant);
  }, [initialVariant]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  const handleZoom = (direction: "in" | "out") => {
    const controls = controlsRef.current;
    if (!controls) return;
    const camera = controls.object;
    const offset = camera.position.clone().sub(controls.target);
    const factor = direction === "in" ? 0.82 : 1.22;
    const nextLength = THREE.MathUtils.clamp(offset.length() * factor, 2.2, 6.2);
    offset.setLength(nextLength);
    camera.position.copy(controls.target).add(offset);
    controls.update();
  };

  const handleReset = () => {
    const controls = controlsRef.current;
    if (!controls) return;
    const camera = controls.object as THREE.PerspectiveCamera;
    controls.target.set(0, 0, 0);
    camera.position.set(1.9, 1.15, 3.1).setLength(fitDistance(camera.aspect));
    controls.update();
  };

  const toggleFullscreen = async () => {
    if (!containerRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await containerRef.current.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fullscreen gracefully ignored if unsupported
    }
  };

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative w-full overflow-hidden border border-gold/25 select-none",
        transparentBackground
          ? "bg-transparent"
          : "bg-[radial-gradient(circle_at_50%_42%,#E6E6E7_0%,#CFCFD0_62%,#B9B9BB_100%)]",
        isFullscreen ? "h-screen" : heightClass,
        className
      )}
    >
      {/* Top Bar: Interactive Hint & Lighting Mode */}
      <div className="absolute top-4 left-4 right-4 z-10 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
        <div className="pointer-events-auto inline-flex items-center gap-2 px-3 py-1.5 bg-charcoal/75 backdrop-blur-sm border border-gold/25 text-[10px] font-sans font-semibold uppercase tracking-[0.2em] text-ivory/90">
          <span className="w-1.5 h-1.5 bg-gold inline-block" />
          Drag to Rotate · Scroll to Zoom
        </div>

        <div className="pointer-events-auto flex items-center gap-1 bg-charcoal/80 backdrop-blur-sm border border-gold/25 p-1">
          {LIGHTING_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setLighting(p.id)}
              className={cn(
                "px-2.5 py-1 text-[10px] font-sans font-semibold uppercase tracking-[0.16em] transition-colors",
                lighting === p.id
                  ? "bg-gold text-charcoal"
                  : "text-stonegrey hover:text-crystal"
              )}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* 3D Canvas */}
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [1.9, 1.15, 3.1], fov: 36, near: 0.1, far: 50 }}
        gl={{
          antialias: true,
          powerPreference: "high-performance",
          toneMapping: THREE.AgXToneMapping,
          toneMappingExposure: 0.9,
        }}
      >
        <Suspense fallback={null}>
          <ViewportFit controlsRef={controlsRef} />
          <StudioLighting preset={lighting} />
          <CrystalModel
            variant={variant}
            scale={1.06}
            autoRotate={autoRotate && !reducedMotion}
            rotationSpeed={0.18}
            floatAmplitude={reducedMotion ? 0 : 0.03}
            interactiveTilt={false}
            reducedMotion={reducedMotion}
          />
          <ContactShadows
            position={[0, -0.95, 0]}
            opacity={0.32}
            scale={5.5}
            blur={2.4}
            far={2.5}
            color="#5E5E61"
          />
          <OrbitControls
            ref={controlsRef}
            enableDamping
            dampingFactor={0.055}
            enablePan={false}
            minDistance={2.2}
            maxDistance={6.2}
            minPolarAngle={Math.PI * 0.15}
            maxPolarAngle={Math.PI * 0.62}
          />
        </Suspense>
      </Canvas>

      {/* Bottom Controls: Variant Switcher + Camera Toolbar */}
      <div className="absolute bottom-4 left-4 right-4 z-10 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
        {showVariantSwitcher ? (
          <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 bg-charcoal/80 backdrop-blur-sm border border-gold/25 p-1.5">
            {VARIANT_LABELS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setVariant(item.id)}
                className={cn(
                  "inline-flex items-center gap-2 px-2.5 py-1.5 text-[10px] font-sans font-semibold uppercase tracking-[0.14em] transition-colors",
                  variant === item.id
                    ? "bg-burgundy text-crystal border border-gold/50"
                    : "text-stonegrey hover:text-crystal border border-transparent"
                )}
              >
                <span
                  className="w-2.5 h-2.5 border border-white/25 inline-block"
                  style={{ backgroundColor: item.swatch }}
                />
                <span className="hidden sm:inline">{item.label}</span>
              </button>
            ))}
          </div>
        ) : (
          <div />
        )}

        <div className="pointer-events-auto flex items-center gap-1 bg-charcoal/80 backdrop-blur-sm border border-gold/25 p-1">
          <button
            type="button"
            onClick={() => handleZoom("in")}
            title="Zoom In"
            aria-label="Zoom In"
            className="p-2 text-ivory/80 hover:text-gold transition-colors"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => handleZoom("out")}
            title="Zoom Out"
            aria-label="Zoom Out"
            className="p-2 text-ivory/80 hover:text-gold transition-colors"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setAutoRotate((v) => !v)}
            title="Toggle Auto-Rotation"
            aria-label="Toggle Auto-Rotation"
            className={cn(
              "p-2 transition-colors",
              autoRotate ? "text-gold" : "text-stonegrey hover:text-crystal"
            )}
          >
            <RotateCw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleReset}
            title="Reset Camera"
            aria-label="Reset Camera"
            className="p-2 text-ivory/80 hover:text-gold transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            title={isFullscreen ? "Exit Fullscreen" : "View Fullscreen"}
            aria-label={isFullscreen ? "Exit Fullscreen" : "View Fullscreen"}
            className="p-2 text-ivory/80 hover:text-gold transition-colors border-l border-gold/20 ml-0.5 pl-2.5"
          >
            {isFullscreen ? (
              <Minimize2 className="w-4 h-4" />
            ) : (
              <Maximize2 className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
