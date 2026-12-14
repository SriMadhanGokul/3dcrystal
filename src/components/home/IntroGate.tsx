"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Homepage preloader gate.
 *
 * Until the crystal assembly intro has finished, every part of the site is
 * hidden on the plain base background and scrolling is locked — only the hero
 * crystal canvas is visible. When CrystalAssemblyIntro dispatches
 * INTRO_COMPLETE_EVENT, the existing content fades in and the plain backdrop
 * fades away to reveal the hero's usual background.
 *
 * The gating CSS is server-rendered, so nothing flashes before the intro starts.
 * Once done, `intro-done` stays on <html> for the rest of the visit, so
 * client-side navigation back to Home shows the site immediately.
 */

export const INTRO_COMPLETE_EVENT = "hilyonix:intro-complete";
const SAFETY_TIMEOUT_MS = 25000; // never keep the site hidden if the 3D model can't load
const REVEAL_MS = 900;

const GATE_CSS = `
html:not(.intro-done) body { overflow: hidden; }
html:not(.intro-done) body * { visibility: hidden !important; }
html:not(.intro-done) #hero-intro-band canvas,
html:not(.intro-done) [data-intro-backdrop] { visibility: visible !important; }
html.intro-reveal header,
html.intro-reveal #hero-intro-band > :not(:first-child),
html.intro-reveal #hero-intro-band > :first-child > :not(:first-child) {
  animation: hilyonix-intro-reveal ${REVEAL_MS}ms cubic-bezier(0.22, 1, 0.36, 1) both;
}
@keyframes hilyonix-intro-reveal { from { opacity: 0; } to { opacity: 1; } }
`;

type Phase = "intro" | "reveal" | "done";

export function IntroGate() {
  const [phase, setPhase] = useState<Phase>(() =>
    typeof document !== "undefined" && document.documentElement.classList.contains("intro-done") ? "done" : "intro"
  );

  const reveal = useCallback(() => {
    const root = document.documentElement;
    if (root.classList.contains("intro-done")) return;
    root.classList.add("intro-done", "intro-reveal");
    setPhase("reveal");
    window.setTimeout(() => {
      root.classList.remove("intro-reveal");
      setPhase("done");
      ScrollTrigger.refresh();
    }, REVEAL_MS + 50);
  }, []);

  useEffect(() => {
    if (phase !== "intro") return;
    const root = document.documentElement;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      root.classList.add("intro-done");
      setPhase("done");
      return;
    }

    window.scrollTo(0, 0);
    window.addEventListener(INTRO_COMPLETE_EVENT, reveal);
    const safety = window.setTimeout(reveal, SAFETY_TIMEOUT_MS);
    return () => {
      window.removeEventListener(INTRO_COMPLETE_EVENT, reveal);
      window.clearTimeout(safety);
    };
  }, [phase, reveal]);

  if (phase === "done") return null;

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: GATE_CSS }} />
      {/* Plain background: sits under the crystal canvas (z-10) and fades out on reveal */}
      <div
        data-intro-backdrop
        aria-hidden
        className="fixed inset-0 z-[5] pointer-events-none bg-[#06040A]"
        style={{ opacity: phase === "reveal" ? 0 : 1, transition: `opacity ${REVEAL_MS}ms cubic-bezier(0.22, 1, 0.36, 1)` }}
      />
    </>
  );
}
