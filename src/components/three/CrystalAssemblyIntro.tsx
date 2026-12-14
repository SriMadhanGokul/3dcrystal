"use client";

import React, { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ConvexGeometry } from "three/examples/jsm/geometries/ConvexGeometry.js";
import { INTRO_COMPLETE_EVENT } from "@/components/home/IntroGate";

/**
 * Opening "assembly" for the hero crystal (reference: diamond-journey.mp4).
 *
 * The real quartz-cluster.glb mesh is cut into shards. They start scattered
 * across the screen, drift and tumble, then converge and fuse with a starburst
 * flash into the complete crystal, which then glides from the centre into its
 * existing hero position (top-right). After that the intro is gone and the
 * hero / scroll choreography runs exactly as before.
 *
 * The intro only drives its own parent group (`introGroupRef`) and the
 * visibility of the real crystal; it never touches the scroll timeline's
 * transforms.
 */

interface Shard {
  geometry: THREE.BufferGeometry;
  home: THREE.Vector3; // resting position inside the assembled crystal
  scatter: THREE.Vector3; // offset when broken apart
  drift: THREE.Vector3; // slow wandering while scattered
  spin: THREE.Quaternion; // orientation when broken apart
  delay: number; // 0..1 stagger for the convergence
  gemSize: number; // size of the gemstone particle that carries this piece
  gemStretch: THREE.Vector3; // per-stone proportions so each chip is a different shape
  gemSpinAxis: THREE.Vector3; // its own sparkle tumble
  twinkle: number; // spin phase
}

const TIMING = {
  appear: 0.6, // shards fade/scale in, already broken
  hold: 0.5, // drifting in their scattered state
  converge: 1.7, // flying together
  settle: 0.35, // flash + swap to the real crystal
  glide: 1.3, // move from centre to the hero position
};

function buildShards(source: THREE.BufferGeometry, targetCount = 240): Shard[] {
  const geo = source.index ? source.toNonIndexed() : source.clone();
  const pos = geo.getAttribute("position") as THREE.BufferAttribute;
  const triCount = pos.count / 3;
  geo.computeBoundingBox();
  const box = geo.boundingBox!;
  const size = box.getSize(new THREE.Vector3());

  // Choose a grid so roughly `targetCount` cells contain geometry.
  const cellsPerAxis = Math.max(3, Math.round(Math.cbrt(targetCount * 1.8)));
  const cell = (v: number, min: number, extent: number) =>
    Math.min(cellsPerAxis - 1, Math.max(0, Math.floor(((v - min) / (extent || 1)) * cellsPerAxis)));

  const buckets = new Map<number, number[]>();
  for (let t = 0; t < triCount; t++) {
    const i = t * 3;
    const cx = (pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2)) / 3;
    const cy = (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3;
    const cz = (pos.getZ(i) + pos.getZ(i + 1) + pos.getZ(i + 2)) / 3;
    const key =
      cell(cx, box.min.x, size.x) * cellsPerAxis * cellsPerAxis +
      cell(cy, box.min.y, size.y) * cellsPerAxis +
      cell(cz, box.min.z, size.z);
    let list = buckets.get(key);
    if (!list) buckets.set(key, (list = []));
    list.push(t);
  }

  const attrNames = Object.keys(geo.attributes);
  const rand = mulberry32(7);
  const shards: Shard[] = [];

  buckets.forEach((tris) => {
    if (tris.length < 2) return;
    const g = new THREE.BufferGeometry();
    for (const name of attrNames) {
      const src = geo.getAttribute(name) as THREE.BufferAttribute;
      const out = new Float32Array(tris.length * 3 * src.itemSize);
      let o = 0;
      for (const t of tris) {
        for (let v = 0; v < 3; v++) {
          const idx = t * 3 + v;
          for (let k = 0; k < src.itemSize; k++) out[o++] = src.getComponent(idx, k);
        }
      }
      g.setAttribute(name, new THREE.BufferAttribute(out, src.itemSize, src.normalized));
    }
    // Recentre so each shard tumbles around its own centre.
    g.computeBoundingBox();
    const home = g.boundingBox!.getCenter(new THREE.Vector3());
    g.translate(-home.x, -home.y, -home.z);
    g.computeBoundingSphere();

    // Scatter into a wide oval cloud around the centre (as in the reference), mostly behind
    // the crystal's plane so no piece swells up in front of the camera.
    const ang = rand() * Math.PI * 2;
    const r = 0.35 + Math.sqrt(rand()) * 0.75;
    const scatter = new THREE.Vector3(
      Math.cos(ang) * r * 2.5 - home.x * 0.4,
      Math.sin(ang) * r * 1.35 - home.y * 0.4,
      -0.2 - rand() * 1.4
    );

    const spin = new THREE.Quaternion().setFromAxisAngle(
      new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize(),
      (0.8 + rand() * 1.6) * Math.PI
    );

    shards.push({
      geometry: g,
      home,
      scatter,
      drift: new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).multiplyScalar(0.25),
      spin,
      // pieces furthest away start moving first, like being drawn in
      delay: 0,
      gemSize: 0.032 + Math.pow(rand(), 1.6) * 0.05,
      gemStretch: new THREE.Vector3(0.75 + rand() * 0.6, 0.75 + rand() * 0.6, 0.75 + rand() * 0.6),
      gemSpinAxis: new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize(),
      twinkle: rand() * Math.PI * 2,
    });
  });

  const maxReach = Math.max(...shards.map((s) => s.scatter.length()));
  shards.forEach((s) => {
    s.delay = Math.min(0.3, (1 - s.scatter.length() / maxReach) * 0.22 + rand() * 0.08);
  });

  geo.dispose();
  return shards;
}

