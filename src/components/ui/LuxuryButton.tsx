"use client";

import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "gold" | "ivory" | "outline-light" | "outline-dark" | "burgundy";
  size?: "sm" | "md" | "lg";
}

const variantStyles: Record<NonNullable<ButtonProps["variant"]>, string> = {
  gold: "bg-gold text-charcoal hover:bg-gold-light border border-gold",
  ivory: "bg-crystal text-charcoal hover:bg-ivory border border-crystal",
  "outline-light":
    "bg-transparent text-crystal border border-gold/45 hover:border-gold hover:bg-gold/10",
  "outline-dark":
    "bg-transparent text-burgundy border border-burgundy/35 hover:border-burgundy hover:bg-burgundy hover:text-crystal",
  burgundy: "bg-burgundy text-crystal border border-burgundy hover:bg-burgundy-rich",
};

const sizeStyles: Record<NonNullable<ButtonProps["size"]>, string> = {
  sm: "px-5 py-2.5 text-[11px]",
  md: "px-7 py-3.5 text-xs",
  lg: "px-9 py-4 text-xs",
};

export function LuxuryButton({
  variant = "gold",
  size = "md",
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2.5 font-sans font-semibold uppercase tracking-[0.2em] transition-all duration-300 ease-luxury disabled:opacity-40 disabled:pointer-events-none",
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

interface LinkButtonProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  variant?: "gold" | "ivory" | "outline-light" | "outline-dark" | "burgundy";
  size?: "sm" | "md" | "lg";
}

export function LuxuryLink({
  href,
  variant = "gold",
  size = "md",
  className,
  children,
  ...props
}: LinkButtonProps) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center justify-center gap-2.5 font-sans font-semibold uppercase tracking-[0.2em] transition-all duration-300 ease-luxury",
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
      {...props}
    >
      {children}
    </Link>
  );
}
