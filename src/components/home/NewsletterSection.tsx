"use client";

import React, { useState } from "react";
import { ArrowRight, Check } from "lucide-react";

export function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "error" | "success">("idle");
  const [message, setMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setStatus("error");
      setMessage("Please enter a valid collector email address.");
      return;
    }
    try {
      window.localStorage.setItem("hilyonix_newsletter_email", trimmed);
    } catch {
      // ignore
    }
    setStatus("success");
    setMessage("Welcome to the HILYONIX Private Dispatch. Your address has been noted.");
    setEmail("");
  };

  return (
    <section
      id="newsletter"
      className="relative overflow-hidden bg-[#06040A] text-[#FAF6F0] border-t border-white/10 py-24 lg:py-32"
    >
      {/* Vibrant bottom-up amethyst-tourmaline-citrine horizon wash */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 80% 90% at 50% 112%, rgba(247, 201, 120, 0.28) 0%, rgba(244, 114, 182, 0.22) 34%, rgba(168, 85, 247, 0.22) 64%, transparent 88%)",
        }}
      />

      <div className="container-editorial relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-end">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-eyebrow bg-gradient-to-r from-[#F7C978] via-[#F472B6] to-[#C084FC] bg-clip-text text-transparent inline-block">
              Private Dispatch
            </p>
            <h2 className="text-display-section text-[#FAF6F0]">
              Stay Connected{" "}
              <span className="bg-gradient-to-r from-[#FFF7EA] via-[#F7C978] to-[#F472B6] bg-clip-text text-transparent">
                With Nature.
              </span>
            </h2>
            <p className="font-sans text-sm sm:text-base text-[#D3CBD8] max-w-md leading-relaxed">
              Receive updates about new collections and exceptional natural discoveries.
            </p>
          </div>

          <div className="lg:col-span-6">
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="flex flex-col sm:flex-row sm:items-end gap-4 border-b border-white/25 focus-within:border-[#F7C978] pb-3 transition-colors">
                <div className="flex-1">
                  <label htmlFor="newsletter-email" className="sr-only">
                    Email address
                  </label>
                  <input
                    id="newsletter-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (status !== "idle") setStatus("idle");
                    }}
                    placeholder="Enter your email address"
                    className="w-full bg-transparent text-[#FAF6F0] placeholder:text-[#988EA3] font-sans text-sm sm:text-base outline-none py-2"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-7 py-3 bg-gradient-to-r from-[#F7C978] via-[#F472B6] to-[#C084FC] text-[#06040A] hover:brightness-110 font-sans text-xs font-semibold uppercase tracking-[0.2em] transition-all shrink-0"
                >
                  Subscribe
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {status === "error" && (
                <p className="text-xs text-[#F7C978]">{message}</p>
              )}
              {status === "success" && (
                <p className="text-xs text-[#F7C978] inline-flex items-center gap-2">
                  <Check className="w-3.5 h-3.5" />
                  {message}
                </p>
              )}

              <p className="text-[11px] text-[#9E93AA] leading-relaxed">
                Dispatched quarterly upon new mineral pocket acquisitions. Demonstrational
                frontend subscription — no automated external mailing occurs.
              </p>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
