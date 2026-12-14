"use client";

import React from "react";
import Link from "next/link";
import { Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { PRODUCTS, formatPrice } from "@/data/crystals";
import { useStore } from "@/context/StoreContext";
import { LuxuryLink } from "@/components/ui/LuxuryButton";

export default function WishlistPage() {
  const { wishlistIds, toggleWishlist, addToCart, hydrated } = useStore();

  const savedProducts = PRODUCTS.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="bg-crystal text-charcoal min-h-screen pt-32 pb-28">
      <div className="container-editorial space-y-14">
        <div className="border-b border-burgundy/15 pb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="space-y-3">
            <p className="text-eyebrow text-gold-muted">Private Curation</p>
            <h1 className="text-display-section text-burgundy">Saved Wishlist</h1>
          </div>
          <p className="text-xs uppercase tracking-[0.2em] text-charcoal/65">
            {hydrated ? `${savedProducts.length} Specimens Saved` : "Loading…"}
          </p>
        </div>

        {!hydrated ? (
          <div className="py-20 text-center text-xs uppercase tracking-[0.2em] text-burgundy/60">
            Retrieving Saved Specimens…
          </div>
        ) : savedProducts.length === 0 ? (
          <div className="py-24 text-center space-y-6 border border-burgundy/15 bg-ivory/40">
            <h2 className="font-serif text-3xl text-burgundy">
              Your Wishlist is Empty
            </h2>
            <p className="text-sm text-charcoal/70 max-w-md mx-auto leading-relaxed">
              Bookmark singular quartz clusters, geodes, and mineral specimens while
              exploring the HILYONIX archive.
            </p>
            <LuxuryLink href="/shop" variant="burgundy">
              Explore Collection
              <ArrowRight className="w-3.5 h-3.5" />
            </LuxuryLink>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {savedProducts.map((product) => (
              <div
                key={product.id}
                className="border border-burgundy/15 bg-ivory/35 flex flex-col justify-between"
              >
                <div>
                  <Link
                    href={`/products/${product.slug}`}
                    className="block aspect-[4/5] bg-charcoal overflow-hidden"
                  >
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-700"
                    />
                  </Link>
                  <div className="p-6 space-y-2">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-gold-muted font-semibold">
                      {product.category}
                    </p>
                    <Link href={`/products/${product.slug}`}>
                      <h2 className="font-serif text-2xl text-burgundy hover:text-gold-muted transition-colors">
                        {product.name}
                      </h2>
                    </Link>
                    <p className="text-xs text-charcoal/70">{product.origin}</p>
                    <p className="font-serif text-xl text-charcoal pt-1">
                      {formatPrice(product.price)}
                    </p>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-4 border-t border-burgundy/10 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => addToCart(product, product.variants[0]?.id, 1, true)}
                    className="flex-1 inline-flex items-center justify-center gap-2 py-3 bg-burgundy text-crystal hover:bg-burgundy-rich text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    Move to Bag
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(product.id)}
                    aria-label={`Remove ${product.name} from wishlist`}
                    className="p-3 border border-burgundy/25 text-burgundy hover:bg-burgundy hover:text-crystal transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
