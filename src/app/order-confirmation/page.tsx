"use client";

import React from "react";
import Link from "next/link";
import { Check, Printer, ArrowRight } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatPrice } from "@/data/crystals";
import { LuxuryLink } from "@/components/ui/LuxuryButton";

export default function OrderConfirmationPage() {
  const { lastOrder, hydrated } = useStore();

  if (!hydrated) {
    return (
      <div className="bg-crystal text-charcoal min-h-screen pt-36 text-center text-xs uppercase tracking-[0.2em] text-burgundy">
        Loading Acquisition Certificate…
      </div>
    );
  }

  if (!lastOrder) {
    return (
      <div className="bg-crystal text-charcoal min-h-screen pt-36 pb-28">
        <div className="container-editorial max-w-xl text-center space-y-6 border border-burgundy/15 bg-ivory/40 p-12">
          <p className="text-eyebrow text-gold-muted">Order Confirmation</p>
          <h1 className="text-display-sub text-burgundy">
            No Recent Demonstration Order
          </h1>
          <p className="text-sm text-charcoal/75">
            Add a crystal specimen to your bag and complete the demonstration checkout
            to view an acquisition certificate here.
          </p>
          <LuxuryLink href="/shop" variant="burgundy">
            Explore Collection
          </LuxuryLink>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-crystal text-charcoal min-h-screen pt-32 pb-28">
      <div className="container-editorial max-w-4xl space-y-10">
        {/* Certificate Header */}
        <div className="border border-burgundy/25 bg-ivory/50 p-8 sm:p-12 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-burgundy/15 pb-6">
            <div className="inline-flex items-center gap-3">
              <div className="w-10 h-10 bg-burgundy text-gold flex items-center justify-center">
                <Check className="w-5 h-5" />
              </div>
              <div>
                <p className="text-eyebrow text-gold-muted">
                  Demonstration Confirmation
                </p>
                <h1 className="font-serif text-3xl sm:text-4xl text-burgundy">
                  Thank You, {lastOrder.customer.firstName}.
                </h1>
              </div>
            </div>

            <div className="text-left sm:text-right">
              <p className="text-[11px] uppercase tracking-[0.18em] text-charcoal/65">
                Archive Reference
              </p>
              <p className="font-serif text-2xl text-burgundy">
                {lastOrder.orderNumber}
              </p>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-charcoal/75 bg-crystal border border-burgundy/15 p-4 leading-relaxed">
            <strong>Demonstration Notice:</strong> This confirmation was generated
            locally in your browser for HILYONIX UI demonstration purposes. No real
            payment was charged and no physical shipment was scheduled.
          </p>

          {/* Collector & Shipping Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2 text-sm">
            <div className="space-y-2">
              <p className="text-[11px] uppercase tracking-[0.18em] font-semibold text-burgundy">
                Collector & Destination
              </p>
              <p className="font-medium">
                {lastOrder.customer.firstName} {lastOrder.customer.lastName}
              </p>
              <p className="text-charcoal/75">{lastOrder.customer.email}</p>
              <p className="text-charcoal/75">{lastOrder.customer.phone}</p>
              <p className="text-charcoal/75 pt-1">
                {lastOrder.shippingAddress.line1}
                {lastOrder.shippingAddress.line2
                  ? `, ${lastOrder.shippingAddress.line2}`
                  : ""}
                <br />
                {lastOrder.shippingAddress.city}
                {lastOrder.shippingAddress.state
                  ? `, ${lastOrder.shippingAddress.state}`
                  : ""}{" "}
                {lastOrder.shippingAddress.postalCode}
                <br />
                {lastOrder.shippingAddress.country}
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-[11px] uppercase tracking-[0.18em] font-semibold text-burgundy">
                Dispatch Method (Simulated)
              </p>
              <p className="font-medium">{lastOrder.shippingMethod.label}</p>
              <p className="text-charcoal/75">
                Estimated window: {lastOrder.shippingMethod.eta}
              </p>
              <p className="text-charcoal/75 pt-1">
                Timestamp:{" "}
                {new Date(lastOrder.createdAt).toLocaleString("en-US", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </p>
            </div>
          </div>

          {/* Itemized Specimens */}
          <div className="pt-6 border-t border-burgundy/15 space-y-4">
            <p className="text-[11px] uppercase tracking-[0.18em] font-semibold text-burgundy">
              Reserved Specimens
            </p>
            <div className="divide-y divide-burgundy/10 border-y border-burgundy/15">
              {lastOrder.items.map((item) => (
                <div
                  key={`${item.productId}-${item.variantLabel}`}
                  className="py-4 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-14 h-16 object-cover bg-charcoal border border-burgundy/15 shrink-0"
                    />
                    <div className="min-w-0">
                      <Link
                        href={`/products/${item.slug}`}
                        className="font-serif text-xl text-burgundy hover:text-gold-muted block truncate"
                      >
                        {item.name}
                      </Link>
                      <p className="text-xs text-charcoal/65">
                        {item.variantLabel} · Qty {item.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="font-medium text-sm">
                    {formatPrice(item.unitPrice * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Totals */}
          <div className="max-w-xs ml-auto space-y-2 text-sm pt-2">
            <div className="flex justify-between text-charcoal/75">
              <span>Subtotal</span>
              <span>{formatPrice(lastOrder.subtotal)}</span>
            </div>
            {lastOrder.discount > 0 && (
              <div className="flex justify-between text-burgundy">
                <span>Privilege Reduction</span>
                <span>−{formatPrice(lastOrder.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-charcoal/75">
              <span>Courier</span>
              <span>
                {lastOrder.shippingCost === 0
                  ? "Complimentary"
                  : formatPrice(lastOrder.shippingCost)}
              </span>
            </div>
            <div className="flex justify-between pt-3 border-t border-burgundy/15 text-base font-medium">
              <span className="font-serif text-lg text-burgundy">Total</span>
              <span className="font-serif text-2xl text-charcoal">
                {formatPrice(lastOrder.total)}
              </span>
            </div>
          </div>

          <div className="pt-6 border-t border-burgundy/15 flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-5 py-3 border border-burgundy/30 text-burgundy hover:bg-burgundy hover:text-crystal text-xs font-semibold uppercase tracking-[0.18em] transition-colors"
            >
              <Printer className="w-4 h-4" />
              Print Certificate
            </button>

            <LuxuryLink href="/shop" variant="burgundy">
              Continue Exploring
              <ArrowRight className="w-3.5 h-3.5" />
            </LuxuryLink>
          </div>
        </div>
      </div>
    </div>
  );
}
