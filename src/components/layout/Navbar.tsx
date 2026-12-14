"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search, Heart, ShoppingBag, Menu, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/collections", label: "Collections" },
  { href: "/about", label: "Our Story" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const { cartCount, wishlistIds, setIsCartOpen, setIsSearchOpen, hydrated } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isLightPage =
    pathname === "/about" ||
    pathname === "/cart" ||
    pathname === "/checkout" ||
    pathname === "/order-confirmation" ||
    pathname === "/wishlist" ||
    pathname?.startsWith("/products/");

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // The header always uses the taupe brand background with white type (all pages, all scroll states).
  const useDarkHeader = true;
  void isLightPage;

  return (
    <>
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-luxury",
          scrolled
            ? "bg-charcoal/95 backdrop-blur-md border-b border-white/10 py-3.5"
            : "bg-charcoal/95 backdrop-blur-sm border-b border-white/10 py-5"
        )}
      >
        <div className="container-editorial flex items-center justify-between">
          {/* Left: Brand Wordmark */}
          <Link
            href="/"
            className={cn(
              "group flex items-center gap-3 transition-colors duration-300",
              useDarkHeader ? "text-crystal" : "text-burgundy"
            )}
            aria-label="HILYONIX Home"
          >
            <svg
              width="22"
              height="26"
              viewBox="0 0 24 28"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="text-gold transition-transform duration-500 group-hover:scale-105"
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
            <span className="font-serif text-xl sm:text-2xl font-medium tracking-[0.26em] uppercase">
              HILYONIX
            </span>
          </Link>

          {/* Centre: Desktop Navigation */}
          <nav
            className="hidden lg:flex items-center gap-9"
            aria-label="Primary Navigation"
          >
            {NAV_LINKS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname?.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative font-sans text-[12px] font-medium uppercase tracking-[0.2em] transition-colors duration-300 py-1",
                    useDarkHeader
                      ? active
                        ? "text-gold"
                        : "text-crystal/85 hover:text-gold"
                      : active
                      ? "text-burgundy"
                      : "text-charcoal/75 hover:text-burgundy"
                  )}
                >
                  {item.label}
                  <span
                    className={cn(
                      "absolute left-0 right-0 bottom-0 h-px bg-gold transition-transform duration-300 origin-left",
                      active ? "scale-x-100" : "scale-x-0"
                    )}
                  />
                </Link>
              );
            })}
          </nav>

          {/* Right: Utility Actions */}
          <div className="flex items-center gap-4 sm:gap-6">
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              aria-label="Search specimens"
              className={cn(
                "flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] transition-colors",
                useDarkHeader
                  ? "text-crystal/85 hover:text-gold"
                  : "text-charcoal/80 hover:text-burgundy"
              )}
            >
              <Search className="w-[17px] h-[17px] stroke-[1.5]" />
              <span className="hidden xl:inline">Search</span>
            </button>

            <Link
              href="/wishlist"
              aria-label="Wishlist"
              className={cn(
                "relative flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.16em] transition-colors",
                useDarkHeader
                  ? "text-crystal/85 hover:text-gold"
                  : "text-charcoal/80 hover:text-burgundy"
              )}
            >
              <Heart className="w-[17px] h-[17px] stroke-[1.5]" />
              <span className="hidden xl:inline">Wishlist</span>
              {hydrated && wishlistIds.length > 0 && (
                <span className="ml-0.5 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-semibold bg-gold text-charcoal">
                  {wishlistIds.length}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label="Shopping Bag"
              className={cn(
                "relative flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.16em] transition-colors",
                useDarkHeader
                  ? "text-crystal/85 hover:text-gold"
                  : "text-charcoal/80 hover:text-burgundy"
              )}
            >
              <ShoppingBag className="w-[17px] h-[17px] stroke-[1.5]" />
              <span className="hidden xl:inline">Bag</span>
              {hydrated && cartCount > 0 && (
                <span className="ml-0.5 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-semibold bg-gold text-charcoal">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle Menu"
              className={cn(
                "lg:hidden p-1 transition-colors",
                useDarkHeader ? "text-crystal" : "text-burgundy"
              )}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Full-Height Editorial Menu */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-charcoal text-crystal flex flex-col justify-between pt-28 pb-10 px-8 lg:hidden">
          <nav className="flex flex-col gap-6 border-t border-gold/20 pt-8">
            {NAV_LINKS.map((item, idx) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-baseline justify-between border-b border-gold/10 pb-4 font-serif text-3xl font-light tracking-wide text-crystal hover:text-gold transition-colors"
              >
                <span>{item.label}</span>
                <span className="font-sans text-xs tracking-[0.2em] text-gold/70">
                  0{idx + 1}
                </span>
              </Link>
            ))}
          </nav>

          <div className="space-y-4 border-t border-gold/20 pt-6 text-xs text-stonegrey tracking-[0.14em] uppercase">
            <div className="flex items-center justify-between">
              <Link href="/cart" className="hover:text-gold">
                Shopping Bag ({hydrated ? cartCount : 0})
              </Link>
              <Link href="/wishlist" className="hover:text-gold">
                Wishlist ({hydrated ? wishlistIds.length : 0})
              </Link>
            </div>
            <p className="text-[11px] text-stonegrey/70 normal-case tracking-normal">
              HILYONIX Atelier — Geneva · São Paulo · Antwerp
            </p>
          </div>
        </div>
      )}
    </>
  );
}
