"use client";

import React, { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Box,
  Check,
  Heart,
  Image as ImageIcon,
  Minus,
  Plus,
  ShoppingBag,
  ZoomIn,
  X,
  ArrowLeft,
} from "lucide-react";
import { CrystalProduct, PRODUCTS, formatPrice } from "@/data/crystals";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "./ProductCard";
import { ProductRunway } from "./runway/ProductRunway";
import { cn } from "@/lib/utils";

const InteractiveCrystalViewer = dynamic(
  () => import("@/components/three/InteractiveCrystalViewer"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[540px] bg-transparent border border-gold/25 flex items-center justify-center text-xs uppercase tracking-[0.2em] text-gold">
        Initializing 3D Specimen Viewer…
      </div>
    ),
  }
);

const CUTOUTS: Record<string, string> = {
  "/images/crystal-clear-quartz.jpg": "/images/cutouts/crystal-clear-quartz.webp",
  "/images/crystal-amethyst-geode.jpg": "/images/cutouts/crystal-amethyst-geode.webp",
  "/images/crystal-rose-quartz.jpg": "/images/cutouts/crystal-rose-quartz.webp",
  "/images/crystal-smoky-quartz.jpg": "/images/cutouts/crystal-smoky-quartz.webp",
  "/images/crystal-citrine-point.jpg": "/images/cutouts/crystal-citrine-point.webp",
  "/images/crystal-black-tourmaline.jpg": "/images/cutouts/crystal-black-tourmaline.webp",
};
const cutoutFor = (p: CrystalProduct) =>
  CUTOUTS[p.images[0]] ?? "/images/cutouts/crystal-clear-quartz.webp";

