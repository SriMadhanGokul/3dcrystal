"use client";

import React from "react";
import Link from "next/link";
import { Heart, ShoppingBag, Box } from "lucide-react";
import { CrystalProduct, formatPrice } from "@/data/crystals";
import { useStore } from "@/context/StoreContext";
import { cn } from "@/lib/utils";

interface ProductCardProps {
  product: CrystalProduct;
  theme?: "dark" | "light";
  aspect?: "portrait" | "tall" | "square" | "landscape";
  className?: string;
}

const aspectMap = {
  portrait: "aspect-[4/5]",
  tall: "aspect-[3/4]",
  square: "aspect-square",
  landscape: "aspect-[5/4]",
};

export function ProductCard({
  product,
  theme = "dark",
  aspect = "portrait",
  className,
}: ProductCardProps) {
  const { addToCart, toggleWishlist, isWishlisted, hydrated } = useStore();
  const wishlisted = hydrated && isWishlisted(product.id);
  const isDark = theme === "dark";

  return (
    <article
      className={cn(
        "group relative flex flex-col border transition-colors duration-500",
        isDark
          ? "border-gold/18 bg-burgundy-deep/30 hover:border-gold/45"
          : "border-burgundy/15 bg-crystal hover:border-burgundy/40",
        className
      )}
    >
      {/* Image Frame */}
      <div className={cn("relative overflow-hidden bg-charcoal", aspectMap[aspect])}>
        <Link href={`/products/${product.slug}`} className="block w-full h-full">
          <img
            src={product.images[0]}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-700 ease-luxury group-hover:scale-[1.04]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal/65 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity duration-500" />
        </Link>

        {/* Top-left 3D / Origin Tag */}
        <div className="absolute top-4 left-4 flex items-center gap-2 pointer-events-none">
          {product.has3DModel && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-charcoal/80 backdrop-blur-sm border border-gold/30 text-[10px] font-sans font-semibold uppercase tracking-[0.18em] text-gold">
              <Box className="w-3 h-3" />
              3D View
            </span>
          )}
        </div>

        {/* Top-right Wishlist Button */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className={cn(
            "absolute top-4 right-4 p-2.5 border backdrop-blur-sm transition-all duration-300",
            wishlisted
              ? "bg-gold border-gold text-charcoal"
              : "bg-charcoal/70 border-gold/25 text-crystal hover:border-gold hover:text-gold"
          )}
        >
          <Heart
            className={cn("w-4 h-4 stroke-[1.5]", wishlisted && "fill-current")}
          />
        </button>
      </div>

      {/* Content */}
      <div className="p-6 flex-1 flex flex-col justify-between gap-5">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <span
              className={cn(
                "text-[10px] font-sans font-semibold uppercase tracking-[0.22em]",
                isDark ? "text-gold" : "text-burgundy/75"
              )}
            >
              {product.category}
            </span>
            <span
              className={cn(
                "text-[11px] font-sans",
                isDark ? "text-stonegrey" : "text-charcoal/60"
              )}
            >
              {product.weight}
            </span>
          </div>

          <Link href={`/products/${product.slug}`} className="block">
            <h3
              className={cn(
                "text-display-product transition-colors duration-300",
                isDark
                  ? "text-crystal group-hover:text-gold"
                  : "text-burgundy group-hover:text-gold-muted"
              )}
            >
              {product.name}
            </h3>
          </Link>

          <p
            className={cn(
              "text-xs leading-relaxed line-clamp-2",
              isDark ? "text-stonegrey" : "text-charcoal/70"
            )}
          >
            {product.shortDescription}
          </p>
        </div>

        <div
          className={cn(
            "pt-4 border-t flex items-center justify-between gap-3",
            isDark ? "border-gold/12" : "border-burgundy/10"
          )}
        >
          <div>
            <p
              className={cn(
                "font-serif text-xl font-medium",
                isDark ? "text-ivory" : "text-charcoal"
              )}
            >
              {formatPrice(product.price)}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href={`/products/${product.slug}`}
              className={cn(
                "text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors py-2",
                isDark
                  ? "text-ivory/80 hover:text-gold"
                  : "text-burgundy/80 hover:text-burgundy"
              )}
            >
              View Details
            </Link>
            <button
              type="button"
              onClick={() => addToCart(product, product.variants[0]?.id, 1, true)}
              className={cn(
                "inline-flex items-center gap-1.5 px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] border transition-all duration-300",
                isDark
                  ? "border-gold/40 text-gold hover:bg-gold hover:text-charcoal"
                  : "border-burgundy/35 text-burgundy hover:bg-burgundy hover:text-crystal"
              )}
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
