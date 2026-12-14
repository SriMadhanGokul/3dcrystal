"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Minus, Plus, Trash2, ArrowRight, Tag } from "lucide-react";
import { resolveCartProduct, useStore } from "@/context/StoreContext";
import { formatPrice } from "@/data/crystals";
import { LuxuryLink } from "@/components/ui/LuxuryButton";

export default function CartPage() {
  const {
    cart,
    updateQuantity,
    removeFromCart,
    subtotal,
    discountAmount,
    estimatedShipping,
    total,
    couponCode,
    applyCoupon,
    clearCoupon,
    hydrated,
  } = useStore();

  const [promoInput, setPromoInput] = useState("");
  const [promoFeedback, setPromoFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyCoupon(promoInput);
    setPromoFeedback(res);
    if (res.ok) setPromoInput("");
  };

  return (
    <div className="bg-crystal text-charcoal min-h-screen pt-32 pb-28">
      <div className="container-editorial space-y-14">
        <div className="border-b border-burgundy/15 pb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="space-y-3">
            <p className="text-eyebrow text-gold-muted">Acquisition Summary</p>
            <h1 className="text-display-section text-burgundy">Shopping Bag</h1>
          </div>
          <Link
            href="/shop"
            className="text-xs font-semibold uppercase tracking-[0.18em] text-burgundy hover:text-gold-muted"
          >
            Continue Exploring
          </Link>
        </div>

        {!hydrated ? (
          <div className="py-20 text-center text-xs uppercase tracking-[0.2em] text-burgundy/60">
            Loading Shopping Bag…
          </div>
        ) : cart.length === 0 ? (
          <div className="py-24 text-center space-y-6 border border-burgundy/15 bg-ivory/40">
            <h2 className="font-serif text-3xl text-burgundy">
              Your Acquisition Bag is Empty
            </h2>
            <p className="text-sm text-charcoal/70 max-w-md mx-auto leading-relaxed">
              Select a natural quartz formation or mineral monolith to begin your
              curated order.
            </p>
            <LuxuryLink href="/shop" variant="burgundy">
              Explore Collection
              <ArrowRight className="w-3.5 h-3.5" />
            </LuxuryLink>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Cart Lines */}
            <div className="lg:col-span-8 divide-y divide-burgundy/15 border-y border-burgundy/15">
              {cart.map((item) => {
                const product = resolveCartProduct(item.productId);
                if (!product) return null;
                return (
                  <div
                    key={item.key}
                    className="py-7 flex flex-col sm:flex-row gap-6 items-start sm:items-center"
                  >
                    <Link
                      href={`/products/${product.slug}`}
                      className="w-28 h-32 bg-charcoal shrink-0 border border-burgundy/15 overflow-hidden"
                    >
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    </Link>

                    <div className="flex-1 min-w-0 space-y-1.5">
                      <p className="text-[10px] uppercase tracking-[0.2em] text-gold-muted font-semibold">
                        {product.category}
                      </p>
                      <Link href={`/products/${product.slug}`}>
                        <h2 className="font-serif text-2xl text-burgundy hover:text-gold-muted transition-colors">
                          {product.name}
                        </h2>
                      </Link>
                      <p className="text-xs text-charcoal/70">
                        Presentation: {item.variantLabel}
                      </p>
                      <p className="text-xs text-charcoal/60">
                        {product.dimensions} · {product.weight}
                      </p>
                    </div>

                    <div className="flex items-center gap-6 self-end sm:self-center">
                      <div className="inline-flex items-center border border-burgundy/25">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.key, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="px-3 py-2 text-burgundy hover:bg-ivory"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3.5 text-sm font-medium">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.key, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="px-3 py-2 text-burgundy hover:bg-ivory"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-right min-w-[90px]">
                        <p className="font-serif text-xl text-charcoal">
                          {formatPrice(item.unitPrice * item.quantity)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.key)}
                        aria-label={`Remove ${product.name}`}
                        className="p-2 text-charcoal/55 hover:text-burgundy transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Summary Sidebar */}
            <aside className="lg:col-span-4 bg-ivory/60 border border-burgundy/15 p-7 sm:p-9 space-y-7 lg:sticky lg:top-28">
              <h2 className="font-serif text-2xl text-burgundy border-b border-burgundy/15 pb-4">
                Order Summary
              </h2>

              {/* Privilege Code */}
              <form onSubmit={handleApplyPromo} className="space-y-2.5">
                <label
                  htmlFor="promo-input"
                  className="text-[11px] font-semibold uppercase tracking-[0.18em] text-burgundy/80 flex items-center gap-1.5"
                >
                  <Tag className="w-3.5 h-3.5 text-gold-muted" />
                  Privilege Code (Demo: HILYONIX10)
                </label>
                <div className="flex gap-2">
                  <input
                    id="promo-input"
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="HILYONIX10"
                    className="flex-1 bg-crystal border border-burgundy/25 focus:border-burgundy outline-none px-3.5 py-2.5 text-xs uppercase tracking-[0.14em]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 bg-burgundy text-crystal text-[11px] font-semibold uppercase tracking-[0.16em] hover:bg-burgundy-rich transition-colors"
                  >
                    Apply
                  </button>
                </div>
                {promoFeedback && (
                  <p
                    className={`text-xs ${
                      promoFeedback.ok ? "text-burgundy font-medium" : "text-burgundy/75"
                    }`}
                  >
                    {promoFeedback.message}
                  </p>
                )}
                {couponCode && (
                  <div className="flex items-center justify-between text-xs bg-crystal px-3 py-2 border border-burgundy/15">
                    <span>Applied: {couponCode}</span>
                    <button
                      type="button"
                      onClick={clearCoupon}
                      className="text-burgundy underline text-[11px]"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </form>

              {/* Totals */}
              <div className="space-y-3 text-sm pt-2 border-t border-burgundy/15">
                <div className="flex justify-between text-charcoal/75">
                  <span>Subtotal</span>
                  <span className="text-charcoal font-medium">{formatPrice(subtotal)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-burgundy">
                    <span>Privilege Reduction</span>
                    <span>−{formatPrice(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-charcoal/75">
                  <span>Insured Museum Courier</span>
                  <span className="text-charcoal font-medium">
                    {estimatedShipping === 0 ? "Complimentary" : formatPrice(estimatedShipping)}
                  </span>
                </div>
                <div className="flex justify-between pt-4 border-t border-burgundy/15 text-lg">
                  <span className="font-serif text-burgundy">Total</span>
                  <span className="font-serif text-2xl font-medium text-charcoal">
                    {formatPrice(total)}
                  </span>
                </div>
              </div>

              <LuxuryLink href="/checkout" variant="burgundy" className="w-full">
                Proceed to Checkout
                <ArrowRight className="w-3.5 h-3.5" />
              </LuxuryLink>

              <p className="text-[11px] text-charcoal/65 leading-relaxed">
                Every specimen ships insured in custom archival crating. Complimentary
                white-glove delivery on acquisitions above $2,000.
              </p>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
