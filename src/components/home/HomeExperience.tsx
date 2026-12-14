"use client";

import React, { useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, ArrowUpRight, Heart, ShoppingBag, Box } from "lucide-react";
import { PRODUCTS, COLLECTIONS, CrystalProduct, formatPrice } from "@/data/crystals";
import { useStore } from "@/context/StoreContext";
import { NewsletterSection } from "./NewsletterSection";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

const HeroScrollScene = dynamic(
  () => import("@/components/three/HeroScrollScene"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex items-center justify-center">
        <div className="w-40 h-40 border border-[#C084FC]/30 animate-pulse" />
      </div>
    ),
  }
);

const InteractiveCrystalViewer = dynamic(
  () => import("@/components/three/InteractiveCrystalViewer"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[520px] bg-[#0B0614] border border-white/15 flex items-center justify-center text-xs uppercase tracking-[0.22em] text-[#F7C978]/80">
        Loading Interactive 3D Specimen…
      </div>
    ),
  }
);

const JEWEL_GOLD_GRADIENT =
  "bg-gradient-to-r from-[#FFF7EA] via-[#F7C978] to-[#F472B6] bg-clip-text text-transparent";
const PRISM_VIOLET_GRADIENT =
  "bg-gradient-to-r from-[#F9F4FF] via-[#C084FC] to-[#F472B6] bg-clip-text text-transparent";
const OPAL_PRISM_GRADIENT =
  "bg-gradient-to-r from-[#7DD3FC] via-[#C084FC] to-[#F7C978] bg-clip-text text-transparent";

