"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldAlert, Lock, ArrowRight } from "lucide-react";
import { resolveCartProduct, useStore } from "@/context/StoreContext";
import { formatPrice } from "@/data/crystals";
import { LuxuryLink } from "@/components/ui/LuxuryButton";

const SHIPPING_OPTIONS = [
  {
    id: "insured-courier",
    label: "Insured Museum Air Courier",
    eta: "4–6 business days",
    baseCost: 65,
  },
  {
    id: "white-glove",
    label: "White-Glove Private Placement",
    eta: "7–10 business days",
    baseCost: 195,
  },
];

export default function CheckoutPage() {
  const router = useRouter();
  const {
    cart,
    subtotal,
    discountAmount,
    couponCode,
    placeDemoOrder,
    hydrated,
  } = useStore();

  const [shippingId, setShippingId] = useState(SHIPPING_OPTIONS[0].id);
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    postalCode: "",
    country: "Switzerland",
    cardName: "",
    cardNumber: "",
    cardExpiry: "",
    cardCvc: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const selectedShipping =
    SHIPPING_OPTIONS.find((s) => s.id === shippingId) ?? SHIPPING_OPTIONS[0];
  const shippingCost =
    selectedShipping.id === "insured-courier" && subtotal - discountAmount >= 2000
      ? 0
      : selectedShipping.baseCost;
  const orderTotal = Math.max(0, subtotal - discountAmount + shippingCost);

  const validate = () => {
    const next: Record<string, string> = {};
    if (!form.firstName.trim()) next.firstName = "Required";
    if (!form.lastName.trim()) next.lastName = "Required";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      next.email = "Valid email required";
    if (!form.phone.trim()) next.phone = "Required";
    if (!form.line1.trim()) next.line1 = "Street address required";
    if (!form.city.trim()) next.city = "City required";
    if (!form.postalCode.trim()) next.postalCode = "Postal code required";
    if (!form.cardName.trim()) next.cardName = "Cardholder name required";
    const digits = form.cardNumber.replace(/\s+/g, "");
    if (digits.length < 12) next.cardNumber = "Enter 16-digit demonstration number";
    if (!/^\d{2}\s*\/\s*\d{2}$/.test(form.cardExpiry.trim()))
      next.cardExpiry = "Use MM/YY format";
    if (form.cardCvc.trim().length < 3) next.cardCvc = "3–4 digits";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const items = cart
      .map((item) => {
        const prod = resolveCartProduct(item.productId);
        if (!prod) return null;
        return {
          productId: prod.id,
          name: prod.name,
          slug: prod.slug,
          image: prod.images[0],
          variantLabel: item.variantLabel,
          unitPrice: item.unitPrice,
          quantity: item.quantity,
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));

    placeDemoOrder({
      customer: {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
      },
      shippingAddress: {
        line1: form.line1.trim(),
        line2: form.line2.trim() || undefined,
        city: form.city.trim(),
        state: form.state.trim(),
        postalCode: form.postalCode.trim(),
        country: form.country.trim(),
      },
      shippingMethod: {
        id: selectedShipping.id,
        label: selectedShipping.label,
        cost: shippingCost,
        eta: selectedShipping.eta,
      },
      items,
      subtotal,
      discount: discountAmount,
      shippingCost,
      total: orderTotal,
      couponCode: couponCode || undefined,
    });

    router.push("/order-confirmation");
  };

  if (hydrated && cart.length === 0) {
    return (
      <div className="bg-crystal text-charcoal min-h-screen pt-36 pb-28">
        <div className="container-editorial max-w-xl text-center space-y-6 border border-burgundy/15 bg-ivory/40 p-12">
          <p className="text-eyebrow text-gold-muted">Checkout</p>
          <h1 className="text-display-sub text-burgundy">
            Your Shopping Bag is Empty
          </h1>
          <p className="text-sm text-charcoal/70">
            Select a natural crystal specimen before proceeding to checkout.
          </p>
          <LuxuryLink href="/shop" variant="burgundy">
            Return to Archive
          </LuxuryLink>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-crystal text-charcoal min-h-screen pt-32 pb-28">
      <div className="container-editorial space-y-10">
        {/* Clear Frontend Demo Notice */}
        <div className="border border-burgundy/30 bg-burgundy text-crystal p-5 flex items-start gap-4">
          <ShieldAlert className="w-5 h-5 text-gold shrink-0 mt-0.5" />
          <div className="space-y-1 text-xs sm:text-sm">
            <p className="font-semibold uppercase tracking-[0.18em] text-gold">
              Frontend Demonstration Checkout
            </p>
            <p className="text-ivory/85 leading-relaxed">
              This interface demonstrates form validation and order confirmation flow.
              No real payment is processed, no card data is transmitted, and no
              shipment is dispatched. Do not enter real financial credentials.
            </p>
          </div>
        </div>

        <div className="border-b border-burgundy/15 pb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="text-eyebrow text-gold-muted">Private Acquisition</p>
            <h1 className="text-display-section text-burgundy">Checkout</h1>
          </div>
          <Link
            href="/cart"
            className="text-xs font-semibold uppercase tracking-[0.18em] text-burgundy hover:text-gold-muted"
          >
            Return to Bag
          </Link>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start"
        >
          {/* Left Form Columns */}
          <div className="lg:col-span-7 space-y-12">
            {/* Step 1: Collector Contact */}
            <section className="space-y-6">
              <h2 className="font-serif text-2xl text-burgundy border-b border-burgundy/15 pb-3">
                01 · Collector Information
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="text-[11px] uppercase tracking-[0.16em] font-semibold text-charcoal/75 block mb-1.5">
                    First Name
                  </label>
                  <input
                    type="text"
                    value={form.firstName}
                    onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                    className="w-full bg-ivory/40 border border-burgundy/25 focus:border-burgundy outline-none px-4 py-3 text-sm"
                  />
                  {errors.firstName && (
                    <p className="text-xs text-burgundy mt-1">{errors.firstName}</p>
                  )}
                </div>
                <div>
                  <label className="text-[11px] uppercase tracking-[0.16em] font-semibold text-charcoal/75 block mb-1.5">
                    Last Name
                  </label>
                  <input
                    type="text"
                    value={form.lastName}
                    onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                    className="w-full bg-ivory/40 border border-burgundy/25 focus:border-burgundy outline-none px-4 py-3 text-sm"
                  />
                  {errors.lastName && (
                    <p className="text-xs text-burgundy mt-1">{errors.lastName}</p>
                  )}
                </div>
                <div>
                  <label className="text-[11px] uppercase tracking-[0.16em] font-semibold text-charcoal/75 block mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full bg-ivory/40 border border-burgundy/25 focus:border-burgundy outline-none px-4 py-3 text-sm"
                  />
                  {errors.email && (
                    <p className="text-xs text-burgundy mt-1">{errors.email}</p>
                  )}
                </div>
                <div>
                  <label className="text-[11px] uppercase tracking-[0.16em] font-semibold text-charcoal/75 block mb-1.5">
                    Telephone
                  </label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full bg-ivory/40 border border-burgundy/25 focus:border-burgundy outline-none px-4 py-3 text-sm"
                  />
                  {errors.phone && (
                    <p className="text-xs text-burgundy mt-1">{errors.phone}</p>
                  )}
                </div>
              </div>
            </section>

            {/* Step 2: Shipping Address */}
            <section className="space-y-6">
              <h2 className="font-serif text-2xl text-burgundy border-b border-burgundy/15 pb-3">
                02 · Delivery Destination
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="sm:col-span-2">
                  <label className="text-[11px] uppercase tracking-[0.16em] font-semibold text-charcoal/75 block mb-1.5">
                    Address Line 1
                  </label>
                  <input
                    type="text"
                    value={form.line1}
                    onChange={(e) => setForm({ ...form, line1: e.target.value })}
                    className="w-full bg-ivory/40 border border-burgundy/25 focus:border-burgundy outline-none px-4 py-3 text-sm"
                  />
                  {errors.line1 && (
                    <p className="text-xs text-burgundy mt-1">{errors.line1}</p>
                  )}
                </div>
                <div className="sm:col-span-2">
                  <label className="text-[11px] uppercase tracking-[0.16em] font-semibold text-charcoal/75 block mb-1.5">
                    Suite / Gallery / Residence (Optional)
                  </label>
                  <input
                    type="text"
                    value={form.line2}
                    onChange={(e) => setForm({ ...form, line2: e.target.value })}
                    className="w-full bg-ivory/40 border border-burgundy/25 focus:border-burgundy outline-none px-4 py-3 text-sm"
                  />
                </div>
                <div>
                  <label className="text-[11px] uppercase tracking-[0.16em] font-semibold text-charcoal/75 block mb-1.5">
                    City
                  </label>
                  <input
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="w-full bg-ivory/40 border border-burgundy/25 focus:border-burgundy outline-none px-4 py-3 text-sm"
                  />
                  {errors.city && (
                    <p className="text-xs text-burgundy mt-1">{errors.city}</p>
                  )}
                </div>
                <div>
                  <label className="text-[11px] uppercase tracking-[0.16em] font-semibold text-charcoal/75 block mb-1.5">
                    State / Canton / Region
                  </label>
                  <input
                    type="text"
                    value={form.state}
                    onChange={(e) => setForm({ ...form, state: e.target.value })}
                    className="w-full bg-ivory/40 border border-burgundy/25 focus:border-burgundy outline-none px-4 py-3 text-sm"
                  />
                </div>
                <div>
                  <label className="text-[11px] uppercase tracking-[0.16em] font-semibold text-charcoal/75 block mb-1.5">
                    Postal Code
                  </label>
                  <input
                    type="text"
                    value={form.postalCode}
                    onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                    className="w-full bg-ivory/40 border border-burgundy/25 focus:border-burgundy outline-none px-4 py-3 text-sm"
                  />
                  {errors.postalCode && (
                    <p className="text-xs text-burgundy mt-1">{errors.postalCode}</p>
                  )}
                </div>
                <div>
                  <label className="text-[11px] uppercase tracking-[0.16em] font-semibold text-charcoal/75 block mb-1.5">
                    Country
                  </label>
                  <input
                    type="text"
                    value={form.country}
                    onChange={(e) => setForm({ ...form, country: e.target.value })}
                    className="w-full bg-ivory/40 border border-burgundy/25 focus:border-burgundy outline-none px-4 py-3 text-sm"
                  />
                </div>
              </div>

              {/* Courier Tier */}
              <div className="space-y-3 pt-3">
                <p className="text-[11px] uppercase tracking-[0.16em] font-semibold text-charcoal/75">
                  Courier Handling
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {SHIPPING_OPTIONS.map((opt) => {
                    const active = shippingId === opt.id;
                    const price =
                      opt.id === "insured-courier" && subtotal - discountAmount >= 2000
                        ? 0
                        : opt.baseCost;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setShippingId(opt.id)}
                        className={`p-4 border text-left transition-colors ${
                          active
                            ? "border-burgundy bg-burgundy text-crystal"
                            : "border-burgundy/25 bg-ivory/40 text-charcoal"
                        }`}
                      >
                        <div className="flex justify-between items-start gap-2">
                          <span className="text-xs font-semibold uppercase tracking-[0.14em]">
                            {opt.label}
                          </span>
                          <span className="text-xs font-medium">
                            {price === 0 ? "Free" : formatPrice(price)}
                          </span>
                        </div>
                        <p
                          className={`text-[11px] mt-1 ${
                            active ? "text-ivory/75" : "text-charcoal/65"
                          }`}
                        >
                          Estimated arrival: {opt.eta}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Step 3: Demo Payment Fields */}
            <section className="space-y-6">
              <div className="flex items-center justify-between border-b border-burgundy/15 pb-3">
                <h2 className="font-serif text-2xl text-burgundy">
                  03 · Payment Demonstration UI
                </h2>
                <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-burgundy/75">
                  <Lock className="w-3.5 h-3.5" />
                  Simulated Only
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 p-6 border border-burgundy/20 bg-ivory/45">
                <div className="sm:col-span-2">
                  <label className="text-[11px] uppercase tracking-[0.16em] font-semibold text-charcoal/75 block mb-1.5">
                    Name on Card (Demo)
                  </label>
                  <input
                    type="text"
                    value={form.cardName}
                    onChange={(e) => setForm({ ...form, cardName: e.target.value })}
                    placeholder="ELENA VANCE"
                    className="w-full bg-crystal border border-burgundy/25 focus:border-burgundy outline-none px-4 py-3 text-sm"
                  />
                  {errors.cardName && (
                    <p className="text-xs text-burgundy mt-1">{errors.cardName}</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label className="text-[11px] uppercase tracking-[0.16em] font-semibold text-charcoal/75 block mb-1.5">
                    Demonstration Card Number (Test digits only)
                  </label>
                  <input
                    type="text"
                    value={form.cardNumber}
                    onChange={(e) => setForm({ ...form, cardNumber: e.target.value })}
                    placeholder="4242 4242 4242 4242"
                    className="w-full bg-crystal border border-burgundy/25 focus:border-burgundy outline-none px-4 py-3 text-sm"
                  />
                  {errors.cardNumber && (
                    <p className="text-xs text-burgundy mt-1">{errors.cardNumber}</p>
                  )}
                </div>

                <div>
                  <label className="text-[11px] uppercase tracking-[0.16em] font-semibold text-charcoal/75 block mb-1.5">
                    Expiry (MM/YY)
                  </label>
                  <input
                    type="text"
                    value={form.cardExpiry}
                    onChange={(e) => setForm({ ...form, cardExpiry: e.target.value })}
                    placeholder="08/29"
                    className="w-full bg-crystal border border-burgundy/25 focus:border-burgundy outline-none px-4 py-3 text-sm"
                  />
                  {errors.cardExpiry && (
                    <p className="text-xs text-burgundy mt-1">{errors.cardExpiry}</p>
                  )}
                </div>

                <div>
                  <label className="text-[11px] uppercase tracking-[0.16em] font-semibold text-charcoal/75 block mb-1.5">
                    Security Code
                  </label>
                  <input
                    type="text"
                    value={form.cardCvc}
                    onChange={(e) => setForm({ ...form, cardCvc: e.target.value })}
                    placeholder="424"
                    className="w-full bg-crystal border border-burgundy/25 focus:border-burgundy outline-none px-4 py-3 text-sm"
                  />
                  {errors.cardCvc && (
                    <p className="text-xs text-burgundy mt-1">{errors.cardCvc}</p>
                  )}
                </div>
              </div>
            </section>
          </div>

          {/* Right Order Summary */}
          <aside className="lg:col-span-5 bg-ivory/65 border border-burgundy/15 p-7 sm:p-9 space-y-6 lg:sticky lg:top-28">
            <h2 className="font-serif text-2xl text-burgundy border-b border-burgundy/15 pb-4">
              Selected Specimens
            </h2>

            <div className="space-y-4 max-h-[340px] overflow-y-auto pr-1">
              {cart.map((item) => {
                const prod = resolveCartProduct(item.productId);
                if (!prod) return null;
                return (
                  <div
                    key={item.key}
                    className="flex gap-4 pb-4 border-b border-burgundy/10"
                  >
                    <img
                      src={prod.images[0]}
                      alt={prod.name}
                      className="w-16 h-20 object-cover bg-charcoal shrink-0 border border-burgundy/15"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-serif text-lg text-burgundy truncate">
                        {prod.name}
                      </p>
                      <p className="text-xs text-charcoal/65">
                        {item.variantLabel} · Qty {item.quantity}
                      </p>
                    </div>
                    <span className="text-sm font-medium text-charcoal">
                      {formatPrice(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="space-y-2.5 text-sm pt-2">
              <div className="flex justify-between text-charcoal/75">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-burgundy">
                  <span>Privilege ({couponCode})</span>
                  <span>−{formatPrice(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-charcoal/75">
                <span>{selectedShipping.label}</span>
                <span>
                  {shippingCost === 0 ? "Complimentary" : formatPrice(shippingCost)}
                </span>
              </div>
              <div className="flex justify-between pt-4 border-t border-burgundy/15 text-lg">
                <span className="font-serif text-burgundy">Demonstration Total</span>
                <span className="font-serif text-2xl font-medium text-charcoal">
                  {formatPrice(orderTotal)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2.5 py-4 bg-burgundy text-crystal hover:bg-burgundy-rich text-xs font-semibold uppercase tracking-[0.2em] transition-colors"
            >
              Complete Demo Order
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </aside>
        </form>
      </div>
    </div>
  );
}
