"use client";

import React, { useState } from "react";
import { Check, ArrowRight, MapPin, Mail, Phone } from "lucide-react";

export default function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    interest: "Private Specimen Acquisition",
    message: "",
  });
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError("Please complete your name, email address, and inquiry notes.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError("Please provide a valid email address.");
      return;
    }
    setError("");
    setSubmitted(true);
  };

  return (
    <div className="bg-charcoal text-crystal min-h-screen pt-32 pb-28">
      <div className="container-editorial space-y-16">
        {/* Header */}
        <div className="border-b border-gold/20 pb-12 max-w-3xl space-y-5">
          <p className="text-eyebrow text-gold">Private Concierge</p>
          <h1 className="text-display-section text-crystal">
            Atelier & Collector Inquiries
          </h1>
          <p className="text-sm sm:text-base text-ivory/80 leading-relaxed">
            Whether commissioning a custom architectural crystal installation,
            requesting high-resolution specimen lighting videos, or arranging a private
            viewing, our curators respond within one business day.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          {/* Left: Salon Details */}
          <div className="lg:col-span-5 space-y-8">
            <div className="p-8 border border-gold/20 bg-burgundy-deep/35 space-y-6">
              <p className="text-eyebrow text-gold">Geneva Flagship Salon</p>
              <div className="space-y-4 text-sm text-ivory/85">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-gold mt-0.5 shrink-0" />
                  <div>
                    <p className="font-medium text-crystal">HILYONIX Atelier</p>
                    <p className="text-stonegrey">Rue du Rhône 48, 1204 Geneva, Switzerland</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-gold mt-0.5 shrink-0" />
                  <span>concierge@hilyonix.atelier</span>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-gold mt-0.5 shrink-0" />
                  <span>+41 22 518 09 40</span>
                </div>
              </div>
              <div className="pt-5 border-t border-gold/15 text-xs text-stonegrey space-y-1">
                <p className="uppercase tracking-[0.18em] text-gold/80">
                  Private Appointments
                </p>
                <p>Tuesday – Saturday · 10:00 to 18:30 CET</p>
              </div>
            </div>

            <div className="p-6 border border-gold/15 text-xs text-stonegrey leading-relaxed">
              Note: This contact interface operates as a frontend demonstration form.
              Submitted inquiries are validated locally without dispatching external server
              requests.
            </div>
          </div>

          {/* Right: Inquiry Form */}
          <div className="lg:col-span-7">
            {submitted ? (
              <div className="p-10 sm:p-14 border border-gold/35 bg-burgundy-deep/40 space-y-6">
                <div className="w-12 h-12 border border-gold flex items-center justify-center text-gold">
                  <Check className="w-6 h-6" />
                </div>
                <h2 className="font-serif text-3xl text-crystal">
                  Inquiry Recorded, {form.name}.
                </h2>
                <p className="text-sm sm:text-base text-ivory/80 leading-relaxed max-w-lg">
                  Thank you for contacting HILYONIX regarding{" "}
                  <span className="text-gold">{form.interest}</span>. In a live
                  production environment, a mineralogical curator would reply to{" "}
                  <span className="text-crystal">{form.email}</span> shortly.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setForm({
                      name: "",
                      email: "",
                      interest: "Private Specimen Acquisition",
                      message: "",
                    });
                  }}
                  className="px-6 py-3 border border-gold/40 text-xs font-semibold uppercase tracking-[0.2em] text-gold hover:bg-gold hover:text-charcoal transition-colors"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="p-8 sm:p-12 border border-gold/20 bg-burgundy-deep/25 space-y-7"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label
                      htmlFor="contact-name"
                      className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold block"
                    >
                      Full Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Elena Vance"
                      className="w-full bg-transparent border-b border-gold/30 focus:border-gold outline-none py-2.5 text-sm text-crystal placeholder:text-stonegrey/50"
                    />
                  </div>
                  <div className="space-y-2">
                    <label
                      htmlFor="contact-email"
                      className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold block"
                    >
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="collector@domain.com"
                      className="w-full bg-transparent border-b border-gold/30 focus:border-gold outline-none py-2.5 text-sm text-crystal placeholder:text-stonegrey/50"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="contact-interest"
                    className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold block"
                  >
                    Area of Interest
                  </label>
                  <select
                    id="contact-interest"
                    value={form.interest}
                    onChange={(e) => setForm({ ...form, interest: e.target.value })}
                    className="w-full bg-charcoal border border-gold/25 focus:border-gold outline-none px-4 py-3 text-sm text-crystal"
                  >
                    <option>Private Specimen Acquisition</option>
                    <option>Architectural & Interior Commissioning</option>
                    <option>Custom Travertine or Bronze Plinth</option>
                    <option>Geneva Salon Viewing Appointment</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="contact-message"
                    className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold block"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Share dimensions, mineral preferences, or project timeline..."
                    className="w-full bg-transparent border border-gold/25 focus:border-gold outline-none p-4 text-sm text-crystal placeholder:text-stonegrey/50 resize-none"
                  />
                </div>

                {error && <p className="text-xs text-gold-light">{error}</p>}

                <button
                  type="submit"
                  className="inline-flex items-center gap-3 px-8 py-4 bg-gold text-charcoal hover:bg-gold-light text-xs font-semibold uppercase tracking-[0.2em] transition-colors"
                >
                  Submit Inquiry
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