export function ProductDetailClient({ product: initialProduct }: { product: CrystalProduct }) {
  const router = useRouter();
  // The runway can switch specimens in place; everything below follows the active one.
  const [product, setProduct] = useState(initialProduct);
  // Ring of specimens with no repeated figure: products that share a photograph appear once.
  // The product being opened claims its photograph first, so it is always in the ring.
  const ringProducts = useMemo(() => {
    const byImage = new Map<string, string>();
    [initialProduct, ...PRODUCTS.filter((p) => p.id !== initialProduct.id)].forEach((p) => {
      const key = cutoutFor(p);
      if (!byImage.has(key)) byImage.set(key, p.id);
    });
    const keep = new Set(byImage.values());
    return PRODUCTS.filter((p) => keep.has(p.id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const initialIndex = Math.max(0, ringProducts.findIndex((p) => p.id === initialProduct.id));
  const {
    addToCart,
    toggleWishlist,
    isWishlisted,
    markViewed,
    recentlyViewedIds,
    hydrated,
  } = useStore();

  const [viewMode, setViewMode] = useState<"gallery" | "3d">(
    product.has3DModel ? "3d" : "gallery"
  );
  const [activeImgIndex, setActiveImgIndex] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState(
    product.variants[0]?.id ?? "raw"
  );
  const [quantity, setQuantity] = useState(1);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    markViewed(product.id);
    setActiveImgIndex(0);
    setSelectedVariantId(product.variants[0]?.id ?? "raw");
    setViewMode(product.has3DModel ? "3d" : "gallery");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.id]);

  const handleRunwayChange = (i: number) => {
    const next = ringProducts[i];
    if (!next) return;
    setProduct(next);
    // keep the address bar and tab title in step without a page navigation
    window.history.replaceState(window.history.state, "", `/products/${next.slug}`);
    document.title = `${next.name} | HILYONIX`;
  };

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const finalPrice = product.price + (activeVariant?.priceDelta ?? 0);
  const wishlisted = hydrated && isWishlisted(product.id);

  const relatedProducts = useMemo(
    () =>
      PRODUCTS.filter(
        (p) => p.id !== product.id && p.collectionSlug === product.collectionSlug
      )
        .concat(
          PRODUCTS.filter(
            (p) => p.id !== product.id && p.collectionSlug !== product.collectionSlug
          )
        )
        .slice(0, 3),
    [product.id, product.collectionSlug]
  );

  const recentlyViewedProducts = useMemo(
    () =>
      recentlyViewedIds
        .filter((id) => id !== product.id)
        .map((id) => PRODUCTS.find((p) => p.id === id))
        .filter((p): p is CrystalProduct => Boolean(p))
        .slice(0, 3),
    [recentlyViewedIds, product.id]
  );

  const handleAddToCart = () => {
    addToCart(product, activeVariant.id, quantity, true);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  };

  const handleBuyNow = () => {
    addToCart(product, activeVariant.id, quantity, false);
    router.push("/checkout");
  };

  return (
    <div className="pdp-neutral min-h-screen pb-28">
      {/* Specimen runway: 3D ring carousel + presentation & plinth panel */}
      <ProductRunway
        products={ringProducts}
        initialIndex={initialIndex}
        cutoutFor={cutoutFor}
        onIndexChange={handleRunwayChange}
        onAddFinish={(p, variantId) => addToCart(p, variantId, 1, false)}
        onAddToBag={(p, variantId, qty) => addToCart(p, variantId, qty, true)}
        onBuyNow={(p, variantId, qty) => {
          addToCart(p, variantId, qty, false);
          router.push("/checkout");
        }}
        isWishlisted={(id) => hydrated && isWishlisted(id)}
        onToggleWishlist={toggleWishlist}
      />

      <div className="container-editorial space-y-20">
        {/* Specimen details: description, studio photography, interactive 3D and specifications */}
        <div className="rw-details">
          <div className="space-y-8">
            <div className="space-y-3">
              <p className="text-eyebrow text-gold-muted">Specimen ID · {product.id.toUpperCase()}</p>
              <p className="font-serif italic text-xl text-charcoal/80">{product.subtitle}</p>
              <p className="text-sm sm:text-base text-charcoal/80 leading-relaxed">{product.description}</p>
            </div>

            <div className="space-y-3">
              <p className="text-xs uppercase tracking-[0.18em] font-semibold text-burgundy">
                Studio Photography ({product.images.length})
              </p>
              <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
                {product.images.map((img, i) => (
                  <button
                    key={img + i}
                    type="button"
                    onClick={() => {
                      setActiveImgIndex(i);
                      setZoomOpen(true);
                    }}
                    aria-label={`Inspect ${product.name} photograph ${i + 1}`}
                    className="aspect-square overflow-hidden border border-burgundy/15 bg-charcoal opacity-85 hover:opacity-100 transition-opacity"
                  >
                    <img src={img} alt={`${product.name} thumbnail ${i + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>

          </div>
          {/* Technical Specifications */}
          <div className="self-start">
          <div className="border-t border-burgundy/15 divide-y divide-burgundy/10 text-sm">
            {[
              ["Origin", product.origin],
              ["Crystal System", product.crystalSystem],
              ["Mohs Hardness", product.mohsHardness],
              ["Refractive Index", product.refractiveIndex],
              ["Dimensions", product.dimensions],
              ["Weight", product.weight],
            ].map(([k, v]) => (
              <div key={k} className="py-3 flex justify-between gap-4">
                <span className="text-[11px] uppercase tracking-[0.18em] text-charcoal/65">{k}</span>
                <span className="text-charcoal font-medium text-right">{v}</span>
              </div>
            ))}
          </div>
          </div>

        </div>

        {/* Geological Story & Material Details */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 py-14 border-y border-burgundy/15 bg-ivory/45 px-6 sm:px-12">
          <div className="lg:col-span-6 space-y-4">
            <p className="text-eyebrow text-gold-muted">Geological Story</p>
            <h2 className="text-display-sub text-burgundy">
              Origin & Formation
            </h2>
            <p className="text-sm sm:text-base text-charcoal/80 leading-relaxed">
              {product.story}
            </p>
          </div>
          <div className="lg:col-span-6 space-y-4 lg:border-l lg:border-burgundy/15 lg:pl-10">
            <p className="text-eyebrow text-gold-muted">Mineralogy & Care</p>
            <h2 className="text-display-sub text-burgundy">
              Material Authenticity
            </h2>
            <p className="text-sm sm:text-base text-charcoal/80 leading-relaxed">
              {product.materialDetails}
            </p>
            <p className="text-xs text-charcoal/65 pt-2">
              Delivered in a custom foam-milled archival crate with a signed HILYONIX
              mineralogical provenance card.
            </p>
          </div>
        </section>

        {/* Related Products */}
        <section className="space-y-10">
          <div className="flex items-end justify-between border-b border-burgundy/15 pb-5">
            <div>
              <p className="text-eyebrow text-gold-muted">Curated Pairings</p>
              <h2 className="text-display-sub text-burgundy mt-1">
                Related Specimens
              </h2>
            </div>
            <Link
              href="/shop"
              className="text-xs font-semibold uppercase tracking-[0.18em] text-burgundy hover:text-gold-muted"
            >
              View All
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} theme="light" aspect="portrait" />
            ))}
          </div>
        </section>

        {/* Recently Viewed */}
        {hydrated && recentlyViewedProducts.length > 0 && (
          <section className="space-y-10 pt-8 border-t border-burgundy/15">
            <div>
              <p className="text-eyebrow text-gold-muted">Your Session</p>
              <h2 className="text-display-sub text-burgundy mt-1">
                Recently Inspected
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {recentlyViewedProducts.map((item) => (
                <ProductCard key={item.id} product={item} theme="light" aspect="portrait" />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Macro Image Zoom Modal */}
      {zoomOpen && (
        <div
          className="fixed inset-0 z-50 bg-charcoal/95 flex items-center justify-center p-6"
          onClick={() => setZoomOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            aria-label="Close zoom"
            className="absolute top-6 right-6 p-3 text-crystal hover:text-gold border border-gold/30"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={product.images[activeImgIndex]}
            alt={product.name}
            className="max-w-full max-h-[88vh] object-contain border border-gold/25"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
