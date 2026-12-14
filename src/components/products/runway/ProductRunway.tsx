"use client";

import "./runway.css";
import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { CrystalProduct, formatPrice } from "@/data/crystals";
import { cn } from "@/lib/utils";

/**
 * Product runway: a 3D-ring carousel of every specimen (desktop) / diagonal
 * line (phones), with a 5s autoplay, progress ticks, drag + trackpad + keys,
 * a custom "Drag / View" cursor, a "View" popup with numbered pins and a
 * right-hand panel of the active specimen's three finishes.
 *
 * Motion is driven imperatively (one rAF loop writing transforms) so React
 * only re-renders when the active specimen changes.
 */

export interface ProductRunwayProps {
  products: CrystalProduct[];
  initialIndex: number;
  cutoutFor: (p: CrystalProduct) => string;
  onIndexChange: (index: number) => void;
  onAddFinish: (p: CrystalProduct, variantId: string) => void;
  onAddToBag: (p: CrystalProduct, variantId: string, qty: number) => void;
  onBuyNow: (p: CrystalProduct, variantId: string, qty: number) => void;
  isWishlisted: (id: string) => boolean;
  onToggleWishlist: (id: string) => void;
}

// Live 3D view shown on the selected specimen once the ring settles.
const InteractiveCrystalViewer = dynamic(() => import("@/components/three/InteractiveCrystalViewer"), {
  ssr: false,
  loading: () => null,
});

const FIGURE_AR = 0.8; // width / height of every figure box (cut-outs are bottom-aligned inside)
const SPEED = 5000;
const K = 95;
const C = 2 * Math.sqrt(K);

const pad2 = (n: number) => String(n).padStart(2, "0");
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

function pinsFor(p: CrystalProduct) {
  return [
    { tip: `Mohs hardness · ${p.mohsHardness}`, l: 50, t: 24 },
    { tip: `Refractive index · ${p.refractiveIndex}`, l: 50, t: 52 },
    { tip: `Origin · ${p.origin}`, l: 50, t: 80 },
  ];
}

const ArrowLeft = () => (
  <svg width="26" height="14" viewBox="0 0 26 14" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M25 7H1M7 1L1 7l6 6" />
  </svg>
);
const ArrowRight = ({ w = 26, h = 14 }: { w?: number; h?: number }) => (
  <svg width={w} height={h} viewBox="0 0 26 14" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M1 7h24M19 1l6 6-6 6" />
  </svg>
);

