"use client";

import React from "react";
import { Environment, Lightformer } from "@react-three/drei";

export type LightingPreset = "atelier" | "chiaroscuro" | "daylight";

interface StudioLightingProps {
  preset?: LightingPreset;
}

export function StudioLighting({ preset = "atelier" }: StudioLightingProps) {
  const keyIntensity = preset === "chiaroscuro" ? 2.4 : preset === "daylight" ? 3.2 : 2.6;
  const fillIntensity = preset === "chiaroscuro" ? 0.65 : preset === "daylight" ? 1.8 : 1.15;
  const rimIntensity = preset === "chiaroscuro" ? 3.8 : preset === "daylight" ? 2.1 : 3.0;

  return (
    <>
      {/* Studio Ambient Base */}
      <ambientLight intensity={preset === "daylight" ? 0.38 : 0.16} color="#E9E1D7" />

      {/* Large Overhead Softbox Key Light */}
      <directionalLight
        position={[3.5, 5.5, 4.2]}
        intensity={keyIntensity}
        color="#F4F1EC"
        castShadow={false}
      />

      {/* Opposite-side Cool Ivory Fill Light */}
      <directionalLight
        position={[-4.5, 1.2, 2.5]}
        intensity={fillIntensity}
        color="#E9E1D7"
      />

      {/* Champagne Gold Back Rim Light for Crisp Facet Edges */}
      <spotLight
        position={[-2.2, 4.0, -4.5]}
        angle={0.55}
        penumbra={0.85}
        intensity={rimIntensity * 22}
        distance={18}
        color="#E6DED6"
      />

      {/* Deep Burgundy Under-Glow Bounce */}
      <pointLight
        position={[0.5, -3.5, -1.5]}
        intensity={preset === "daylight" ? 2.5 : 6.0}
        distance={10}
        color="#8A7A70"
      />

      {/* Custom Procedural HDRI Softbox Studio Environment */}
      <Environment resolution={256} frames={1}>
        {/* Overhead Softbox Panel */}
        <Lightformer
          form="rect"
          intensity={preset === "daylight" ? 3.4 : 2.8}
          color="#F4F1EC"
          scale={[10, 4.5, 1]}
          position={[1.5, 6, 2]}
          rotation={[Math.PI / 2.3, 0, 0]}
        />
        {/* Side Key Softbox */}
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#FAF6F0"
          scale={[5, 7, 1]}
          position={[6, 2, 3]}
          rotation={[0, -Math.PI / 2.6, 0]}
        />
        {/* Opposite Cool Fill */}
        <Lightformer
          form="rect"
          intensity={1.3}
          color="#E9E1D7"
          scale={[6, 6, 1]}
          position={[-6, 1, 2]}
          rotation={[0, Math.PI / 2.3, 0]}
        />
        {/* Champagne Gold Rim Strip */}
        <Lightformer
          form="rect"
          intensity={3.6}
          color="#E6DED6"
          scale={[9, 1.8, 1]}
          position={[-2, 3.2, -5.5]}
          rotation={[0.4, 0, 0]}
        />
        {/* Deep Burgundy Ground Reflection */}
        <Lightformer
          form="ring"
          intensity={1.5}
          color="#6A5C54"
          scale={[10, 10, 1]}
          position={[0, -5, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        />
      </Environment>
    </>
  );
}
