"use client";

import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useGLTF, Sparkles } from "@react-three/drei";
import { CrystalShaderVariant } from "@/data/crystals";

interface CrystalModelProps {
  variant?: CrystalShaderVariant;
  scale?: number;
  autoRotate?: boolean;
  rotationSpeed?: number;
  floatAmplitude?: number;
  interactiveTilt?: boolean;
  reducedMotion?: boolean;
  groupRef?: React.RefObject<THREE.Group | null>;
}

// Colour overrides for the non-clear variants only. The clear variant uses the
// GLB material exactly as exported from Blender.
const VARIANT_TINT: Partial<
  Record<
    CrystalShaderVariant,
    { attenuation: string; attenuationDist: number; specular: string; dispersion: number; sparkleColor: string }
  >
> = {
  amethyst: {
    attenuation: "#6E4191",
    attenuationDist: 1.4,
    specular: "#F4EAF8",
    dispersion: 0.38,
    sparkleColor: "#D6B8F2",
  },
  rose: {
    attenuation: "#DFB2AE",
    attenuationDist: 1.75,
    specular: "#FAF0EE",
    dispersion: 0.28,
    sparkleColor: "#F4D5D0",
  },
  smoky: {
    attenuation: "#564438",
    attenuationDist: 1.35,
    specular: "#E9E1D7",
    dispersion: 0.35,
    sparkleColor: "#C5A46D",
  },
  citrine: {
    attenuation: "#D69E45",
    attenuationDist: 1.55,
    specular: "#FFF5DF",
    dispersion: 0.48,
    sparkleColor: "#E8C57B",
  },
};

const CLEAR_SPARKLE = "#F4F1EC";

export function CrystalModel({
  variant = "clear",
  scale = 1,
  autoRotate = true,
  rotationSpeed = 0.14,
  floatAmplitude = 0.055,
  interactiveTilt = true,
  reducedMotion = false,
  groupRef: externalGroupRef,
}: CrystalModelProps) {
  const internalGroupRef = useRef<THREE.Group>(null);
  const clusterRef = useRef<THREE.Group>(null);
  const targetGroup = externalGroupRef ?? internalGroupRef;

  const gltf = useGLTF("/models/quartz-cluster.glb", "/draco/");

  const tint = VARIANT_TINT[variant];
  const sparkleColor = tint?.sparkleColor ?? CLEAR_SPARKLE;

  const { geometry, material, fallback } = useMemo(() => {
    let sourceMesh: THREE.Mesh | null = null;
    gltf.scene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh && !sourceMesh) {
        sourceMesh = child as THREE.Mesh;
      }
    });

    if (!sourceMesh) {
      return {
        geometry: new THREE.OctahedronGeometry(0.8, 0),
        material: new THREE.MeshPhysicalMaterial({ color: "#F4F1EC", transmission: 0.9, ior: 1.544 }),
        fallback: true,
      };
    }

    const mesh = sourceMesh as THREE.Mesh;
    const sourceMat = (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material) as THREE.MeshPhysicalMaterial;

    // Clear variant: the exported Blender material, untouched.
    if (!tint) {
      // Thickness is not stored in the GLB; it sets how far transmitted light refracts through the stone.
      sourceMat.thickness = 1.2;
      sourceMat.clearcoat = 0.25;
      sourceMat.clearcoatRoughness = 0.08;
      sourceMat.envMapIntensity = 0.95;
      sourceMat.ior = 1.544;
      // Pull the baked white down slightly so refracted and reflected light keeps its glassy grey detail.
      sourceMat.color.setRGB(0.86, 0.86, 0.87);
      return { geometry: mesh.geometry, material: sourceMat, fallback: false };
    }

    // Other variants: same exported material with the variant's attenuation/specular.
    const variantMat = sourceMat.clone() as THREE.MeshPhysicalMaterial;
    variantMat.attenuationColor = new THREE.Color(tint.attenuation);
    variantMat.attenuationDistance = tint.attenuationDist;
    variantMat.dispersion = tint.dispersion;
    variantMat.specularColor = new THREE.Color(tint.specular);
    variantMat.needsUpdate = true;
    return { geometry: mesh.geometry, material: variantMat, fallback: false };
  }, [gltf, tint]);

  useFrame((state, delta) => {
    if (reducedMotion || !clusterRef.current) return;
    const t = state.clock.getElapsedTime();

    if (autoRotate) {
      clusterRef.current.rotation.y += delta * rotationSpeed;
    }

    // Subtle weightless floating drift
    clusterRef.current.position.y = Math.sin(t * 0.85) * floatAmplitude;

    // Gentle pointer parallax tilt
    if (interactiveTilt) {
      const targetRotX = state.pointer.y * 0.1;
      const targetRotZ = -state.pointer.x * 0.08;
      clusterRef.current.rotation.x = THREE.MathUtils.lerp(
        clusterRef.current.rotation.x,
        targetRotX,
        0.045
      );
      clusterRef.current.rotation.z = THREE.MathUtils.lerp(
        clusterRef.current.rotation.z,
        targetRotZ,
        0.045
      );
    }
  });

  return (
    <group ref={targetGroup} scale={scale}>
      <group ref={clusterRef}>
        <mesh geometry={geometry} material={material} castShadow receiveShadow />
        {/* Delicate Internal Mineral Inclusions & Micro-Refraction Motes */}
        {!fallback && (
          <Sparkles
            count={26}
            scale={[1.15, 0.95, 1.15]}
            position={[0, 0.15, 0]}
            size={1.25}
            speed={reducedMotion ? 0 : 0.18}
            opacity={0.32}
            color={sparkleColor}
          />
        )}
      </group>
    </group>
  );
}

useGLTF.preload("/models/quartz-cluster.glb", "/draco/");