export function ProductRunway(props: ProductRunwayProps) {
  const { products, initialIndex, cutoutFor } = props;
  const n = products.length;

  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<{
    go: (i: number) => void;
    next: () => void;
    prev: () => void;
    togglePlay: () => void;
    engage: () => void;
    openZoom: () => void;
    closeZoom: () => void;
  } | null>(null);
  const cbRef = useRef(props);
  cbRef.current = props;
  const [lbOpen, setLbOpen] = useState(false);
  const [slide, setSlide] = useState(0);
  const zoomCbRef = useRef<(open: boolean) => void>(() => {});
  zoomCbRef.current = (open: boolean) => {
    setLbOpen(open);
    if (open) setSlide(0); // the 3D model (or the notes view) always opens first
  };

  const [index, setIndex] = useState(initialIndex);
  const [panelSwap, setPanelSwap] = useState(0); // replays the panel entrance
  const [selected, setSelected] = useState<Record<string, string>>(() =>
    Object.fromEntries(products.map((p) => [p.id, p.variants[0]?.id ?? ""]))
  );
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState<Record<string, boolean>>({});
  const [loadingKey, setLoadingKey] = useState<string | null>(null);
  const [bagDone, setBagDone] = useState(false);

  const active = products[index];
  const activeVariant = active.variants.find((v) => v.id === selected[active.id]) ?? active.variants[0];
  const total = (active.price + (activeVariant?.priceDelta ?? 0)) * qty;

  /* ------------------------------------------------------------------ */
  /* Motion engine                                                       */
  /* ------------------------------------------------------------------ */
  useEffect(() => {
    const section = sectionRef.current!;
    const stage = stageRef.current!;
    const bodies = Array.from(stage.querySelectorAll<HTMLElement>("[data-rw-model]"));
    const heroes = Array.from(stage.querySelectorAll<HTMLElement>("[data-rw-hero]"));
    const ticks = Array.from(section.querySelectorAll<HTMLElement>("[data-rw-tick]"));
    const lb = section.querySelector<HTMLElement>("[data-rw-lb]")!;
    const lbStage = section.querySelector<HTMLElement>("[data-rw-lb-stage]")!;
    const cursor = section.querySelector<HTMLElement>("[data-rw-cursor]");
    const layer3d = section.querySelector<HTMLElement>("[data-rw-3d]");
    const N = bodies.length;
    const step = (Math.PI * 2) / N;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    const st = {
      index: initialIndex,
      target: initialIndex,
      cur: initialIndex - (reduce ? 0 : 1.15),
      vel: 0,
      mode: "ring" as "ring" | "classic",
      mobile: false,
      W: 0,
      H: 0,
      fs: 1.08,
      unit: 120,
      still: false,
      raf: 0,
      last: 0,
      visible: true,
      dragging: false,
      playing: false,
      engaged: false,
      panelHover: false,
      zoomed: false,
      timer: 0 as number | ReturnType<typeof setTimeout>,
      vh: window.innerHeight,
      vw: window.innerWidth,
    };
    // per-body state for the phone "classic" line
    const lane = bodies.map((_, a) => {
      const goal = wrapN(a - st.target);
      return { x: goal + (reduce ? 0 : 1.15), v: 0, g: goal + (reduce ? 0 : 1.15), goal, trip: false, from: 0, w: 0, blur: -1 };
    });

    function wrapN(v: number) {
      return ((v % N) + N) % N;
    }

    /* ---------- measure ---------- */
    function headerHeight() {
      const h = document.querySelector("header");
      return h ? h.getBoundingClientRect().height : 88;
    }
    function measure() {
      const mobile = window.innerWidth <= 749;
      if (mobile !== st.mobile) st.mobile = mobile;
      // the site header is fixed: start the frame just beneath it
      section.style.paddingTop = `${Math.round(headerHeight())}px`;
      st.mode = mobile ? "classic" : "ring";
      if (mobile) {
        if (Math.abs(window.innerHeight - st.vh) >= 160 || window.innerWidth !== st.vw) {
          st.vh = window.innerHeight;
          st.vw = window.innerWidth;
        }
        section.style.setProperty("--rw-frame-h", `${Math.round(st.vh * 1.09)}px`);
      } else {
        section.style.setProperty("--rw-frame-h", `${Math.max(420, window.innerHeight - headerHeight())}px`);
      }
      const r = stage.getBoundingClientRect();
      st.W = r.width;
      st.H = r.height;
      st.fs = st.mode === "ring" ? 1.08 : 1;
      let modelH: number;
      let hx: number;
      let hy: number;
      if (st.mode === "ring") {
        modelH = Math.max(200, Math.round((st.H - 34 - 18) / 1.08));
        // keep wide specimens from crowding the ring
        modelH = Math.min(modelH, Math.round((st.W * 0.42) / FIGURE_AR));
        hx = 0.5 * st.W;
        hy = 34;
        st.unit = Math.max(120, 0.3 * st.W);
      } else {
        modelH = Math.max(200, Math.round(st.H - 24 - 18));
        modelH = Math.min(modelH, Math.round((st.W * 0.54) / FIGURE_AR));
        hx = 0.3 * st.W;
        hy = 22;
        st.unit = Math.max(90, st.W * 0.32 * 1.6);
      }
      stage.style.setProperty("--rw-model-h", `${modelH}px`);
      stage.style.setProperty("--rw-hx", `${hx}px`);
      stage.style.setProperty("--rw-hy", `${hy}px`);
      stage.style.setProperty("--rw-fs", String(st.fs));
      section.style.setProperty("--rw-ax", `${((hx / Math.max(1, st.W)) * 100).toFixed(2)}%`);
      bodies.forEach((b, a) => (lane[a].w = b.offsetWidth));
      renderAll();
    }

    /* ---------- placement ---------- */
    const blurs = new Map<HTMLElement, number>();
    function put(el: HTMLElement, w: number, x: number, bottom: number, scale: number, opacity: number, blur: number, z: number) {
      if (x + (w * scale) / 2 < -4 || x - (w * scale) / 2 > st.W + 4) opacity = 0;
      el.style.transform = `translate3d(${x.toFixed(2)}px, ${(-bottom).toFixed(2)}px, 0) translateX(-50%) scale(${scale.toFixed(4)})`;
      el.style.opacity = opacity.toFixed(3);
      el.style.zIndex = String(z);
      el.style.visibility = opacity < 0.01 ? "hidden" : "visible";
      el.style.pointerEvents = opacity < 0.5 ? "none" : "auto";
      const b = Math.round(blur * 10) / 10;
      if (blurs.get(el) !== b) {
        blurs.set(el, b);
        el.style.filter = b > 0.05 ? `blur(${b}px)` : "";
      }
    }

    function renderRing() {
      const { W, H } = st;
      const cx = 0.5 * W;
      const R = (st.mobile ? 0.6 : 0.5) * W;
      const P = (st.mobile ? 1.9 : 1.65) * W;
      const floor = H - 34;
      const horizon = 0.36 * H;
      bodies.forEach((el, a) => {
        let phi = ((a - st.cur) * step) % (Math.PI * 2);
        if (phi > Math.PI) phi -= Math.PI * 2;
        if (phi <= -Math.PI) phi += Math.PI * 2;
        const z = R * (1 - Math.cos(phi));
        const persp = P / (P + z);
        const sl = Math.abs(phi) / step;
        const scale = persp * (1 + (st.fs - 1) * clamp(1 - sl, 0, 1));
        const x = cx + R * Math.sin(phi) * persp;
        const feet = horizon + (floor - horizon) * persp;
        const blur = sl <= 1 ? 1.8 * sl : Math.min(1.8 + (sl - 1) * 2, 6.5);
        let opacity = clamp((Math.cos(phi) + 0.75) / 0.3, 0, 1);
        if (st.still && sl < 0.02) opacity = 0;
        put(el, lane[a].w, x, H - feet, scale, opacity, blur, Math.round(scale * 1000));
      });
    }

    function renderClassic() {
      const { W } = st;
      const ax = 0.3, ay = 22, sx = 0.32, sy = 22, sr = 0.76, ex = 0.55, d = 4;
      bodies.forEach((el, a) => {
        const s = lane[a];
        let k = s.x;
        let e = -1;
        if (s.trip) {
          const span = Math.abs(s.goal - s.from) || 1;
          const u = clamp(Math.abs(s.x - s.from) / span, 0, 1);
          if (s.goal > s.from) {
            if (u < 0.5) e = 2 * u * 1.4;
            else k = s.goal + 2 * (1 - u);
          } else {
            if (u < 0.5) k = s.from + 2 * u;
            else e = 2 * (1 - u) * 1.4;
          }
        } else if (k < 0) {
          e = Math.min(-k, 1.4);
        }
        if (e >= 0) {
          put(el, s.w, W * (ax - ex * e), ay - 22 * e, 1 + 0.14 * e, Math.max(0, 1 - 1.05 * e), 4 * Math.min(e, 1), 1100);
          return;
        }
        const x = W * (ax + sx * k);
        const bottom = ay + sy * k;
        const scale = Math.pow(sr, k);
        let opacity = k <= d - 1 ? 1 - 0.13 * k : Math.max(0, 0.61 * (4 - k));
        if (st.still && Math.abs(k) < 0.02) opacity = 0;
        put(el, s.w, x, bottom, scale, opacity, Math.min(0.9 * k, 3.2), 1000 - Math.round(10 * k));
      });
    }

    function renderAll() {
      if (!st.W) return;
      if (st.mode === "ring") renderRing();
      else renderClassic();
    }

    function setStill(v: boolean) {
      if (st.still === v) return;
      st.still = v;
      section.classList.toggle("rw--still", v);
      if (v) renderAll();
    }

    /* ---------- loop ---------- */
    function frame(t: number) {
      st.raf = 0;
      const dt = Math.min(0.034, st.last ? (t - st.last) / 1000 : 1 / 60);
      st.last = t;
      let moving = false;
      if (st.mode === "ring") {
        if (reduce && !st.dragging) {
          st.cur = st.target;
          st.vel = 0;
        } else {
          const h = dt / 3;
          for (let i = 0; i < 3; i++) {
            const acc = -K * (st.cur - st.target) - C * st.vel;
            st.vel += acc * h;
            st.cur += st.vel * h;
          }
          if (Math.abs(st.cur - st.target) <= 0.0005 && Math.abs(st.vel) <= 0.0005 && !st.dragging) {
            st.cur = st.target;
            st.vel = 0;
          } else moving = true;
        }
      } else {
        lane.forEach((s, a) => {
          const goal = wrapN(a - st.target);
          if (Math.abs(goal - s.goal) > N / 2 && !st.dragging) {
            s.trip = true;
            s.from = s.x;
          }
          s.goal = goal;
          if (reduce && !st.dragging) {
            s.x = s.g = goal;
            s.v = 0;
            s.trip = false;
            return;
          }
          const tau = st.dragging ? 0.016 : s.trip ? 0.1 : 0.03 + 0.04 * Math.min(goal, 4);
          // continuous target while dragging (no wrap jumps)
          const dragGoal = st.dragging ? a - st.target - Math.round((a - st.target - s.g) / N) * N : goal;
          s.g += (dragGoal - s.g) * (1 - Math.exp(-dt / tau));
          const h = dt / 3;
          for (let i = 0; i < 3; i++) {
            const acc = -K * (s.x - s.g) - C * s.v;
            s.v += acc * h;
            s.x += s.v * h;
          }
          if (s.trip && Math.abs(s.x - goal) < 0.02) s.trip = false;
          if (Math.abs(s.x - goal) <= 0.0006 && Math.abs(s.v) <= 0.0006 && Math.abs(s.g - goal) <= 0.0006 && !st.dragging) {
            s.x = s.g = goal;
            s.v = 0;
            s.trip = false;
          } else moving = true;
        });
        st.cur = st.target;
      }
      if (moving || st.dragging) setStill(false);
      renderAll();
      if (moving || st.dragging) kick();
      else {
        st.last = 0;
        setStill(true);
      }
    }
    function kick() {
      if (!st.raf && st.visible && !document.hidden) st.raf = requestAnimationFrame(frame);
    }

    /* ---------- index / navigation ---------- */
    let first = true;
    function applyIndex(i: number) {
      const changed = i !== st.index || first;
      st.index = i;
      // keyboard reachability of nearby bodies
      bodies.forEach((b, a) => {
        let k = wrapN(a - st.target);
        if (st.mode === "ring" && k > N / 2) k -= N;
        const near = k !== 0 && Math.abs(k) <= (st.mode === "ring" ? 2 : 3);
        const hit = b.querySelector<HTMLElement>(".rw__hit");
        if (hit) hit.tabIndex = near ? 0 : -1;
        b.setAttribute("aria-hidden", near ? "false" : "true");
      });
      if (!changed) return;
      const silent = first;
      first = false;
      if (st.zoomed) closeZoom();
      section.style.setProperty("--rw-progress", ((i + 1) / n).toFixed(3));
      heroes.forEach((h, a) => {
        const on = a === i;
        h.classList.toggle("was", h.classList.contains("is-on") && !on);
        h.classList.toggle("is-on", on);
        h.setAttribute("aria-hidden", on ? "false" : "true");
        const z = h.querySelector<HTMLElement>("[data-rw-zoom]");
        if (z) z.tabIndex = on ? 0 : -1;
      });
      ticks.forEach((t, a) => {
        t.setAttribute("aria-current", a === i ? "true" : "false");
        t.classList.toggle("is-past", a < i);
      });
      if (!silent && !reduce) {
        stage.classList.remove("is-sweep");
        void stage.offsetWidth;
        stage.classList.add("is-sweep");
      }
      if (!silent) {
        setIndex(i);
        setPanelSwap((s) => s + 1);
        cbRef.current.onIndexChange(i);
      }
      restartAuto();
      kick();
    }
    function moveTo(T: number) {
      st.target = T;
      setStill(false);
      applyIndex(wrapN(Math.round(T)) % n);
      kick();
    }
    const next = () => moveTo(Math.round(st.target) + 1);
    const prev = () => moveTo(Math.round(st.target) - 1);
    function go(i: number) {
      let d = (((i - st.index) % n) + n) % n;
      if (d > n / 2) d -= n;
      moveTo(Math.round(st.target) + d);
    }

    /* ---------- autoplay ---------- */
    function restartBar() {
      ticks.forEach((t) => t.classList.remove("is-run"));
      void section.offsetWidth;
      ticks[st.index]?.classList.add("is-run");
    }
    function restartAuto() {
      clearTimeout(st.timer as number);
      if (!st.playing) return;
      restartBar();
      st.timer = setTimeout(() => {
        if (st.playing && st.visible && !st.dragging && !document.hidden && !st.panelHover && !st.zoomed && !st.engaged) next();
        else restartAuto();
      }, SPEED);
    }
    function play(on: boolean) {
      st.playing = on;
      section.classList.toggle("is-playing", on);
      section.querySelector("[data-rw-auto]")?.setAttribute("aria-pressed", on ? "true" : "false");
      if (on) restartAuto();
      else {
        clearTimeout(st.timer as number);
        ticks.forEach((t) => t.classList.remove("is-run"));
      }
    }
    function engage() {
      st.engaged = true;
      play(false);
    }
    function togglePlay() {
      if (!st.playing) st.engaged = false;
      play(!st.playing);
    }

    /* ---------- "View" popup (FLIP grow from the runway) ---------- */
    let lbModel: HTMLElement | null = null;
    let lbTimer = 0 as number | ReturnType<typeof setTimeout>;
    function openZoom() {
      const hero = heroes[st.index];
      if (!hero || st.zoomed) return;
      engage();
      clearTimeout(lbTimer as number);
      lbStage.innerHTML = "";
      const srcFig = hero.querySelector<HTMLElement>(".rw__figure")!;
      const a = srcFig.getBoundingClientRect();
      const wrap = document.createElement("div");
      wrap.className = "rw__lb-model";
      const shadow = hero.querySelector(".rw__shadow")?.cloneNode(true);
      const fig = srcFig.cloneNode(true) as HTMLElement;
      fig.querySelector("[data-rw-zoom]")?.remove();
      fig.querySelectorAll<HTMLElement>(".rw__pin").forEach((p) => (p.tabIndex = 0));
      fig.querySelectorAll("img").forEach((im) => {
        im.loading = "eager";
        im.classList.add("is-decoded");
      });
      if (shadow) wrap.appendChild(shadow);
      wrap.appendChild(fig);
      lbStage.appendChild(wrap);
      const sr = lbStage.getBoundingClientRect();
      const h = Math.max(160, Math.min(sr.height, sr.width / FIGURE_AR));
      wrap.style.setProperty("--rw-model-h", `${h}px`);
      lbModel = wrap;
      section.classList.add("rw--zoom");
      lb.setAttribute("aria-hidden", "false");
      st.zoomed = true;
      zoomCbRef.current(true);
      if (!reduce) {
        const b = fig.getBoundingClientRect();
        wrap.style.transformOrigin = "0 100%";
        wrap.style.transition = "none";
        wrap.style.transform = `translate3d(${a.left - b.left}px, ${a.bottom - b.bottom}px, 0) scale(${a.height / b.height})`;
        void wrap.offsetWidth;
        wrap.style.transition = "";
        wrap.style.transform = "";
      }
      section.querySelector<HTMLElement>("[data-rw-zoom-close]")?.focus({ preventScroll: true });
    }
    function closeZoom() {
      if (!st.zoomed) return;
      st.zoomed = false;
      const hero = heroes[st.index];
      const fig = lbModel?.querySelector<HTMLElement>(".rw__figure");
      const srcFig = hero?.querySelector<HTMLElement>(".rw__figure");
      if (lbModel && fig && srcFig && !reduce) {
        const a = srcFig.getBoundingClientRect();
        const b = fig.getBoundingClientRect();
        lbModel.style.transform = `translate3d(${a.left - b.left}px, ${a.bottom - b.bottom}px, 0) scale(${a.height / Math.max(1, b.height)})`;
      }
      section.classList.remove("rw--zoom");
      lb.setAttribute("aria-hidden", "true");
      zoomCbRef.current(false);
      const hadFocus = lb.contains(document.activeElement);
      lbTimer = setTimeout(() => {
        lbStage.innerHTML = "";
        lbModel = null;
      }, 950);
      if (hadFocus) stage.focus({ preventScroll: true });
      restartAuto();
    }

    engineRef.current = { go, next, prev, togglePlay, engage, openZoom, closeZoom };

    /* ---------- drag / swipe ---------- */
    const drag = { down: false, id: 0, x: 0, y: 0, t: 0, samples: [] as { x: number; time: number }[], active: false, lastDrag: 0 };
    function onDown(e: PointerEvent) {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      if (st.zoomed) return;
      drag.down = true;
      drag.active = false;
      drag.id = e.pointerId;
      drag.x = e.clientX;
      drag.y = e.clientY;
      drag.t = st.target;
      drag.samples = [{ x: e.clientX, time: e.timeStamp }];
    }
    function onMove(e: PointerEvent) {
      if (!drag.down || e.pointerId !== drag.id) return;
      if (e.pointerType === "mouse" && e.buttons === 0) return onUp(e);
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      if (!drag.active) {
        if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
          drag.down = false;
          return;
        }
        if (Math.abs(dx) > 8 && Math.abs(dx) > 1.2 * Math.abs(dy)) {
          drag.active = true;
          st.dragging = true;
          section.classList.add("is-dragging");
          try {
            stage.setPointerCapture(e.pointerId);
          } catch {}
        } else return;
      }
      drag.samples.push({ x: e.clientX, time: e.timeStamp });
      if (drag.samples.length > 6) drag.samples.shift();
      st.target = drag.t - dx / st.unit;
      kick();
    }
    function onUp(e: PointerEvent) {
      if (!drag.down) return;
      drag.down = false;
      if (!drag.active) return;
      drag.active = false;
      st.dragging = false;
      drag.lastDrag = performance.now();
      section.classList.remove("is-dragging");
      const s = drag.samples;
      const f = s[0];
      const l = s[s.length - 1];
      const vx = l && f && l.time !== f.time ? (l.x - f.x) / (l.time - f.time) : 0;
      const dx = e.clientX - drag.x;
      const from = Math.round(drag.t);
      if (st.mobile) {
        if (Math.abs(dx) > 30 || Math.abs(vx) > 0.3) moveTo(from - (dx > 0 ? 1 : -1));
        else moveTo(from);
      } else {
        let i = Math.round(st.target - (vx * 160) / st.unit);
        if (i === from && Math.abs(vx) > 0.3) i = from - Math.sign(vx);
        i = clamp(i, from - 2, from + 2);
        moveTo(i);
      }
    }
    const suppressClick = (e: MouseEvent) => {
      if (performance.now() - drag.lastDrag < 60) {
        e.stopPropagation();
        e.preventDefault();
      }
    };

    /* ---------- wheel & keys ---------- */
    let wheelAcc = 0;
    let wheelLock = 0;
    function onWheel(e: WheelEvent) {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      if (performance.now() < wheelLock) return;
      wheelAcc += e.deltaX;
      if (Math.abs(wheelAcc) > 45) {
        if (wheelAcc > 0) next();
        else prev();
        wheelAcc = 0;
        wheelLock = performance.now() + 520;
      }
    }
    function onStageKey(e: KeyboardEvent) {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        next();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        prev();
      }
    }
    function onSectionKey(e: KeyboardEvent) {
      if (e.key === "Escape" && st.zoomed) closeZoom();
    }

    /* ---------- clicks (delegated) ---------- */
    function onClick(e: MouseEvent) {
      const t = e.target as HTMLElement;
      if (t.closest("[data-rw-zoom-close]")) return closeZoom();
      if (st.zoomed && lb.contains(t) && !t.closest(".rw__lb-model, .rw__lb-top, .rw__lb-slides, .rw__lb-rail, .rw__lb-arrow")) return closeZoom();
      const pin = t.closest<HTMLElement>(".rw__pin");
      if (pin) {
        engage();
        const wasHot = pin.classList.contains("is-hot");
        section.querySelectorAll(".rw__pin.is-hot").forEach((p) => p.classList.remove("is-hot"));
        if (!wasHot) pin.classList.add("is-hot");
        return;
      }
      if (t.closest("[data-rw-zoom]")) return openZoom();
      if (t.closest("[data-rw-next]")) return next();
      if (t.closest("[data-rw-prev]")) return prev();
      const tick = t.closest<HTMLElement>("[data-rw-tick]");
      if (tick) return go(Number(tick.dataset.rwTick));
      if (t.closest("[data-rw-auto]")) return togglePlay();
      const hit = t.closest<HTMLElement>("[data-rw-go]");
      if (hit) {
        const a = Number(hit.dataset.rwGo);
        let k = wrapN(a - Math.round(st.target));
        if (k > N / 2) k -= N;
        if (k !== 0) moveTo(Math.round(st.target) + k);
        else openZoom();
        return;
      }
      if (t.closest(".rw__panel") && t.closest("button, a, input, select, label, li")) engage();
    }

    /* ---------- custom cursor ---------- */
    let cx = 0, cy = 0, tx = 0, ty = 0, cRaf = 0, cOn = false;
    function cursorLoop() {
      cRaf = 0;
      const f = reduce ? 1 : 0.18;
      cx += (tx - cx) * f;
      cy += (ty - cy) * f;
      if (cursor) cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      if (Math.hypot(tx - cx, ty - cy) > 0.2) cRaf = requestAnimationFrame(cursorLoop);
    }
    function onCursorMove(e: PointerEvent) {
      if (!cursor || e.pointerType !== "mouse") return;
      const r = stage.getBoundingClientRect();
      tx = e.clientX - r.left;
      ty = e.clientY - r.top;
      if (!cOn) {
        cx = tx;
        cy = ty;
        cOn = true;
        cursor.classList.add("is-on");
      }
      const t = e.target as HTMLElement;
      const over3d = !!t.closest(".rw__3d");
      cursor.classList.toggle("is-on", !over3d);
      if (over3d) return;
      cursor.classList.toggle("is-view", !st.dragging && !!t.closest("[data-rw-zoom]"));
      cursor.classList.toggle("is-link", !st.dragging && !!t.closest(".rw__pin, .rw__hit"));
      if (!cRaf) cRaf = requestAnimationFrame(cursorLoop);
    }
    function onCursorLeave() {
      cOn = false;
      cursor?.classList.remove("is-on", "is-link", "is-view");
    }
    if (fine && !reduce && cursor) section.classList.add("rw--cursor");
    else cursor?.remove();

    /* ---------- live 3D layer ---------- */
    const on3dDown = (e: PointerEvent) => {
      e.stopPropagation();
      if (!(e.target as HTMLElement).closest("[data-rw-zoom]")) engage();
    };
    layer3d?.addEventListener("pointerdown", on3dDown);

    /* ---------- panel hover holds autoplay ---------- */
    const panel = section.querySelector<HTMLElement>(".rw__panel");
    const onPanelEnter = (e: PointerEvent) => {
      if (e.pointerType === "mouse") st.panelHover = true;
    };
    const onPanelLeave = () => {
      st.panelHover = false;
      restartAuto();
    };

    /* ---------- observers & listeners ---------- */
    const io = new IntersectionObserver(([en]) => {
      st.visible = en.isIntersecting;
      if (st.visible) kick();
    });
    io.observe(section);
    const revealIo = new IntersectionObserver(
      ([en]) => {
        if (!en.isIntersecting) return;
        revealIo.disconnect();
        requestAnimationFrame(() => requestAnimationFrame(() => section.classList.add("is-revealed")));
      },
      { rootMargin: "0px 0px -22% 0px" }
    );
    section.classList.add("rw--js");
    if (reduce) section.classList.add("is-revealed");
    else revealIo.observe(section);

    let rT = 0 as number | ReturnType<typeof setTimeout>;
    const onResize = () => {
      clearTimeout(rT as number);
      rT = setTimeout(measure, 120);
    };
    const ro = new ResizeObserver(() => measure());
    ro.observe(stage);
    const onVis = () => {
      if (!document.hidden) kick();
    };

    stage.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    stage.addEventListener("click", suppressClick, true);
    stage.addEventListener("wheel", onWheel, { passive: false });
    stage.addEventListener("keydown", onStageKey);
    section.addEventListener("keydown", onSectionKey);
    section.addEventListener("click", onClick);
    stage.addEventListener("pointermove", onCursorMove);
    stage.addEventListener("pointerleave", onCursorLeave);
    panel?.addEventListener("pointerenter", onPanelEnter);
    panel?.addEventListener("pointerleave", onPanelLeave);
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVis);

    // decode images → show
    section.querySelectorAll<HTMLImageElement>(".rw__art img").forEach((img) => {
      const show = () => img.classList.add("is-decoded");
      if (img.complete && img.naturalWidth) img.decode?.().then(show, show) ?? show();
      else img.addEventListener("load", () => (img.decode ? img.decode().then(show, show) : show()), { once: true });
    });

    measure();
    applyIndex(initialIndex);
    if (!reduce) play(true);
    kick();

    return () => {
      cancelAnimationFrame(st.raf);
      cancelAnimationFrame(cRaf);
      clearTimeout(st.timer as number);
      clearTimeout(rT as number);
      clearTimeout(lbTimer as number);
      io.disconnect();
      revealIo.disconnect();
      ro.disconnect();
      stage.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      stage.removeEventListener("click", suppressClick, true);
      stage.removeEventListener("wheel", onWheel);
      stage.removeEventListener("keydown", onStageKey);
      section.removeEventListener("keydown", onSectionKey);
      section.removeEventListener("click", onClick);
      stage.removeEventListener("pointermove", onCursorMove);
      stage.removeEventListener("pointerleave", onCursorLeave);
      layer3d?.removeEventListener("pointerdown", on3dDown);
      panel?.removeEventListener("pointerenter", onPanelEnter);
      panel?.removeEventListener("pointerleave", onPanelLeave);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVis);
      engineRef.current = null;
    };
    // The engine is built once; product data is static for the page's lifetime.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ------------------------------------------------------------------ */
  /* Panel actions                                                       */
  /* ------------------------------------------------------------------ */
  const addFinish = (p: CrystalProduct, variantId: string) => {
    const key = `${p.id}:${variantId}`;
    if (added[key] || loadingKey) return;
    setLoadingKey(key);
    // brief loading state for feedback; the add itself is synchronous in the store
    window.setTimeout(() => {
      cbRef.current.onAddFinish(p, variantId);
      setLoadingKey(null);
      setAdded((m) => ({ ...m, [key]: true }));
      if (navigator.vibrate && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) navigator.vibrate(12);
    }, 420);
  };
  const addToBag = () => {
    cbRef.current.onAddToBag(active, activeVariant.id, qty);
    setBagDone(true);
    window.setTimeout(() => setBagDone(false), 1800);
  };

  useEffect(() => {
    setQty(1);
    setBagDone(false);
  }, [index]);

  const wish = props.isWishlisted(active.id);

  // Popup gallery: interactive 3D first (when the specimen has a model), then the
  // annotated specimen view with pins, then every studio photograph.
  type Slide = { kind: "3d" | "notes" | "photo"; src?: string; label: string };
  const slides: Slide[] = [
    ...(active.has3DModel ? [{ kind: "3d" as const, label: "3D" }] : []),
    { kind: "notes" as const, label: "Notes" },
    ...active.images.map((src, i) => ({ kind: "photo" as const, src, label: `Photo ${i + 1}` })),
  ];
  const cur = slides[Math.min(slide, slides.length - 1)];
  const stepSlide = (d: number) => setSlide((i) => (i + d + slides.length) % slides.length);
  useEffect(() => {
    if (!lbOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") stepSlide(1);
      else if (e.key === "ArrowLeft") stepSlide(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lbOpen, slides.length]);

  return (
    <section ref={sectionRef} className="rw" aria-label="Specimen viewer">
      <div className="rw__sticky">
        <div className="rw__grid">
          <div className="rw__left">
            <div
              ref={stageRef}
              className="rw__stage"
              tabIndex={0}
              role="region"
              aria-roledescription="carousel"
              aria-label="Specimens — use arrow keys or swipe to change specimen"
            >
              <div className="rw__actors">
                {products.map((p, a) => (
                  <div key={p.id} className="rw__model" data-rw-model data-index={a} aria-hidden="true">
                    <span className="rw__shadow" />
                    <div className="rw__figure" style={{ ["--rw-ar" as string]: FIGURE_AR }}>
                      <div className="rw__art">
                        <img src={cutoutFor(p)} alt={p.name} draggable={false} decoding="async" loading={Math.abs(a - initialIndex) <= 2 ? "eager" : "lazy"} />
                        <button className="rw__hit" data-rw-go={a} aria-label={`Specimen ${a + 1}: ${p.name}`} tabIndex={-1} type="button" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className={cn("rw__3d rw__viewer", active.has3DModel && "is-on")} data-rw-3d aria-label={`Interactive 3D view of ${active.name}`}>
                <InteractiveCrystalViewer
                  initialVariant={active.shaderVariant}
                  showVariantSwitcher={false}
                  transparentBackground
                  heightClass="h-full"
                />
                <button type="button" className="rw__3d-view" data-rw-zoom>
                  Specimen notes
                </button>
              </div>
              <div className="rw__heroes">
                {products.map((p, a) => (
                  <div key={p.id} className={cn("rw__hero", a === initialIndex && "is-on")} data-rw-hero data-index={a} aria-hidden={a !== initialIndex}>
                    <div className="rw__morph">
                      <span className="rw__shadow" />
                      <div className="rw__figure" style={{ ["--rw-ar" as string]: FIGURE_AR }}>
                        <div className="rw__art">
                          <img src={cutoutFor(p)} alt={p.name} draggable={false} decoding="async" loading={a === initialIndex ? "eager" : "lazy"} />
                          <button className="rw__zoom" data-rw-zoom aria-label={`View specimen: ${p.name}`} tabIndex={a === initialIndex ? 0 : -1} type="button" />
                          <div className="rw__pins">
                            {pinsFor(p).map((pin, k) => (
                              <button
                                key={k}
                                type="button"
                                className="rw__pin"
                                data-tip={pin.tip}
                                style={{ left: `${pin.l}%`, top: `${pin.t}%`, ["--pi" as string]: k + 1 }}
                                aria-label={`${k + 1}: ${pin.tip}`}
                                tabIndex={-1}
                              >
                                <span className="rw__pin-dot">{k + 1}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <span className="rw__sweep" />
              <span className="rw__cursor" data-rw-cursor aria-hidden>
                <span className="rw__cursor-in">
                  <span className="rw__cursor-label rw__cursor-drag">Drag</span>
                  <span className="rw__cursor-label rw__cursor-view">View</span>
                </span>
              </span>
              <span className="rw__walk" aria-hidden>
                <span className="rw__walk-line" />
              </span>
            </div>

            <div className="rw__head">
              <div className="rw__intro">
                <nav className="rw__crumbs" aria-label="Breadcrumb">
                  <Link href="/shop">Archive</Link>
                  <span aria-hidden>/</span>
                  <Link href={`/shop?collection=${active.collectionSlug}`}>{active.category}</Link>
                  <span aria-hidden>·</span>
                  <span>{active.origin}</span>
                </nav>
                <h1 className="rw__title">{active.name}</h1>
                <p className="rw__sub">{active.subtitle}</p>
              </div>
              <span className="rw__sr" aria-live="polite" aria-atomic="true">
                {`Specimen ${index + 1}: ${active.name}`}
              </span>
            </div>

            <div className="rw__controls">
              <button className="rw__icon" data-rw-prev aria-label="Previous specimen" type="button">
                <ArrowLeft />
              </button>
              <div className="rw__ticks">
                {products.map((p, a) => (
                  <button
                    key={p.id}
                    type="button"
                    // is-past / aria-current / is-run are owned by the motion engine (it restarts the
                    // autoplay bar on the live element), so React only sets the initial state here.
                    className={cn("rw__tick", a < initialIndex && "is-past")}
                    data-rw-tick={a}
                    aria-current={a === initialIndex ? "true" : "false"}
                    aria-label={`Specimen ${a + 1}: ${p.name}`}
                  >
                    <span className="rw__tick-bar" />
                    <span className="rw__tick-label">
                      {pad2(a + 1)}
                      <span className="rw__tick-name">{"  " + p.name}</span>
                    </span>
                  </button>
                ))}
              </div>
              <button className="rw__icon rw__auto" data-rw-auto aria-pressed="false" aria-label="Autoplay" type="button">
                <svg className="rw__i-play" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                  <path d="M7 4.5v15l12.5-7.5z" />
                </svg>
                <svg className="rw__i-pause" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                  <path d="M6.5 4.5h3.5v15H6.5zM14 4.5h3.5v15H14z" />
                </svg>
              </button>
              <button className="rw__icon" data-rw-next aria-label="Next specimen" type="button">
                <ArrowRight />
              </button>
            </div>

            <div className="rw__lb" data-rw-lb data-slide={cur.kind} role="region" aria-label="View specimen" aria-hidden="true">
              <div className="rw__lb-stage" data-rw-lb-stage />
              {lbOpen && cur.kind !== "notes" && (
                <div className="rw__lb-slides" key={`${active.id}-${slide}`}>
                  {cur.kind === "3d" ? (
                    <div className="rw__lb-3d rw__viewer">
                      <InteractiveCrystalViewer
                        initialVariant={active.shaderVariant}
                        showVariantSwitcher={false}
                        transparentBackground
                        heightClass="h-full"
                      />
                    </div>
                  ) : (
                    <img className="rw__lb-photo" src={cur.src} alt={`${active.name} — ${cur.label}`} />
                  )}
                </div>
              )}
              {lbOpen && slides.length > 1 && (
                <>
                  <button type="button" className="rw__lb-arrow is-prev" aria-label="Previous view" onClick={() => stepSlide(-1)}>
                    <ArrowLeft />
                  </button>
                  <button type="button" className="rw__lb-arrow is-next" aria-label="Next view" onClick={() => stepSlide(1)}>
                    <ArrowRight />
                  </button>
                  <div className="rw__lb-rail" role="tablist" aria-label="Specimen views">
                    {slides.map((sl, i) => (
                      <button
                        key={sl.kind + i}
                        type="button"
                        role="tab"
                        aria-selected={i === slide}
                        aria-label={sl.kind === "3d" ? "Interactive 3D model" : sl.kind === "notes" ? "Specimen notes" : sl.label}
                        className={cn("rw__lb-thumb", i === slide && "is-on", sl.kind === "3d" && "is-3d")}
                        onClick={() => setSlide(i)}
                      >
                        {sl.kind === "3d" ? (
                          <span>3D</span>
                        ) : (
                          <img src={sl.kind === "notes" ? cutoutFor(active) : sl.src} alt="" />
                        )}
                      </button>
                    ))}
                  </div>
                </>
              )}
              <div className="rw__lb-top">
                <p className="rw__lb-cap">
                  <span className="rw__lb-kicker">Specimen {pad2(index + 1)}</span>
                  <span className="rw__lb-name">{active.name}</span>
                </p>
                <button className="rw__lb-close" data-rw-zoom-close aria-label="Close" type="button">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
                    <path d="M5 5l14 14M19 5L5 19" />
                  </svg>
                </button>
              </div>
              <p className="rw__lb-hint">Tap a dot to explore the specimen</p>
            </div>
          </div>

          <aside className="rw__panel" aria-label="Presentation and plinth">
            <div className="rw__panel-inner">
              <div className="rw__panel-head">
                <h2 className="rw__panel-title">Presentation &amp; Plinth</h2>
                <span key={`l${panelSwap}`} className={cn("rw__label", panelSwap > 0 && "is-swap")}>
                  {active.variants.length} finishes
                </span>
              </div>

              <div key={`p${panelSwap}`} className="rw__look-panel is-in">
                <div className="rw__mhead">
                  <span className="rw__mhead-title">{active.name}</span>
                  <span className="rw__label">{active.variants.length} finishes</span>
                </div>
                <ul className="rw__items" role="list">
                  {active.variants.map((v, k) => {
                    const key = `${active.id}:${v.id}`;
                    const isSel = selected[active.id] === v.id;
                    const price = active.price + v.priceDelta;
                    return (
                      <li
                        key={v.id}
                        className={cn(
                          "rw__item",
                          isSel && "is-selected",
                          loadingKey === key && "is-loading",
                          added[key] && "is-added"
                        )}
                        style={{ ["--i" as string]: k + 1 }}
                        onClick={(e) => {
                          if ((e.target as HTMLElement).closest(".rw__add")) return;
                          setSelected((m) => ({ ...m, [active.id]: v.id }));
                        }}
                        aria-selected={isSel}
                      >
                        <span className="rw__media" aria-hidden>
                          <img src={active.images[0]} alt="" loading="lazy" />
                          <span className="rw__num">{k + 1}</span>
                        </span>
                        <span className="rw__info">
                          <span className="rw__type">{v.finish}</span>
                          <button type="button" className="rw__name"
                            onClick={() => setSelected((m) => ({ ...m, [active.id]: v.id }))}>
                            {v.label}
                          </button>
                          <span className="rw__price">
                            <span>{formatPrice(price)}</span>
                            {v.priceDelta > 0 && <span style={{ color: "var(--rw-muted)" }}>+{formatPrice(v.priceDelta)}</span>}
                            {isSel && <span className="rw__check-sel">Selected</span>}
                          </span>
                        </span>
                        <button
                          type="button"
                          className="rw__add"
                          aria-label={added[key] ? `Added to bag: ${v.label}` : `Add to bag: ${active.name} with ${v.label}`}
                          onClick={() => addFinish(active, v.id)}
                          disabled={!!added[key]}
                        >
                          <svg className="rw__i-plus" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden>
                            <path d="M12 4v16M4 12h16" />
                          </svg>
                          <svg className="rw__i-check" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
                            <path d="M4.5 12.5l5 5L19.5 7" />
                          </svg>
                          <svg className="rw__i-spin" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
                            <path d="M12 3a9 9 0 1 1-9 9" />
                          </svg>
                        </button>
                      </li>
                    );
                  })}
                </ul>

                <div className="rw__bundle">
                  <p className="rw__msg" role="status" aria-live="polite">
                    {bagDone ? `${active.name} added to your bag` : ""}
                  </p>
                  <div className="rw__bundle-row">
                    <div className="rw__bundle-copy">
                      <span className="rw__bundle-title">{activeVariant.label}</span>
                      <span className="rw__bundle-note">{activeVariant.finish}</span>
                    </div>
                    <strong className="rw__bundle-price">{formatPrice(total)}</strong>
                  </div>
                  <div className="rw__buy-row">
                    <div className="rw__qty" aria-label="Quantity">
                      <button type="button" aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
                      <span aria-live="polite">{qty}</span>
                      <button type="button" aria-label="Increase quantity" onClick={() => setQty((q) => q + 1)}>+</button>
                    </div>
                    <button type="button" className={cn("rw__cta", bagDone && "is-done")} onClick={addToBag}>
                      <span>{bagDone ? "Added to bag" : "Add to bag"}</span>
                      {!bagDone && <ArrowRight w={22} h={12} />}
                    </button>
                    <button
                      type="button"
                      className={cn("rw__heart", wish && "is-on")}
                      aria-label={wish ? "Remove from wishlist" : "Save to wishlist"}
                      aria-pressed={wish}
                      onClick={() => props.onToggleWishlist(active.id)}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill={wish ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.5" aria-hidden>
                        <path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z" />
                      </svg>
                    </button>
                  </div>
                  <button type="button" className="rw__secondary" onClick={() => props.onBuyNow(active, activeVariant.id, qty)}>
                    Buy now · Proceed to checkout
                  </button>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
