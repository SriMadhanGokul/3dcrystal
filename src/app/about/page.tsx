import React from "react";
import { ArrowRight } from "lucide-react";
import { LuxuryLink } from "@/components/ui/LuxuryButton";

export const metadata = {
  title: "Our Story",
  description:
    "Discover the geological philosophy, direct-mine provenance, and architectural curation behind HILYONIX.",
};

export default function AboutPage() {
  return (
    <div className="bg-crystal text-charcoal min-h-screen pt-32 pb-28">
      <div className="container-editorial space-y-24">
        {/* Editorial Opening */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-end border-b border-burgundy/15 pb-16">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-eyebrow text-gold-muted">About HILYONIX</p>
            <h1 className="text-display-hero text-burgundy">
              Nature Creates.
              <br />
              <span className="italic font-light">We Curate.</span>
            </h1>
          </div>
          <div className="lg:col-span-5">
            <p className="text-sm sm:text-base text-charcoal/80 leading-relaxed">
              HILYONIX was founded upon a quiet conviction: that natural geological
              formations deserve the same curatorial rigor, architectural presentation,
              and optical reverence traditionally reserved for fine jewelry and museum
              sculpture.
            </p>
          </div>
        </section>

        {/* Full-Width Atelier Image */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-8 aspect-[16/10] bg-charcoal overflow-hidden border border-burgundy/15">
            <img
              src="/images/editorial-atelier.jpg"
              alt="HILYONIX crystal atelier study"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-4 space-y-5 lg:pl-6">
            <p className="text-eyebrow text-burgundy/75">Our Discipline</p>
            <h2 className="text-display-sub text-burgundy">
              Untouched by Machine.
            </h2>
            <p className="text-sm text-charcoal/75 leading-relaxed">
              Unlike commercial crystal markets that dye, irradiate, or grind specimen
              faces into artificial geometry, every piece in our archive retains its
              authentic natural terminations and raw matrix dialogue.
            </p>
          </div>
        </section>

        {/* Three Provenance Pillars */}
        <section className="bg-burgundy text-crystal p-8 sm:p-14 lg:p-20 space-y-12">
          <div className="max-w-2xl space-y-4">
            <p className="text-eyebrow text-gold">The Provenance Charter</p>
            <h2 className="text-display-section text-crystal">
              From Deep-Earth Pocket to Architectural Plinth.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 pt-8 border-t border-gold/20">
            <div className="space-y-3">
              <span className="font-serif text-3xl text-gold">01</span>
              <h3 className="font-serif text-2xl">Direct Pocket Sourcing</h3>
              <p className="text-sm text-ivory/75 leading-relaxed">
                We partner directly with small-scale artisanal mineralogists across
                Minas Gerais, Artigas, Antsirabe, and the Swiss Alps.
              </p>
            </div>
            <div className="space-y-3">
              <span className="font-serif text-3xl text-gold">02</span>
              <h3 className="font-serif text-2xl">Zero Artificial Treatment</h3>
              <p className="text-sm text-ivory/75 leading-relaxed">
                No heat-altered citrine, no synthetic coatings, no resin-filled fractures.
                Only unheated geological clarity.
              </p>
            </div>
            <div className="space-y-3">
              <span className="font-serif text-3xl text-gold">03</span>
              <h3 className="font-serif text-2xl">Bespoke Plinth Craft</h3>
              <p className="text-sm text-ivory/75 leading-relaxed">
                Optional custom-milled travertine, Belgian slate, and brushed bronze
                armatures calibrated to each specimen&apos;s natural center of gravity.
              </p>
            </div>
          </div>
        </section>

        {/* Macro Image + CTA */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 space-y-6">
            <p className="text-eyebrow text-gold-muted">Optical Signature</p>
            <h2 className="text-display-section text-burgundy">
              Quiet Luxury in Mineral Form.
            </h2>
            <p className="text-sm sm:text-base text-charcoal/80 leading-relaxed">
              Every specimen is inspected under softbox architectural illumination to
              verify internal veil structure, facet integrity, and light transmission
              before receiving its HILYONIX archive designation.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <LuxuryLink href="/shop" variant="burgundy">
                Explore the Archive
                <ArrowRight className="w-3.5 h-3.5" />
              </LuxuryLink>
              <LuxuryLink href="/contact" variant="outline-dark">
                Private Consultation
              </LuxuryLink>
            </div>
          </div>

          <div className="lg:col-span-7 aspect-[16/10] bg-charcoal overflow-hidden border border-burgundy/15">
            <img
              src="/images/editorial-macro-facets.jpg"
              alt="Macro view of quartz internal refraction"
              className="w-full h-full object-cover"
            />
          </div>
        </section>
      </div>
    </div>
  );
}
