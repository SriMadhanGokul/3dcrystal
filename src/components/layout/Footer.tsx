import React from "react";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="bg-charcoal text-crystal border-t border-gold/20">
      <div className="container-editorial py-20 lg:py-24">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 lg:gap-10 pb-16 border-b border-gold/15">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-6">
            <Link href="/" className="inline-flex items-center gap-3">
              <svg
                width="20"
                height="24"
                viewBox="0 0 24 28"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="text-gold"
                aria-hidden="true"
              >
                <path
                  d="M12 1L22 7.5V20.5L12 27L2 20.5V7.5L12 1Z"
                  stroke="currentColor"
                  strokeWidth="1.2"
                />
                <path
                  d="M12 1V27M2 7.5L22 20.5M22 7.5L2 20.5"
                  stroke="currentColor"
                  strokeWidth="0.7"
                  strokeOpacity="0.55"
                />
              </svg>
              <span className="font-serif text-2xl tracking-[0.26em] uppercase">
                HILYONIX
              </span>
            </Link>
            <p className="max-w-md font-sans text-sm leading-relaxed text-stonegrey">
              HILYONIX curates rare, unheated natural crystal formations and museum-grade
              mineral specimens selected directly from artisanal pockets across Brazil,
              Uruguay, Madagascar, and the Swiss Alps.
            </p>
            <p className="text-eyebrow text-gold">
              Nature Creates. We Curate.
            </p>
          </div>

          {/* Shop Links */}
          <div className="md:col-span-2 space-y-4">
            <h3 className="text-eyebrow text-gold">Curated Shop</h3>
            <ul className="space-y-2.5 text-sm text-stonegrey">
              <li>
                <Link href="/shop" className="hover:text-crystal transition-colors">
                  All Specimens
                </Link>
              </li>
              <li>
                <Link href="/collections" className="hover:text-crystal transition-colors">
                  Collections
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?collection=cathedral-quartz"
                  className="hover:text-crystal transition-colors"
                >
                  Cathedral Quartz
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?collection=geodes-clusters"
                  className="hover:text-crystal transition-colors"
                >
                  Geodes & Clusters
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?collection=sculptural-monoliths"
                  className="hover:text-crystal transition-colors"
                >
                  Sculptural Monoliths
                </Link>
              </li>
            </ul>
          </div>

          {/* Maison Links */}
          <div className="md:col-span-2 space-y-4">
            <h3 className="text-eyebrow text-gold">The Maison</h3>
            <ul className="space-y-2.5 text-sm text-stonegrey">
              <li>
                <Link href="/about" className="hover:text-crystal transition-colors">
                  Our Story
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="hover:text-crystal transition-colors">
                  Saved Wishlist
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-crystal transition-colors">
                  Shopping Bag
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-crystal transition-colors">
                  Private Concierge
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="md:col-span-3 space-y-4">
            <h3 className="text-eyebrow text-gold">Atelier & Inquiries</h3>
            <div className="space-y-2.5 text-sm text-stonegrey">
              <p>Rue du Rhône 48, 1204 Geneva</p>
              <p>concierge@hilyonix.atelier</p>
              <p>+41 22 518 09 40</p>
              <div className="pt-2 flex items-center gap-5 text-xs uppercase tracking-[0.18em] text-ivory/80">
                <a href="#newsletter" className="hover:text-gold transition-colors">
                  Journal
                </a>
                <Link href="/contact" className="hover:text-gold transition-colors">
                  Appointments
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-stonegrey/80">
          <p>© {new Date().getFullYear()} HILYONIX. Natural Mineral Atelier. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-6">
            <span>Frontend Demonstration Showcase</span>
            <Link href="/about" className="hover:text-crystal transition-colors">
              Provenance Charter
            </Link>
            <Link href="/contact" className="hover:text-crystal transition-colors">
              Privacy & Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
