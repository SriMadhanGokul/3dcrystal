"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { COLLECTIONS, CollectionSlug, PRODUCTS } from "@/data/crystals";
import { ProductCard } from "@/components/products/ProductCard";
import { cn } from "@/lib/utils";

type SortOption = "featured" | "price-asc" | "price-desc" | "weight-desc" | "rarity-desc";

function ShopContent() {
  const searchParams = useSearchParams();
  const initialCollection = searchParams.get("collection") as CollectionSlug | "all" | null;

  const [selectedCollection, setSelectedCollection] = useState<string>(
    initialCollection || "all"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [only3D, setOnly3D] = useState(false);

  useEffect(() => {
    const col = searchParams.get("collection");
    if (col) setSelectedCollection(col);
  }, [searchParams]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = PRODUCTS.filter((p) => {
      if (selectedCollection !== "all" && p.collectionSlug !== selectedCollection) {
        return false;
      }
      if (only3D && !p.has3DModel) {
        return false;
      }
      if (q) {
        return (
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.origin.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q)
        );
      }
      return true;
    });

    const sorted = [...list];
    switch (sortBy) {
      case "price-asc":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        sorted.sort((a, b) => b.price - a.price);
        break;
      case "weight-desc":
        sorted.sort((a, b) => b.weightGrams - a.weightGrams);
        break;
      case "rarity-desc":
        sorted.sort((a, b) => b.rarityIndex - a.rarityIndex);
        break;
      default:
        sorted.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
    }
    return sorted;
  }, [selectedCollection, searchQuery, sortBy, only3D]);

  return (
    <div className="bg-charcoal text-crystal min-h-screen pt-32 pb-28">
      <div className="container-editorial space-y-12">
        {/* Editorial Header */}
        <div className="border-b border-gold/20 pb-12 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="space-y-4 max-w-2xl">
            <p className="text-eyebrow text-gold">Complete Mineral Archive</p>
            <h1 className="text-display-section text-crystal">
              Shop All Crystals
            </h1>
          </div>
          <p className="text-sm sm:text-base text-ivory/75 max-w-md leading-relaxed">
            Each specimen is individually photographed, measured, and documented for
            collector provenance.
          </p>
        </div>

        {/* Filter & Search Toolbar */}
        <div className="space-y-6 pb-8 border-b border-gold/15">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            {/* Collection Pills */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedCollection("all")}
                className={cn(
                  "px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] border transition-colors",
                  selectedCollection === "all"
                    ? "bg-gold text-charcoal border-gold"
                    : "border-gold/25 text-ivory/80 hover:border-gold hover:text-gold"
                )}
              >
                All ({PRODUCTS.length})
              </button>
              {COLLECTIONS.map((col) => (
                <button
                  key={col.slug}
                  type="button"
                  onClick={() => setSelectedCollection(col.slug)}
                  className={cn(
                    "px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] border transition-colors",
                    selectedCollection === col.slug
                      ? "bg-gold text-charcoal border-gold"
                      : "border-gold/25 text-ivory/80 hover:border-gold hover:text-gold"
                  )}
                >
                  {col.title}
                </button>
              ))}
            </div>

            {/* Search + 3D + Sort */}
            <div className="flex flex-wrap items-center gap-4">
              <div className="relative min-w-[220px] flex-1 sm:flex-initial">
                <Search className="w-4 h-4 text-gold/80 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter by name or origin..."
                  className="w-full bg-burgundy-deep/40 border border-gold/25 focus:border-gold outline-none pl-9 pr-8 py-2 text-xs text-crystal placeholder:text-stonegrey/60"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear filter"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stonegrey hover:text-crystal"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setOnly3D((v) => !v)}
                className={cn(
                  "px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] border transition-colors",
                  only3D
                    ? "bg-burgundy border-gold text-gold"
                    : "border-gold/25 text-stonegrey hover:text-crystal"
                )}
              >
                3D Interactive Only
              </button>

              <div className="inline-flex items-center gap-2 border border-gold/25 px-3 py-1.5 bg-burgundy-deep/30">
                <SlidersHorizontal className="w-3.5 h-3.5 text-gold" />
                <select
                  aria-label="Sort specimens"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="bg-transparent text-xs text-crystal outline-none cursor-pointer pr-2"
                >
                  <option value="featured" className="bg-charcoal">
                    Sort: Curated Featured
                  </option>
                  <option value="price-asc" className="bg-charcoal">
                    Price: Low to High
                  </option>
                  <option value="price-desc" className="bg-charcoal">
                    Price: High to Low
                  </option>
                  <option value="weight-desc" className="bg-charcoal">
                    Weight: Heaviest First
                  </option>
                  <option value="rarity-desc" className="bg-charcoal">
                    Rarity Index
                  </option>
                </select>
              </div>
            </div>
          </div>

          <div className="text-xs text-stonegrey">
            Showing {filteredProducts.length} of {PRODUCTS.length} natural specimens
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="py-24 text-center space-y-5 border border-gold/15 bg-burgundy-deep/20">
            <p className="font-serif text-3xl text-crystal">
              No specimens match your current selection.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCollection("all");
                setSearchQuery("");
                setOnly3D(false);
              }}
              className="px-6 py-3 bg-gold text-charcoal text-xs font-semibold uppercase tracking-[0.2em]"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
            {filteredProducts.map((product, index) => {
              // Subtle editorial rhythm: alternate span 7/5 on desktop rows of 2, or clean 6/6
              const colSpan =
                index % 4 === 0 || index % 4 === 3
                  ? "lg:col-span-7"
                  : "lg:col-span-5";
              const aspect =
                index % 4 === 0 || index % 4 === 3 ? "landscape" : "portrait";
              return (
                <div key={product.id} className={colSpan}>
                  <ProductCard product={product} theme="dark" aspect={aspect} />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-charcoal pt-36 text-center text-xs uppercase tracking-[0.2em] text-gold">
          Loading Specimen Archive…
        </div>
      }
    >
      <ShopContent />
    </Suspense>
  );
}