/**
 * Small broken-glass chips: convex hulls of random points, giving crisp,
 * irregular facets and sharp edges like real fractured glass. A few variants
 * (plus per-instance stretch/rotation) keep the cloud from looking repetitive.
 */
const CHIP_VARIANTS = 3;
function chipGeometries(): THREE.BufferGeometry[] {
  const rand = mulberry32(23);
  const out: THREE.BufferGeometry[] = [];
  for (let v = 0; v < CHIP_VARIANTS; v++) {
    const pts: THREE.Vector3[] = [];
    const n = 9 + Math.floor(rand() * 5);
    // slightly flattened, elongated cloud of points → shard-like hull
    const sx = 1.1 + rand() * 0.5, sy = 0.75 + rand() * 0.35, sz = 0.55 + rand() * 0.3;
    for (let i = 0; i < n; i++) {
      const dir = new THREE.Vector3(rand() * 2 - 1, rand() * 2 - 1, rand() * 2 - 1).normalize();
      const r = 0.6 + rand() * 0.4;
      pts.push(new THREE.Vector3(dir.x * sx * r, dir.y * sy * r, dir.z * sz * r));
    }
    const hull = new ConvexGeometry(pts);
    hull.deleteAttribute("uv");
    hull.computeVertexNormals(); // non-indexed hull → flat facets
    out.push(hull);
  }
  return out;
}

