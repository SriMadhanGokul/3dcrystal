"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { X, Search, ArrowRight } from "lucide-react";
import { PRODUCTS, formatPrice } from "@/data/crystals";
import { useStore } from "@/context/StoreContext";

export function SearchOverlay() {
  const { isSearchOpen, setIsSearchOpen } = useStore();
  const [query, setQuery] = useState("");

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsSearchOpen(false);
    };
    if (isSearchOpen) {
      window.addEventListener("keydown", onKeyDown);
    }
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isSearchOpen, setIsSearchOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PRODUCTS.slice(0, 4);
    return PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.origin.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q)
    );
  }, [query]);

  if (!isSearchOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-charcoal/95 backdrop-blur-md flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label="Search Crystal Catalog"
    >
      <div className="container-editorial py-8 flex items-center justify-between border-b border-gold/20">
        <span className="text-eyebrow text-gold">Specimen Search</span>
        <button
          type="button"
          onClick={() => setIsSearchOpen(false)}
          aria-label="Close Search"
          className="text-crystal/80 hover:text-gold transition-colors p-2"
        >
          <X className="w-6 h-6 stroke-[1.4]" />
        </button>
      </div>

      <div className="container-editorial py-10 flex-1 overflow-y-auto">
        <div className="relative max-w-3xl mb-12">
          <Search className="w-5 h-5 text-gold absolute left-0 top-1/2 -translate-y-1/2 stroke-[1.4]" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by mineral, origin, or specimen name..."
            className="w-full bg-transparent border-b border-gold/35 focus:border-gold outline-none pl-9 pb-4 pt-2 font-serif text-2xl sm:text-4xl font-light text-crystal placeholder:text-stonegrey/50"
          />
        </div>

        <div className="mb-6 flex items-center justify-between">
          <p className="text-eyebrow text-stonegrey">
            {query ? `${results.length} Specimens Found` : "Curated Suggestions"}
          </p>
          <Link
            href="/shop"
            onClick={() => setIsSearchOpen(false)}
            className="text-xs font-medium uppercase tracking-[0.2em] text-gold hover:text-gold-light inline-flex items-center gap-2"
          >
            View All Specimens
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {results.length === 0 ? (
          <p className="font-serif text-2xl text-stonegrey py-12">
            No crystal specimens match &ldquo;{query}&rdquo;. Try &ldquo;Quartz&rdquo;,
            &ldquo;Amethyst&rdquo;, &ldquo;Brazil&rdquo;, or &ldquo;Alpine&rdquo;.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {results.map((product) => (
              <Link
                key={product.id}
                href={`/products/${product.slug}`}
                onClick={() => setIsSearchOpen(false)}
                className="group block border border-gold/15 hover:border-gold/50 transition-colors bg-burgundy-deep/40"
              >
                <div className="aspect-[4/5] overflow-hidden bg-charcoal">
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-700 ease-luxury group-hover:scale-105"
                  />
                </div>
                <div className="p-4 space-y-1.5">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-gold">
                    {product.category}
                  </p>
                  <h4 className="font-serif text-lg text-crystal group-hover:text-gold transition-colors">
                    {product.name}
                  </h4>
                  <p className="text-xs text-stonegrey">{formatPrice(product.price)}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