function JewelSpecimenCard({
  product,
  aspect = "portrait",
}: {
  product: CrystalProduct;
  aspect?: "portrait" | "landscape";
}) {
  const { addToCart, toggleWishlist, isWishlisted, hydrated } = useStore();
  const wishlisted = hydrated && isWishlisted(product.id);

  return (
    <article className="group relative flex flex-col border border-white/12 bg-gradient-to-b from-white/[0.045] to-white/[0.015] backdrop-blur-md hover:border-[#F7C978]/55 hover:shadow-[0_12px_50px_rgba(168,85,247,0.16)] transition-all duration-500">
      <div
        className={cn(
          "relative overflow-hidden bg-[#0E0817]",
          aspect === "landscape" ? "aspect-[5/4]" : "aspect-[4/5]"
        )}
      >
        <Link href={`/products/${product.slug}`} className="block w-full h-full">
          <img
            src={product.images[0]}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-700 ease-luxury group-hover:scale-[1.04]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#06040A]/85 via-transparent to-transparent opacity-70 group-hover:opacity-45 transition-opacity duration-500" />
        </Link>

        {product.has3DModel && (
          <div className="absolute top-4 left-4 pointer-events-none">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#06040A]/80 backdrop-blur-md border border-[#C084FC]/45 text-[10px] font-sans font-semibold uppercase tracking-[0.18em] text-[#F7C978]">
              <Box className="w-3 h-3 text-[#C084FC]" />
              3D View
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className={cn(
            "absolute top-4 right-4 p-2.5 border backdrop-blur-md transition-all duration-300",
            wishlisted
              ? "bg-gradient-to-br from-[#F7C978] to-[#F472B6] border-[#F7C978] text-[#06040A]"
              : "bg-[#06040A]/70 border-white/15 text-[#FAF6F0] hover:border-[#F472B6] hover:text-[#F472B6]"
          )}
        >
          <Heart className={cn("w-4 h-4 stroke-[1.5]", wishlisted && "fill-current")} />
        </button>
      </div>

      <div className="p-6 flex-1 flex flex-col justify-between gap-5">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <span className={cn("text-[10px] font-sans font-semibold uppercase tracking-[0.22em]", JEWEL_GOLD_GRADIENT)}>
              {product.category}
            </span>
            <span className="text-[11px] font-sans text-[#B4A9BE]">{product.weight}</span>
          </div>

          <Link href={`/products/${product.slug}`} className="block">
            <h3 className="text-display-product text-[#FAF6F0] group-hover:text-[#F7C978] transition-colors duration-300">
              {product.name}
            </h3>
          </Link>

          <p className="text-xs leading-relaxed text-[#C4BBCB] line-clamp-2">
            {product.shortDescription}
          </p>
        </div>

        <div className="pt-4 border-t border-white/12 flex items-center justify-between gap-3">
          <p className="font-serif text-xl font-medium text-[#FAF6F0]">
            {formatPrice(product.price)}
          </p>

          <div className="flex items-center gap-3">
            <Link
              href={`/products/${product.slug}`}
              className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#DDD5E4] hover:text-[#F472B6] transition-colors py-2"
            >
              View Details
            </Link>
            <button
              type="button"
              onClick={() => addToCart(product, product.variants[0]?.id, 1, true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] bg-[#FAF6F0] text-[#06040A] hover:bg-gradient-to-r hover:from-[#F7C978] hover:to-[#F472B6] transition-all duration-300"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              Add
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export function HomeExperience() {
  const { addToCart } = useStore();
  const rootRef = useRef<HTMLDivElement>(null);

  const featuredProducts = PRODUCTS.filter((p) => p.featured).slice(0, 4);
  const signatureProducts = PRODUCTS.filter((p) => p.signature).slice(0, 3);
  const showcaseSpecimen = PRODUCTS[0];

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        gsap.from(el, {
          y: 28,
          opacity: 0,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 86%",
            once: true,
          },
        });
      });

      const kineticTl = gsap.timeline({
        scrollTrigger: {
          trigger: "#kinetic-statement",
          start: "top 68%",
          end: "bottom 42%",
          scrub: 1,
        },
      });
      kineticTl
        .fromTo(
          "[data-kinetic-primary]",
          { opacity: 0.18, y: 24 },
          { opacity: 1, y: 0, duration: 0.35, ease: "power2.out" }
        )
        .to(
          "[data-kinetic-primary]",
          { opacity: 0.14, y: -12, duration: 0.35, ease: "power2.in" },
          0.5
        )
        .fromTo(
          "[data-kinetic-secondary]",
          { opacity: 0, y: 18 },
          { opacity: 0.96, y: 0, duration: 0.4, ease: "power2.out" },
          0.48
        );

      gsap.to("[data-parallax-img]", {
        yPercent: -8,
        ease: "none",
        scrollTrigger: {
          trigger: "#art-of-nature",
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef} className="overflow-x-clip bg-[#06040A] text-[#FAF6F0]">
      {/* ============================================================
          BAND 1 — HERO + MINERAL ANATOMY + KINETIC STATEMENT
          (Rich Midnight Obsidian + Vibrant Amethyst / Tourmaline / Citrine Glows)
         ============================================================ */}
      <div
        id="hero-intro-band"
        className="relative bg-[#06040A] text-[#FAF6F0]"
      >
        {/* Multi-Stop Vibrant Jewel Aurora Gradients */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          {/* Hero: Luminous Royal Amethyst + Rose Tourmaline + Citrine Gold Aura */}
          <div
            className="absolute -top-20 left-1/2 -translate-x-1/3 w-[112vw] max-w-[1440px] h-[98vh] rounded-full blur-[110px]"
            style={{
              background:
                "radial-gradient(circle at 52% 46%, rgba(168, 85, 247, 0.42) 0%, rgba(244, 114, 182, 0.30) 32%, rgba(247, 201, 120, 0.22) 56%, transparent 78%)",
            }}
          />
          {/* Hero bottom-right secondary opal-aquamarine dispersion sparkle */}
          <div
            className="absolute top-[18%] right-[-8%] w-[48vw] max-w-[680px] h-[52vh] rounded-full blur-[120px]"
            style={{
              background:
                "radial-gradient(circle, rgba(125, 211, 252, 0.16) 0%, rgba(192, 132, 252, 0.22) 48%, transparent 78%)",
            }}
          />
          {/* Mid-scroll (Anatomy): Radiant Imperial Citrine Gold & Rose Tourmaline Wash */}
          <div
            className="absolute top-[35%] -left-[10%] w-[82vw] max-w-[1060px] h-[78vh] rounded-full blur-[120px]"
            style={{
              background:
                "radial-gradient(circle at 46% 50%, rgba(247, 201, 120, 0.30) 0%, rgba(244, 114, 182, 0.24) 42%, rgba(124, 58, 237, 0.22) 70%, transparent 86%)",
            }}
          />
          {/* Lower Kinetic Section: Vibrant Prismatic Violet-Gold-Opal Halo */}
          <div
            className="absolute bottom-[3%] left-1/2 -translate-x-1/2 w-[96vw] max-w-[1320px] h-[58vh] rounded-full blur-[120px]"
            style={{
              background:
                "radial-gradient(ellipse at 50% 50%, rgba(168, 85, 247, 0.32) 0%, rgba(244, 114, 182, 0.22) 38%, rgba(247, 201, 120, 0.20) 64%, transparent 84%)",
            }}
          />
        </div>

        {/* Sticky 3D WebGL Layer spanning Hero -> Intro -> Kinetic Statement */}
        <div className="sticky top-0 h-screen w-full overflow-hidden pointer-events-none z-10">
          <HeroScrollScene triggerSelector="#hero-intro-band" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_54%_48%,transparent_34%,rgba(6,4,10,0.48)_86%,rgba(6,4,10,0.82)_100%)]" />
        </div>

        {/* Overlay Content Container */}
        <div className="relative z-20 -mt-[100vh]">
          {/* ACT 1 — CINEMATIC HERO (4-QUADRANT EDITORIAL COMPOSITION) */}
          <section
            id="hero-section"
            className="min-h-screen flex flex-col justify-between pt-28 sm:pt-32 pb-8 sm:pb-12 pointer-events-none"
          >
            <div className="container-editorial grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
                className="lg:col-span-6 space-y-5 pointer-events-auto"
              >
                <h1 className="font-sans font-light uppercase tracking-[-0.02em] text-[#FAF6F0] leading-[0.94] text-[clamp(2.6rem,5.4vw,5.25rem)]">
                  Nature,
                  <br />
                  Preserved
                  <br />
                  <span
                    className={cn(
                      "font-serif italic font-light lowercase tracking-[-0.01em]",
                      JEWEL_GOLD_GRADIENT
                    )}
                  >
                    in crystal.
                  </span>
                </h1>

                <div className="pt-2 lg:pl-28 space-y-0.5 text-[11px] sm:text-xs text-[#D6CEE0] leading-relaxed">
                  <p className="text-[#9E93AA]">Displayed specimen —</p>
                  <p className="text-[#FAF6F0]">&ldquo;Vespera Clear Quartz 001&rdquo;</p>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.85, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className="lg:col-span-4 lg:col-start-9 lg:pt-8 lg:text-right space-y-1 text-xs sm:text-sm pointer-events-auto"
              >
                <p className="text-[#D6CEE0]">
                  Refractive index{" "}
                  <span className={cn("font-semibold", JEWEL_GOLD_GRADIENT)}>1.544.</span>
                </p>
                <p className="text-[#D6CEE0]">
                  Unheated{" "}
                  <span className={cn("font-semibold", PRISM_VIOLET_GRADIENT)}>
                    quartz cluster.
                  </span>
                </p>
              </motion.div>
            </div>

            <div className="h-[18vh] sm:h-[22vh] lg:h-[14vh]" />

            <div className="container-editorial grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="lg:col-span-5 space-y-4 pointer-events-auto"
              >
                <p className="font-sans text-xs sm:text-[13px] text-[#DED7E6] max-w-sm leading-relaxed">
                  Discover the extraordinary beauty of naturally formed crystals,
                  selected for their timeless geological character and radiant optical clarity.
                </p>
                <p className="font-sans text-xs sm:text-[13px] text-[#AEA3BA] max-w-sm leading-relaxed lg:pl-14">
                  Each hexagonal spire crystallizes over millions of years beneath
                  continental crust, refracting pure jewel light in mineral stillness.
                </p>

                <div className="pt-2 flex flex-wrap items-center gap-5">
                  <Link
                    href="/shop"
                    className={cn(
                      "inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] transition-opacity hover:opacity-80",
                      JEWEL_GOLD_GRADIENT
                    )}
                  >
                    Explore Collection
                    <ArrowRight className="w-3.5 h-3.5 text-[#F7C978]" />
                  </Link>
                  <Link
                    href="/about"
                    className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C4B9CE] hover:text-[#FAF6F0] transition-colors"
                  >
                    Discover Our Story
                  </Link>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.95, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="lg:col-span-6 lg:col-start-7 flex flex-col lg:items-end gap-6 pointer-events-auto"
              >
                <p className="font-sans font-light uppercase tracking-[-0.02em] text-[#FAF6F0] leading-[0.94] text-[clamp(2.4rem,4.9vw,4.75rem)] lg:text-right">
                  Shaped By
                  <br />
                  <span className={PRISM_VIOLET_GRADIENT}>Millennia.</span>
                </p>

                <a
                  href="#intro-section"
                  className="inline-flex items-center justify-center px-6 py-2.5 bg-[#FAF6F0] text-[#06040A] hover:bg-gradient-to-r hover:from-[#F7C978] hover:to-[#F472B6] rounded-[2px] text-[11px] font-semibold tracking-[0.06em] transition-all w-fit"
                >
                  Scroll to explore
                </a>
              </motion.div>
            </div>
          </section>

          {/* ACT 2 — ANATOMY & PINNED MINERAL CALLOUTS */}
          <section
            id="intro-section"
            className="min-h-screen flex flex-col justify-between py-24 lg:py-32 pointer-events-none"
          >
            <div className="container-editorial grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div data-reveal className="lg:col-span-6 pointer-events-auto">
                <h2 className="font-sans font-light uppercase tracking-[-0.02em] leading-[0.95] text-[clamp(2.4rem,5vw,4.8rem)] text-[#FAF6F0]">
                  Beyond
                  <br />
                  <span className={JEWEL_GOLD_GRADIENT}>Ordinary.</span>
                </h2>
              </div>

              <div
                data-reveal
                className="lg:col-span-4 lg:col-start-9 space-y-3 pointer-events-auto"
              >
                <p className="font-sans text-xs sm:text-sm text-[#DED7E6] leading-relaxed">
                  Every crystal tells a story shaped by nature, time, and extraordinary
                  geological formations.
                </p>
                <div className="flex items-center gap-6 pt-2 text-[11px] uppercase tracking-[0.18em] text-[#F7C978]">
                  <span>60M+ Years</span>
                  <span className="h-3 w-px bg-white/25" />
                  <span className="text-[#F472B6]">1.544 IOR</span>
                  <span className="h-3 w-px bg-white/25" />
                  <span className="text-[#C084FC]">Untreated</span>
                </div>
              </div>
            </div>

            <div className="container-editorial my-auto py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div
                data-reveal
                className="lg:col-span-4 lg:mt-40 pointer-events-auto"
              >
                <div className="flex items-center gap-3 mb-2.5">
                  <div className="flex-1 h-px bg-gradient-to-r from-transparent to-[#F7C978]/70 hidden sm:block" />
                  <span className="w-2 h-2 bg-[#F7C978] shadow-[0_0_12px_#F7C978] shrink-0" />
                </div>
                <div className="space-y-1.5 max-w-xs bg-[#06040A]/55 lg:bg-transparent backdrop-blur-sm lg:backdrop-blur-none p-4 lg:p-0 border border-white/10 lg:border-0">
                  <h3 className="font-sans text-sm sm:text-base font-medium text-[#FAF6F0]">
                    Mineral Matrix Bed
                  </h3>
                  <p className="text-xs text-[#C4BBCB] leading-relaxed">
                    Raw silica-rich host stone anchors each formation, transitioning
                    naturally from milky quartz roots into pure crystal.
                  </p>
                </div>
              </div>

              <div className="hidden lg:block lg:col-span-4 h-[260px]" />

              <div
                data-reveal
                className="lg:col-span-4 lg:-mt-20 pointer-events-auto"
              >
                <div className="flex items-center gap-3 mb-2.5">
                  <span className="w-2 h-2 bg-[#F472B6] shadow-[0_0_12px_#F472B6] shrink-0" />
                  <div className="flex-1 h-px bg-gradient-to-r from-[#F472B6]/70 to-transparent hidden sm:block" />
                </div>
                <div className="space-y-1.5 max-w-xs lg:ml-auto lg:text-right bg-[#06040A]/55 lg:bg-transparent backdrop-blur-sm lg:backdrop-blur-none p-4 lg:p-0 border border-white/10 lg:border-0">
                  <h3 className="font-sans text-sm sm:text-base font-medium text-[#FAF6F0]">
                    Hexagonal Terminations
                  </h3>
                  <p className="text-xs text-[#C4BBCB] leading-relaxed">
                    Naturally faceted prism planes and internal growth veils refract
                    radiant spectrums without artificial cutting or flame polishing.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* ACT 3 — EDGE-TO-EDGE KINETIC STATEMENT OVER CENTERED SPINNING CRYSTAL */}
          <section
            id="kinetic-statement"
            className="min-h-[95vh] flex flex-col justify-between py-24 lg:py-32 pointer-events-none"
          >
            <div className="text-center pt-4">
              <p className="text-[11px] font-sans tracking-[0.22em] uppercase text-[#C4BBCB]">
                Undeniable <span className={JEWEL_GOLD_GRADIENT}>purity</span>
              </p>
            </div>

            <div className="relative flex items-center justify-center overflow-hidden px-4 my-auto min-h-[220px] sm:min-h-[300px]">
              <h2
                data-kinetic-primary
                className="font-sans font-light uppercase text-center tracking-[0.02em] leading-[0.94] text-[clamp(2.5rem,8.4vw,8.5rem)] text-[#FAF6F0]/90 select-none"
              >
                Natural
                <br />
                Geometry
              </h2>

              <h2
                data-kinetic-secondary
                aria-hidden
                className="absolute inset-0 flex flex-col items-center justify-center font-sans font-light uppercase text-center tracking-[0.02em] leading-[0.94] text-[clamp(2.5rem,8.4vw,8.5rem)] select-none"
              >
                <span className={OPAL_PRISM_GRADIENT}>Prismatic</span>
                <span className="text-[#FAF6F0]/95">Clarity</span>
              </h2>
            </div>

            <div className="container-editorial text-center pb-4">
              <p className="font-sans text-xs sm:text-sm text-[#D3CBD8] max-w-md mx-auto leading-relaxed">
                Crystal lattice structure refined over geological eons — luminous
                refraction preserved exactly as nature formed it.
              </p>
            </div>
          </section>
        </div>
      </div>

      {/* ============================================================
          BAND 2 — GRADIENT HORIZON FEATURE
         ============================================================ */}
      <section className="relative overflow-hidden bg-[#06040A] border-t border-white/10 pt-24 lg:pt-32 pb-20 lg:pb-28">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[78%]"
          style={{
            background:
              "radial-gradient(ellipse 88% 70% at 50% 102%, rgba(247, 201, 120, 0.34) 0%, rgba(244, 114, 182, 0.28) 32%, rgba(168, 85, 247, 0.24) 60%, transparent 86%)",
          }}
        />

        <div className="container-editorial relative z-10 space-y-12">
          <div
            data-reveal
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            <div className="lg:col-span-7">
              <h2 className="font-sans font-light uppercase tracking-[-0.02em] leading-[0.95] text-[clamp(2.4rem,5vw,4.75rem)] text-[#FAF6F0]">
                Only What
                <br />
                <span className={PRISM_VIOLET_GRADIENT}>Truly Endures</span>
              </h2>
            </div>

            <div className="lg:col-span-4 lg:col-start-9">
              <p className="font-sans text-xs sm:text-sm text-[#D6CEE0] leading-relaxed">
                Stripped of ornament, refined to essence. Every HILYONIX specimen is
                curated where natural geometry, internal clarity, and geological
                provenance meet.
              </p>
            </div>
          </div>

          <div
            data-reveal
            className="relative max-w-4xl mx-auto pt-4 pb-8"
          >
            <div className="relative aspect-[16/10] overflow-hidden border border-white/15 bg-[#0E0817] shadow-[0_24px_80px_rgba(168,85,247,0.22)]">
              <img
                src="/images/crystal-clear-quartz.jpg"
                alt="Vespera Clear Quartz Cathedral specimen in dramatic studio light"
                className="w-full h-full object-cover opacity-95"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#06040A]/85 via-transparent to-[#06040A]/25" />
              <div className="absolute bottom-6 left-6 right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <p className={cn("text-[10px] font-semibold uppercase tracking-[0.24em]", JEWEL_GOLD_GRADIENT)}>
                    Flagship Specimen · Corinto, Brazil
                  </p>
                  <p className="font-serif text-2xl sm:text-3xl text-[#FAF6F0] mt-1">
                    {showcaseSpecimen.name}
                  </p>
                </div>
                <Link
                  href={`/products/${showcaseSpecimen.slug}`}
                  className="inline-flex items-center justify-center px-7 py-3.5 bg-[#FAF6F0] text-[#06040A] hover:bg-gradient-to-r hover:from-[#F7C978] hover:to-[#F472B6] text-xs font-semibold tracking-[0.06em] transition-all w-fit"
                >
                  View Full Specification
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          BAND 3 — EXPLORE OUR COLLECTION
         ============================================================ */}
      <section
        id="featured-section"
        className="relative bg-[#090612] text-[#FAF6F0] py-24 lg:py-36 border-t border-white/10 overflow-hidden"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -top-28 right-[-8%] w-[72vw] max-w-[940px] h-[68vh] rounded-full blur-[130px]"
          style={{
            background:
              "radial-gradient(circle, rgba(244, 114, 182, 0.22) 0%, rgba(168, 85, 247, 0.18) 46%, transparent 78%)",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute bottom-0 left-[-10%] w-[60vw] max-w-[820px] h-[55vh] rounded-full blur-[130px]"
          style={{
            background:
              "radial-gradient(circle, rgba(247, 201, 120, 0.18) 0%, transparent 72%)",
          }}
        />

        <div className="container-editorial relative z-10 space-y-16">
          <div
            data-reveal
            className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-10 border-b border-white/12"
          >
            <div className="space-y-4 max-w-2xl">
              <p className={cn("text-eyebrow inline-block", JEWEL_GOLD_GRADIENT)}>
                02 · Curated Archive
              </p>
              <h2 className="text-display-section text-[#FAF6F0]">
                Explore Our Collection
              </h2>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center gap-6">
              <p className="text-sm text-[#C4BBCB] max-w-sm leading-relaxed">
                Singular specimens selected for crystal clarity, architectural silhouette,
                and untouched natural terminations.
              </p>
              <Link
                href="/shop"
                className="inline-flex items-center justify-center px-7 py-3.5 border border-[#C084FC]/45 text-[#FAF6F0] hover:border-[#F7C978] hover:text-[#F7C978] text-xs font-semibold uppercase tracking-[0.2em] transition-colors"
              >
                Shop All Crystals
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {featuredProducts[0] && (
              <div data-reveal className="lg:col-span-7">
                <JewelSpecimenCard product={featuredProducts[0]} aspect="landscape" />
              </div>
            )}

            {featuredProducts[1] && (
              <div data-reveal className="lg:col-span-5 lg:mt-20">
                <JewelSpecimenCard product={featuredProducts[1]} aspect="portrait" />
              </div>
            )}

            {featuredProducts[2] && (
              <div data-reveal className="lg:col-span-5">
                <JewelSpecimenCard product={featuredProducts[2]} aspect="portrait" />
              </div>
            )}

            {featuredProducts[3] && (
              <div data-reveal className="lg:col-span-7 lg:-mt-8">
                <JewelSpecimenCard product={featuredProducts[3]} aspect="landscape" />
              </div>
            )}
          </div>

          <div
            data-reveal
            className="pt-12 border-t border-white/12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {COLLECTIONS.map((col) => (
              <Link
                key={col.slug}
                href={`/shop?collection=${col.slug}`}
                className="group p-6 bg-white/[0.03] border border-white/10 hover:border-[#F472B6]/55 hover:bg-white/[0.05] transition-all flex flex-col justify-between gap-6"
              >
                <div className="flex items-center justify-between text-xs uppercase tracking-[0.2em] text-[#F7C978]">
                  <span>Chapter {col.romanIndex}</span>
                  <ArrowUpRight className="w-4 h-4 text-[#C084FC] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="font-serif text-2xl text-[#FAF6F0] group-hover:text-[#F7C978] transition-colors">
                    {col.title}
                  </h3>
                  <p className="text-xs text-[#B4A9BE] leading-relaxed">
                    {col.tagline}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          BAND 4 — INTERACTIVE 3D PRODUCT SHOWCASE
         ============================================================ */}
      <section
        id="showcase-3d"
        className="relative bg-[#06040A] text-[#FAF6F0] py-24 lg:py-36 border-t border-white/10 overflow-hidden"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-1/4 -translate-y-1/2 w-[58vw] max-w-[820px] h-[64vh] rounded-full blur-[130px]"
          style={{
            background:
              "radial-gradient(circle, rgba(168, 85, 247, 0.25) 0%, rgba(247, 201, 120, 0.20) 52%, transparent 80%)",
          }}
        />

        <div className="container-editorial relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
            <div className="lg:col-span-7">
              <InteractiveCrystalViewer
                initialVariant="clear"
                showVariantSwitcher={true}
                heightClass="h-[460px] sm:h-[560px] lg:h-[640px]"
                className="border-white/15 bg-[radial-gradient(circle_at_50%_40%,#33164B_0%,#180B24_46%,#06040A_84%)] shadow-[0_24px_80px_rgba(168,85,247,0.18)]"
              />
            </div>

            <div data-reveal className="lg:col-span-5 space-y-8">
              <div className="space-y-4">
                <p className={cn("text-eyebrow inline-block", PRISM_VIOLET_GRADIENT)}>
                  03 · Interactive 3D Inspection
                </p>
                <h2 className="text-display-section text-[#FAF6F0]">
                  {showcaseSpecimen.name}
                </h2>
                <p className="font-sans text-sm sm:text-base text-[#D3CBD8] leading-relaxed">
                  {showcaseSpecimen.description}
                </p>
              </div>

              <div className="divide-y divide-white/12 border-y border-white/15 text-sm">
                <div className="py-3.5 flex justify-between gap-4">
                  <span className="text-[#9E93AA] uppercase text-[11px] tracking-[0.18em]">
                    Origin
                  </span>
                  <span className="text-[#FAF6F0] text-right">{showcaseSpecimen.origin}</span>
                </div>
                <div className="py-3.5 flex justify-between gap-4">
                  <span className="text-[#9E93AA] uppercase text-[11px] tracking-[0.18em]">
                    Crystal System
                  </span>
                  <span className="text-[#FAF6F0] text-right">
                    {showcaseSpecimen.crystalSystem}
                  </span>
                </div>
                <div className="py-3.5 flex justify-between gap-4">
                  <span className="text-[#9E93AA] uppercase text-[11px] tracking-[0.18em]">
                    Refractive Index
                  </span>
                  <span className="text-[#FAF6F0] text-right">
                    {showcaseSpecimen.refractiveIndex}
                  </span>
                </div>
                <div className="py-3.5 flex justify-between gap-4">
                  <span className="text-[#9E93AA] uppercase text-[11px] tracking-[0.18em]">
                    Dimensions & Weight
                  </span>
                  <span className="text-[#FAF6F0] text-right">
                    {showcaseSpecimen.dimensions} · {showcaseSpecimen.weight}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <div>
                  <span className={cn("text-[10px] font-semibold uppercase tracking-[0.2em] block", JEWEL_GOLD_GRADIENT)}>
                    Acquisition Value
                  </span>
                  <span className="font-serif text-3xl text-[#FAF6F0]">
                    {formatPrice(showcaseSpecimen.price)}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      addToCart(
                        showcaseSpecimen,
                        showcaseSpecimen.variants[0]?.id,
                        1,
                        true
                      )
                    }
                    className="inline-flex items-center gap-2 px-6 py-3.5 bg-gradient-to-r from-[#F7C978] via-[#F472B6] to-[#C084FC] text-[#06040A] hover:brightness-110 text-xs font-semibold uppercase tracking-[0.2em] transition-all"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    Add to Bag
                  </button>
                  <Link
                    href={`/products/${showcaseSpecimen.slug}`}
                    className="inline-flex items-center justify-center px-6 py-3.5 border border-white/25 text-[#FAF6F0] hover:border-[#F7C978] hover:text-[#F7C978] text-xs font-semibold uppercase tracking-[0.2em] transition-colors"
                  >
                    Full Dossier
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          BAND 5 — THE ART OF NATURE
         ============================================================ */}
      <section
        id="art-of-nature"
        className="relative bg-[#0B0613] text-[#FAF6F0] py-24 lg:py-36 border-t border-white/10 overflow-hidden"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 68% 65% at 78% 35%, rgba(244, 114, 182, 0.22) 0%, rgba(168, 85, 247, 0.20) 44%, transparent 78%)",
          }}
        />

        <div className="container-editorial relative z-10 space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div data-reveal className="lg:col-span-5 space-y-6">
              <p className={cn("text-eyebrow inline-block", JEWEL_GOLD_GRADIENT)}>
                04 · The Art of Nature
              </p>
              <h2 className="text-display-section text-[#FAF6F0]">
                Sculpted by Pressure,
                <br />
                <span className={cn("italic font-light", PRISM_VIOLET_GRADIENT)}>
                  Silenced by Time.
                </span>
              </h2>
              <p className="font-sans text-sm sm:text-base text-[#D3CBD8] leading-relaxed">
                Beneath continental crust, mineral-laden waters cool millimeter by
                millimeter over millennia. Internal growth veils, microscopic fractures,
                and milky root transitions are not imperfections — they are the
                authentic geological signature of a singular earth formation.
              </p>
            </div>

            <div className="lg:col-span-7">
              <div className="relative aspect-[16/10] overflow-hidden border border-white/15 bg-[#06040A] shadow-[0_20px_70px_rgba(244,114,182,0.16)]">
                <img
                  data-parallax-img
                  src="/images/editorial-macro-facets.jpg"
                  alt="Macro view of internal quartz crystal veils and natural prismatic facets"
                  className="w-full h-[116%] object-cover -mt-[4%]"
                />
              </div>
            </div>
          </div>

          <div
            data-reveal
            className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-12 border-t border-white/12"
          >
            <div className="space-y-3">
              <span className="text-xs font-serif italic text-[#F7C978]">I.</span>
              <h3 className="font-serif text-2xl text-[#FAF6F0]">Unaltered Terminations</h3>
              <p className="text-sm text-[#B4A9BE] leading-relaxed">
                Every HILYONIX cluster retains its original crystallographic faces —
                never re-cut or artificially flame-polished.
              </p>
            </div>
            <div className="space-y-3">
              <span className="text-xs font-serif italic text-[#F472B6]">II.</span>
              <h3 className="font-serif text-2xl text-[#FAF6F0]">Optical Depth</h3>
              <p className="text-sm text-[#B4A9BE] leading-relaxed">
                Silica lattice geometry bends incoming daylight at a 1.544 refractive
                index, igniting subtle spectral flashes within milky roots.
              </p>
            </div>
            <div className="space-y-3">
              <span className="text-xs font-serif italic text-[#C084FC]">III.</span>
              <h3 className="font-serif text-2xl text-[#FAF6F0]">Architectural Presence</h3>
              <p className="text-sm text-[#B4A9BE] leading-relaxed">
                Selected to command quiet authority in private residences, galleries,
                and architectural sanctuaries.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          BAND 6 — SIGNATURE COLLECTION
         ============================================================ */}
      <section className="relative bg-[#06040A] text-[#FAF6F0] py-24 lg:py-36 border-t border-white/10">
        <div className="container-editorial space-y-16">
          <div data-reveal className="max-w-2xl space-y-4">
            <p className={cn("text-eyebrow inline-block", OPAL_PRISM_GRADIENT)}>
              05 · Signature Editions
            </p>
            <h2 className="text-display-section text-[#FAF6F0]">
              Monuments of{" "}
              <span className={JEWEL_GOLD_GRADIENT}>Mineral Form</span>
            </h2>
          </div>

          <div className="divide-y divide-white/12 border-y border-white/12">
            {signatureProducts.map((item, idx) => (
              <div
                key={item.id}
                data-reveal
                className="py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
              >
                <div className="lg:col-span-1 text-xs font-semibold uppercase tracking-[0.22em] text-[#F7C978]">
                  0{idx + 1}
                </div>

                <div className="lg:col-span-5">
                  <Link
                    href={`/products/${item.slug}`}
                    className="block aspect-[5/4] overflow-hidden bg-[#0E0817] border border-white/12 hover:border-[#F472B6]/45 transition-colors group"
                  >
                    <img
                      src={item.images[0]}
                      alt={item.name}
                      className="w-full h-full object-cover transition-transform duration-700 ease-luxury group-hover:scale-[1.04]"
                    />
                  </Link>
                </div>

                <div className="lg:col-span-6 space-y-5 lg:pl-6">
                  <p className={cn("text-[11px] uppercase tracking-[0.22em] font-semibold inline-block", PRISM_VIOLET_GRADIENT)}>
                    {item.origin}
                  </p>
                  <h3 className="font-serif text-3xl sm:text-4xl font-medium text-[#FAF6F0]">
                    {item.name}
                  </h3>
                  <p className="text-sm sm:text-base text-[#C4BBCB] max-w-lg leading-relaxed">
                    {item.shortDescription}
                  </p>
                  <div className="flex flex-wrap items-center gap-6 pt-2">
                    <span className="font-serif text-2xl text-[#FAF6F0]">
                      {formatPrice(item.price)}
                    </span>
                    <Link
                      href={`/products/${item.slug}`}
                      className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#C084FC]/45 text-[#FAF6F0] hover:border-[#F7C978] hover:text-[#F7C978] text-[11px] font-semibold uppercase tracking-[0.2em] transition-colors"
                    >
                      Acquire Specimen
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          BAND 7 — BRAND STORY
         ============================================================ */}
      <section className="relative bg-[#090612] text-[#FAF6F0] py-24 lg:py-36 border-t border-white/10 overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-24 left-[14%] w-[64vw] max-w-[880px] h-[58vh] rounded-full blur-[130px]"
          style={{
            background:
              "radial-gradient(circle, rgba(247, 201, 120, 0.22) 0%, rgba(244, 114, 182, 0.18) 46%, rgba(168, 85, 247, 0.16) 72%, transparent 86%)",
          }}
        />

        <div className="container-editorial relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div className="lg:col-span-6">
              <div className="aspect-[4/3] overflow-hidden border border-white/15 bg-[#06040A]">
                <img
                  src="/images/editorial-atelier.jpg"
                  alt="HILYONIX curated quartz crystal gallery display"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div data-reveal className="lg:col-span-6 space-y-7">
              <p className={cn("text-eyebrow inline-block", JEWEL_GOLD_GRADIENT)}>
                06 · The Maison
              </p>
              <h2 className="text-display-section text-[#FAF6F0]">
                Nature Creates.
                <br />
                <span className={cn("italic font-light", PRISM_VIOLET_GRADIENT)}>
                  We Curate.
                </span>
              </h2>
              <p className="font-sans text-sm sm:text-base text-[#D3CBD8] leading-relaxed max-w-lg">
                Founded for collectors, architects, and connoisseurs of natural history,
                HILYONIX bridges remote mineral deposits with museum-grade exhibition.
                Every specimen passes rigorous provenance review, optical inspection, and
                bespoke plinth pairing before entering our archive.
              </p>
              <Link
                href="/about"
                className="inline-flex items-center gap-2.5 px-8 py-4 bg-[#FAF6F0] text-[#06040A] hover:bg-gradient-to-r hover:from-[#F7C978] hover:to-[#F472B6] text-xs font-semibold uppercase tracking-[0.2em] transition-all"
              >
                Discover HILYONIX
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          BAND 8 — NEWSLETTER
         ============================================================ */}
      <NewsletterSection />
    </div>
  );
}