const smoothstep = (a: number, b: number, x: number) => {
  const t = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function glowTexture(): THREE.Texture {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.18, "rgba(235,240,255,0.85)");
  g.addColorStop(0.45, "rgba(170,190,255,0.25)");
  g.addColorStop(1, "rgba(120,140,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function CrystalAssemblyIntro({
  crystalGroupRef,
  introGroupRef,
  centerPose,
  enabled,
}: {
  /** The scroll-driven group that holds the real crystal (CrystalModel's outer group). */
  crystalGroupRef: React.RefObject<THREE.Group | null>;
  /** Parent group of the crystal; the intro offsets it from the centre to the hero pose. */
  introGroupRef: React.RefObject<THREE.Group | null>;
  /** Where (world units) and how large the crystal assembles before gliding away. */
  centerPose: { x: number; y: number; scale: number };
  enabled: boolean;
}) {
  const gltf = useGLTF("/models/quartz-cluster.glb", "/draco/");
  const rootRef = useRef<THREE.Group>(null);
  const shardRefs = useRef<(THREE.Mesh | null)[]>([]);
  const gemsRef = useRef<(THREE.InstancedMesh | null)[]>([]);
  const flashRef = useRef<THREE.Sprite>(null);
  const streakRef = useRef<THREE.Sprite>(null);
  const state = useRef({
    appear: 0,
    converge: 0,
    flash: 0,
    done: !enabled,
    started: performance.now(),
    scrollTarget: 0, // how broken the crystal should be for the current scroll position (0..1)
    scrollApart: 0, // smoothed value actually rendered
  });

  // After the intro: scrolling through the hero breaks the crystal into the same glass chips,
  // carries the pieces while the crystal travels, and re-forms it as it settles in the next section.
  useEffect(() => {
    if (!enabled) return;
    gsap.registerPlugin(ScrollTrigger);
    const band = document.querySelector("#hero-intro-band");
    if (!band) return;
    const bump = (t: number) =>
      t < 0.25 ? smoothstep(0, 0.25, t) : t < 0.38 ? 1 : 1 - smoothstep(0.38, 0.62, t);
    const st = ScrollTrigger.create({
      trigger: band,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        state.current.scrollTarget = bump(self.progress);
      },
    });
    state.current.scrollTarget = bump(st.progress);
    return () => st.kill();
  }, [enabled]);

  const { shards, material, center } = useMemo(() => {
    let mesh: THREE.Mesh | null = null;
    gltf.scene.traverse((o) => {
      if (!mesh && (o as THREE.Mesh).isMesh) mesh = o as THREE.Mesh;
    });
    if (!mesh) return { shards: [] as Shard[], material: null, center: new THREE.Vector3() };
    const m = mesh as THREE.Mesh;
    // Same glass as the 3D crystal (clone of its material), so the pieces match its colour exactly.
    const src = (Array.isArray(m.material) ? m.material[0] : m.material) as THREE.MeshPhysicalMaterial;
    const mat = src.clone();
    mat.transparent = true;
    mat.opacity = 0;
    m.geometry.computeBoundingBox();
    return {
      shards: buildShards(m.geometry),
      material: mat,
      center: m.geometry.boundingBox!.getCenter(new THREE.Vector3()),
    };
  }, [gltf]);

  const tex = useMemo(() => (typeof document !== "undefined" ? glowTexture() : null), []);

  // Glass chip particles in the crystal's own tint. Refraction (transmission) can't be used
  // here: in this scene it samples a bright, flat buffer, which made the chips look like grey
  // stone. Instead the glass is built directly: a see-through body, mirror-polished faces with
  // studio reflections and clearcoat highlights, and visible back faces for depth.
  const gem = useMemo(() => {
    const geometries = chipGeometries();
    const chipMat = (material ?? new THREE.MeshPhysicalMaterial()).clone() as THREE.MeshPhysicalMaterial;
    // The crystal's texture maps are laid out for its own UVs; the chips have none.
    chipMat.map = null;
    chipMat.normalMap = null;
    chipMat.roughnessMap = null;
    chipMat.metalnessMap = null;
    chipMat.transmissionMap = null;
    chipMat.thicknessMap = null;
    chipMat.aoMap = null;
    chipMat.clearcoatMap = null;
    chipMat.clearcoatNormalMap = null;
    chipMat.specularIntensityMap = null;
    chipMat.specularColorMap = null;
    chipMat.emissiveMap = null;
    chipMat.transmission = 0;
    chipMat.transparent = true;
    chipMat.opacity = 0.55;
    chipMat.depthWrite = false;
    chipMat.side = THREE.DoubleSide;
    chipMat.flatShading = true;
    chipMat.roughness = 0;
    chipMat.metalness = 0;
    chipMat.clearcoat = 1;
    chipMat.clearcoatRoughness = 0;
    chipMat.specularIntensity = 1;
    chipMat.envMapIntensity = 2.2;
    chipMat.needsUpdate = true;
    const perVariant = Math.ceil(shards.length / CHIP_VARIANTS);
    return { geometries, material: chipMat, perVariant };
  }, [material, shards.length]);

  useEffect(
    () => () => {
      shards.forEach((s) => s.geometry.dispose());
      material?.dispose();
      tex?.dispose();
      gem.geometries.forEach((g) => g.dispose());
      gem.material.dispose();
    },
    [shards, material, tex, gem]
  );

  // Before the first frame: hide the real crystal and park its parent at the centre pose.
  useLayoutEffect(() => {
    // The parent's ref is attached after this child's layout effect, so fall back to our own root's parent.
    const intro = introGroupRef.current ?? (rootRef.current?.parent as THREE.Group | null);
    const crystal = crystalGroupRef.current;
    // Already played during this visit (e.g. navigating back to Home): show the site as normal.
    const alreadyPlayed = document.documentElement.classList.contains("intro-done");
    if (!enabled || alreadyPlayed || !intro || !crystal || !shards.length) {
      state.current.done = true;
      if (crystal) crystal.visible = true;
      // No intro to play (e.g. the model has no mesh to split): don't keep the preloader waiting.
      if (enabled && !alreadyPlayed) window.dispatchEvent(new Event(INTRO_COMPLETE_EVENT));
      return;
    }
    crystal.visible = false;
    const s = state.current;
    s.done = false;

    // The scroll rig puts the crystal at its hero pose; offset the parent so the
    // crystal sits at `centerPose` instead, then animate the offset away.
    // (Resolved on the next tick, once the rig has applied its initial pose.)
    const tl = gsap.timeline({ delay: 0.05 });
    const offset = { x: 0, y: 0, scale: 1 };
    tl.call(() => {
      const hero = crystal.position;
      const heroScale = crystal.scale.x || 1;
      offset.scale = centerPose.scale / heroScale;
      offset.x = centerPose.x - offset.scale * hero.x;
      offset.y = centerPose.y - offset.scale * hero.y;
      intro.position.set(offset.x, offset.y, 0);
      intro.scale.setScalar(offset.scale);
    })
      .fromTo(s, { appear: 0 }, { appear: 1, duration: TIMING.appear, ease: "power2.out" })
      .to(s, { converge: 1, duration: TIMING.converge, ease: "none" }, `+=${TIMING.hold}`)
      .to(s, { flash: 1, duration: 0.16, ease: "power2.out" }, `-=0.12`)
      .call(() => {
        crystal.visible = true;
        // hide only the shards; the flash keeps fading out over the real crystal
        shardRefs.current.forEach((m) => m && (m.visible = false));
        gemsRef.current.forEach((g) => g && (g.visible = false));
      })
      .to(s, { flash: 0, duration: 0.55, ease: "power2.in" })
      .to(intro.position, { x: 0, y: 0, duration: TIMING.glide, ease: "power3.inOut" }, `<+=${TIMING.settle - 0.2}`)
      .to(intro.scale, { x: 1, y: 1, z: 1, duration: TIMING.glide, ease: "power3.inOut" }, "<")
      .call(() => {
        s.done = true;
        // The crystal has reached its hero pose: let the preloader reveal the site.
        window.dispatchEvent(new Event(INTRO_COMPLETE_EVENT));
      });

    return () => {
      tl.kill();
      intro.position.set(0, 0, 0);
      intro.scale.setScalar(1);
      crystal.visible = true;
    };
  }, [enabled, shards, centerPose.x, centerPose.y, centerPose.scale, crystalGroupRef, introGroupRef]);

  const q = useMemo(() => new THREE.Quaternion(), []);
  const ident = useMemo(() => new THREE.Quaternion(), []);
  const tumble = useMemo(() => new THREE.Quaternion(), []);
  const cluster = useMemo(() => new THREE.Matrix4(), []);
  const gemMatrix = useMemo(() => new THREE.Matrix4(), []);
  const gemQuat = useMemo(() => new THREE.Quaternion(), []);
  const gemScale = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }) => {
    const root = rootRef.current;
    const crystal = crystalGroupRef.current;
    if (!root || !crystal) return;
    const s = state.current;
    if (s.done && s.flash <= 0) {
      // scroll-driven break & rejoin (smoothed so it never jitters with wheel steps)
      s.scrollApart += (s.scrollTarget - s.scrollApart) * 0.14;
      if (Math.abs(s.scrollTarget - s.scrollApart) < 0.0005) s.scrollApart = s.scrollTarget;
      if (s.scrollApart <= 0.002) {
        if (root.visible) {
          root.visible = false;
          crystal.visible = true;
        }
        return;
      }
      root.visible = true;
      crystal.visible = false;
      gemsRef.current.forEach((g) => g && (g.visible = true));
      s.appear = 1;
      s.converge = 1 - s.scrollApart;
    }

    // Follow the real crystal's live transform (scroll pose × float/rotation) so the swap is seamless.
    crystal.updateMatrix();
    const inner = crystal.children[0] as THREE.Object3D | undefined;
    if (inner) {
      inner.updateMatrix();
      cluster.multiplyMatrices(crystal.matrix, inner.matrix);
    } else cluster.copy(crystal.matrix);
    root.matrix.copy(cluster);

    const t = clock.getElapsedTime();
    const appear = s.appear;
    const gemMeshes = gemsRef.current;
    shards.forEach((shard, i) => {
      const m = shardRefs.current[i];
      if (!m) return;
      const local = THREE.MathUtils.clamp((s.converge - shard.delay) / (1 - shard.delay), 0, 1);
      const k = easeInOut(local); // 0 = broken, 1 = assembled
      const apart = 1 - k;
      const wobble = apart * apart;
      m.position.set(
        shard.home.x + (shard.scatter.x + Math.sin(t * 0.6 + i) * shard.drift.x) * apart,
        shard.home.y + (shard.scatter.y + Math.cos(t * 0.5 + i * 1.3) * shard.drift.y) * apart,
        shard.home.z + (shard.scatter.z + Math.sin(t * 0.4 + i * 0.7) * shard.drift.z) * apart
      );
      q.copy(shard.spin);
      // keep tumbling gently while scattered
      q.multiply(tumble.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, t * 0.35 * wobble));
      m.quaternion.slerpQuaternions(q, ident, k);

      // While scattered each piece travels as a gemstone; as it arrives the stone
      // hands over to the actual fragment of the crystal, which locks into place.
      const handover = smoothstep(0.55, 0.92, k);
      m.scale.setScalar((0.35 + 0.65 * appear) * (0.55 + 0.45 * k) * handover);
      m.visible = handover > 0.001;

      const gems = gemMeshes[i % CHIP_VARIANTS];
      if (gems) {
        const g = shard.gemSize * (0.35 + 0.65 * appear) * (1 - smoothstep(0.62, 0.97, k));
        gemQuat.setFromAxisAngle(shard.gemSpinAxis, t * 0.8 + shard.twinkle).premultiply(q);
        gemScale.copy(shard.gemStretch).multiplyScalar(g);
        gemMatrix.compose(m.position, gemQuat, gemScale);
        gems.setMatrixAt(Math.floor(i / CHIP_VARIANTS), gemMatrix);
      }
    });
    gemMeshes.forEach((g) => g && (g.instanceMatrix.needsUpdate = true));
    if (material) material.opacity = appear;

    const f = s.flash;
    if (flashRef.current) {
      flashRef.current.visible = f > 0.001;
      flashRef.current.scale.setScalar(0.4 + f * 1.5);
      (flashRef.current.material as THREE.SpriteMaterial).opacity = f * 0.85;
    }
    if (streakRef.current) {
      streakRef.current.visible = f > 0.001;
      streakRef.current.scale.set(1 + f * 7, 0.04 + f * 0.04, 1);
      (streakRef.current.material as THREE.SpriteMaterial).opacity = f * 0.8;
    }
  });

  if (!enabled || !material || !shards.length) return null;

  return (
    <group ref={rootRef} matrixAutoUpdate={false}>
      {gem.geometries.map((geometry, v) => (
        <instancedMesh
          key={v}
          ref={(el) => {
            if (!Array.isArray(gemsRef.current)) gemsRef.current = []; // survives dev hot-reloads
            gemsRef.current[v] = el;
            // unused trailing instances stay collapsed
            if (el) for (let j = 0; j < gem.perVariant; j++) el.setMatrixAt(j, new THREE.Matrix4().makeScale(0, 0, 0));
          }}
          args={[geometry, gem.material, gem.perVariant]}
          frustumCulled={false}
        />
      ))}
      {shards.map((s, i) => (
        <mesh
          key={i}
          ref={(el) => {
            shardRefs.current[i] = el;
          }}
          geometry={s.geometry}
          material={material}
          position={s.home}
        />
      ))}
      {tex && (
        <>
          <sprite ref={flashRef} position={center} visible={false}>
            <spriteMaterial map={tex} transparent depthWrite={false} depthTest={false} blending={THREE.AdditiveBlending} toneMapped={false} opacity={0} />
          </sprite>
          <sprite ref={streakRef} position={center} visible={false}>
            <spriteMaterial map={tex} color="#9fc0ff" transparent depthWrite={false} depthTest={false} blending={THREE.AdditiveBlending} toneMapped={false} opacity={0} />
          </sprite>
        </>
      )}
    </group>
  );
}
