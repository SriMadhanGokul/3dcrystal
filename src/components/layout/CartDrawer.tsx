"use client";

import React from "react";
import Link from "next/link";
import { X, Minus, Plus, Trash2, ArrowRight } from "lucide-react";
import { resolveCartProduct, useStore } from "@/context/StoreContext";
import { formatPrice } from "@/data/crystals";
import { LuxuryLink } from "@/components/ui/LuxuryButton";

export function CartDrawer() {
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    subtotal,
    estimatedShipping,
    total,
  } = useStore();

  if (!isCartOpen) return null;

  const freeShippingRemaining = Math.max(0, 2000 - subtotal);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-charcoal/75 backdrop-blur-sm"
        onClick={() => setIsCartOpen(false)}
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 w-full max-w-md bg-charcoal text-crystal border-l border-gold/20 flex flex-col h-full">
        <div className="px-7 py-6 border-b border-gold/15 flex items-center justify-between">
          <div>
            <p className="text-eyebrow text-gold">Acquisition Bag</p>
            <h2 className="font-serif text-2xl font-medium mt-1">
              Selected Specimens
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label="Close Bag"
            className="p-2 text-stonegrey hover:text-crystal transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Complimentary white-glove shipping progress */}
        <div className="px-7 py-3.5 bg-burgundy-deep/60 border-b border-gold/10 text-xs text-ivory/85">
          {freeShippingRemaining === 0 && subtotal > 0 ? (
            <span>Complimentary insured museum courier unlocked.</span>
          ) : (
            <span>
              Add {formatPrice(freeShippingRemaining)} more for complimentary insured
              white-glove delivery.
            </span>
          )}
        </div>

        <div className="flex-1 overflow-y-auto px-7 py-6 space-y-6">
          {cart.length === 0 ? (
            <div className="py-16 text-center space-y-5">
              <p className="font-serif text-2xl text-ivory">Your bag is currently empty.</p>
              <p className="text-sm text-stonegrey max-w-xs mx-auto">
                Explore naturally formed quartz clusters, geodes, and sculptural mineral
                monoliths.
              </p>
              <LuxuryLink
                href="/shop"
                variant="outline-light"
                onClick={() => setIsCartOpen(false)}
              >
                Explore Collection
              </LuxuryLink>
            </div>
          ) : (
            cart.map((item) => {
              const product = resolveCartProduct(item.productId);
              if (!product) return null;
              return (
                <div
                  key={item.key}
                  className="flex gap-4 pb-6 border-b border-gold/12"
                >
                  <Link
                    href={`/products/${product.slug}`}
                    onClick={() => setIsCartOpen(false)}
                    className="w-20 h-24 shrink-0 bg-burgundy-deep overflow-hidden border border-gold/15"
                  >
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  </Link>
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/products/${product.slug}`}
                          onClick={() => setIsCartOpen(false)}
                          className="font-serif text-lg leading-snug text-crystal hover:text-gold transition-colors truncate"
                        >
                          {product.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.key)}
                          aria-label={`Remove ${product.name}`}
                          className="text-stonegrey/70 hover:text-gold transition-colors p-0.5"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-xs text-stonegrey mt-0.5">{item.variantLabel}</p>
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      <div className="inline-flex items-center border border-gold/25">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.key, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="px-2.5 py-1 text-stonegrey hover:text-crystal transition-colors"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2.5 text-xs font-medium">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.key, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="px-2.5 py-1 text-stonegrey hover:text-crystal transition-colors"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <span className="text-sm font-medium text-ivory">
                        {formatPrice(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-7 border-t border-gold/20 bg-burgundy-deep/35 space-y-4">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-stonegrey">
                <span>Subtotal</span>
                <span className="text-crystal">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-stonegrey">
                <span>Insured Courier</span>
                <span className="text-crystal">
                  {estimatedShipping === 0 ? "Complimentary" : formatPrice(estimatedShipping)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-gold/15 text-base font-medium">
                <span className="font-serif text-lg">Estimated Total</span>
                <span className="text-gold">{formatPrice(total)}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 pt-2">
              <LuxuryLink
                href="/checkout"
                variant="gold"
                onClick={() => setIsCartOpen(false)}
                className="w-full"
              >
                Proceed to Checkout
                <ArrowRight className="w-3.5 h-3.5" />
              </LuxuryLink>
              <LuxuryLink
                href="/cart"
                variant="outline-light"
                onClick={() => setIsCartOpen(false)}
                className="w-full"
              >
                View Full Bag
              </LuxuryLink>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
