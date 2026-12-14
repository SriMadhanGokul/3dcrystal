import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { COLLECTIONS, getProductsByCollection, formatPrice } from "@/data/crystals";
import { LuxuryLink } from "@/components/ui/LuxuryButton";

export const metadata = {
  title: "Crystal Collections",
  description:
    "Explore HILYONIX curated chapters: Cathedral Quartz, Geodes & Clusters, Sculptural Monoliths, and Matrix Specimens.",
};

export default function CollectionsPage() {
  return (
    <div className="bg-charcoal text-crystal min-h-screen pt-32 pb-28">
      <div className="container-editorial space-y-20">
        {/* Header */}
        <div className="border-b border-gold/20 pb-12 max-w-3xl space-y-5">
          <p className="text-eyebrow text-gold">Curated Geological Chapters</p>
          <h1 className="text-display-section text-crystal">
            Crystal Collections
          </h1>
          <p className="text-sm sm:text-base text-ivory/80 leading-relaxed">
            Our archive is organized into four mineralogical disciplines, each defined
            by distinct growth habits, optical behavior, and geological provenance.
          </p>
        </div>

        {/* Chapters */}
        <div className="space-y-24">
          {COLLECTIONS.map((collection, idx) => {
            const items = getProductsByCollection(collection.slug);
            const reverse = idx % 2 === 1;

            return (
              <section
                key={collection.slug}
                className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center pb-20 border-b border-gold/15 last:border-b-0"
              >
                <div className={`lg:col-span-6 ${reverse ? "lg:order-2" : ""}`}>
                  <Link
                    href={`/shop?collection=${collection.slug}`}
                    className="group block aspect-[5/4] overflow-hidden border border-gold/25 bg-burgundy-deep"
                  >
                    <img
                      src={collection.heroImage}
                      alt={collection.title}
                      className="w-full h-full object-cover transition-transform duration-700 ease-luxury group-hover:scale-[1.04]"
                    />
                  </Link>
                </div>

                <div className={`lg:col-span-6 space-y-6 ${reverse ? "lg:order-1" : ""}`}>
                  <div className="flex items-center gap-4 text-xs uppercase tracking-[0.22em] text-gold">
                    <span>Chapter {collection.romanIndex}</span>
                    <span className="h-px w-10 bg-gold/40" />
                    <span className="text-stonegrey">{collection.originFocus}</span>
                  </div>

                  <h2 className="text-display-section text-crystal">
                    {collection.title}
                  </h2>

                  <p className="font-serif italic text-xl text-ivory/90">
                    {collection.tagline}
                  </p>

                  <p className="text-sm sm:text-base text-stonegrey leading-relaxed max-w-xl">
                    {collection.description}
                  </p>

                  {/* Preview items in collection */}
                  <div className="pt-4 border-t border-gold/15 space-y-3">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-gold/80">
                      Featured Specimens ({items.length})
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {items.map((prod) => (
                        <Link
                          key={prod.id}
                          href={`/products/${prod.slug}`}
                          className="flex items-center justify-between gap-3 p-3 border border-gold/15 hover:border-gold/50 bg-burgundy-deep/30 transition-colors"
                        >
                          <span className="font-serif text-base text-crystal truncate">
                            {prod.name}
                          </span>
                          <span className="text-xs text-gold shrink-0">
                            {formatPrice(prod.price)}
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2">
                    <LuxuryLink
                      href={`/shop?collection=${collection.slug}`}
                      variant="gold"
                    >
                      Explore {collection.title}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </LuxuryLink>
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
