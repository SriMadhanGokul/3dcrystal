"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { CrystalProduct, PRODUCTS } from "@/data/crystals";

export interface CartItem {
  key: string;
  productId: string;
  variantId: string;
  variantLabel: string;
  unitPrice: number;
  quantity: number;
}

export interface DemoOrder {
  orderNumber: string;
  createdAt: string;
  customer: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
  };
  shippingAddress: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  shippingMethod: {
    id: string;
    label: string;
    cost: number;
    eta: string;
  };
  items: Array<{
    productId: string;
    name: string;
    slug: string;
    image: string;
    variantLabel: string;
    unitPrice: number;
    quantity: number;
  }>;
  subtotal: number;
  discount: number;
  shippingCost: number;
  total: number;
  couponCode?: string;
}

interface StoreContextValue {
  cart: CartItem[];
  wishlistIds: string[];
  recentlyViewedIds: string[];
  lastOrder: DemoOrder | null;
  couponCode: string;
  isCartOpen: boolean;
  isSearchOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  setIsSearchOpen: (open: boolean) => void;
  addToCart: (product: CrystalProduct, variantId?: string, quantity?: number, openDrawer?: boolean) => void;
  removeFromCart: (key: string) => void;
  updateQuantity: (key: string, quantity: number) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  markViewed: (productId: string) => void;
  applyCoupon: (code: string) => { ok: boolean; message: string };
  clearCoupon: () => void;
  placeDemoOrder: (order: Omit<DemoOrder, "orderNumber" | "createdAt">) => DemoOrder;
  cartCount: number;
  subtotal: number;
  discountAmount: number;
  estimatedShipping: number;
  total: number;
  hydrated: boolean;
}

const STORAGE_KEY = "hilyonix_store_v1";

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>([]);
  const [lastOrder, setLastOrder] = useState<DemoOrder | null>(null);
  const [couponCode, setCouponCode] = useState<string>("");
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Hydrate from localStorage safely
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.cart)) setCart(parsed.cart);
        if (Array.isArray(parsed.wishlistIds)) setWishlistIds(parsed.wishlistIds);
        if (Array.isArray(parsed.recentlyViewedIds)) setRecentlyViewedIds(parsed.recentlyViewedIds);
        if (parsed.lastOrder) setLastOrder(parsed.lastOrder);
        if (typeof parsed.couponCode === "string") setCouponCode(parsed.couponCode);
      }
    } catch {
      // Ignore malformed storage
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist to localStorage after hydration
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          cart,
          wishlistIds,
          recentlyViewedIds,
          lastOrder,
          couponCode,
        })
      );
    } catch {
      // Ignore quota errors
    }
  }, [cart, wishlistIds, recentlyViewedIds, lastOrder, couponCode, hydrated]);

  const addToCart = (
    product: CrystalProduct,
    variantId?: string,
    quantity = 1,
    openDrawer = true
  ) => {
    const chosenVariant =
      product.variants.find((v) => v.id === variantId) ?? product.variants[0];
    const unitPrice = product.price + (chosenVariant?.priceDelta ?? 0);
    const key = `${product.id}::${chosenVariant.id}`;

    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          variantId: chosenVariant.id,
          variantLabel: chosenVariant.label,
          unitPrice,
          quantity,
        },
      ];
    });
    if (openDrawer) setIsCartOpen(true);
  };

  const removeFromCart = (key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const updateQuantity = (key: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(key);
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.key === key ? { ...item, quantity } : item))
    );
  };

  const clearCart = () => {
    setCart([]);
    setCouponCode("");
  };

  const toggleWishlist = (productId: string) => {
    setWishlistIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const isWishlisted = (productId: string) => wishlistIds.includes(productId);

  const markViewed = (productId: string) => {
    setRecentlyViewedIds((prev) => {
      const next = [productId, ...prev.filter((id) => id !== productId)];
      return next.slice(0, 6);
    });
  };

  const applyCoupon = (rawCode: string): { ok: boolean; message: string } => {
    const code = rawCode.trim().toUpperCase();
    if (!code) return { ok: false, message: "Enter a privilege code." };
    if (code === "HILYONIX10" || code === "ATELIER10") {
      setCouponCode(code);
      return { ok: true, message: "Collector privilege applied — 10% courtesy reduction." };
    }
    if (code === "CRYSTAL15") {
      setCouponCode(code);
      return { ok: true, message: "Private gallery code applied — 15% courtesy reduction." };
    }
    return {
      ok: false,
      message: "Unrecognized code. Try HILYONIX10 for demonstration savings.",
    };
  };

  const clearCoupon = () => setCouponCode("");

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [cart]
  );

  const discountAmount = useMemo(() => {
    if (couponCode === "HILYONIX10" || couponCode === "ATELIER10") {
      return Math.round(subtotal * 0.1);
    }
    if (couponCode === "CRYSTAL15") {
      return Math.round(subtotal * 0.15);
    }
    return 0;
  }, [subtotal, couponCode]);

  const estimatedShipping = useMemo(() => {
    if (subtotal === 0) return 0;
    return subtotal - discountAmount >= 2000 ? 0 : 65;
  }, [subtotal, discountAmount]);

  const total = Math.max(0, subtotal - discountAmount + estimatedShipping);

  const placeDemoOrder = (
    orderInput: Omit<DemoOrder, "orderNumber" | "createdAt">
  ): DemoOrder => {
    const orderNumber = `HLX-${Math.floor(100000 + Math.random() * 900000)}`;
    const createdAt = new Date().toISOString();
    const fullOrder: DemoOrder = {
      ...orderInput,
      orderNumber,
      createdAt,
    };
    setLastOrder(fullOrder);
    clearCart();
    return fullOrder;
  };

  return (
    <StoreContext.Provider
      value={{
        cart,
        wishlistIds,
        recentlyViewedIds,
        lastOrder,
        couponCode,
        isCartOpen,
        isSearchOpen,
        setIsCartOpen,
        setIsSearchOpen,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        toggleWishlist,
        isWishlisted,
        markViewed,
        applyCoupon,
        clearCoupon,
        placeDemoOrder,
        cartCount,
        subtotal,
        discountAmount,
        estimatedShipping,
        total,
        hydrated,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}

export function resolveCartProduct(productId: string): CrystalProduct | undefined {
  return PRODUCTS.find((p) => p.id === productId);
}
