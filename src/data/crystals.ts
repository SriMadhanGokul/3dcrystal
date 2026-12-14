export type CollectionSlug =
  | "cathedral-quartz"
  | "geodes-clusters"
  | "sculptural-monoliths"
  | "matrix-specimens";

export type CrystalShaderVariant = "clear" | "amethyst" | "rose" | "smoky" | "citrine";

export interface CrystalVariantOption {
  id: string;
  label: string;
  finish: string;
  priceDelta: number;
}

export interface CrystalProduct {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  category: string;
  collectionSlug: CollectionSlug;
  price: number;
  origin: string;
  crystalSystem: string;
  mohsHardness: string;
  refractiveIndex: string;
  dimensions: string;
  weight: string;
  weightGrams: number;
  rarityIndex: number;
  featured?: boolean;
  signature?: boolean;
  has3DModel: boolean;
  shaderVariant: CrystalShaderVariant;
  images: string[];
  shortDescription: string;
  description: string;
  story: string;
  materialDetails: string;
  variants: CrystalVariantOption[];
}

export interface CrystalCollection {
  slug: CollectionSlug;
  title: string;
  romanIndex: string;
  tagline: string;
  description: string;
  originFocus: string;
  heroImage: string;
}

export const COLLECTIONS: CrystalCollection[] = [
  {
    slug: "cathedral-quartz",
    title: "Cathedral Quartz",
    romanIndex: "I",
    tagline: "Multi-spired terminations shaped over millions of millennia.",
    description:
      "Architectural silicon dioxide formations exhibiting natural stepped striations, optical clarity, and untouched termination geometry.",
    originFocus: "Minas Gerais, Brazil & Valais Alps, Switzerland",
    heroImage: "/images/crystal-clear-quartz.jpg",
  },
  {
    slug: "geodes-clusters",
    title: "Geodes & Clusters",
    romanIndex: "II",
    tagline: "Volcanic cavities lined with crystalline splendour.",
    description:
      "Deep-earth basalt geodes opened along natural fault lines to reveal saturated violet amethyst and shimmering mineral druses.",
    originFocus: "Artigas, Uruguay & Rio Grande do Sul",
    heroImage: "/images/crystal-amethyst-geode.jpg",
  },
  {
    slug: "sculptural-monoliths",
    title: "Sculptural Monoliths",
    romanIndex: "III",
    tagline: "Singular mineral statements carved solely by geological time.",
    description:
      "Standing collector-grade crystal obelisks and warm-toned spires selected for architectural interior presence and radiant refraction.",
    originFocus: "Antsirabe, Madagascar & Diamantina",
    heroImage: "/images/crystal-rose-quartz.jpg",
  },
  {
    slug: "matrix-specimens",
    title: "Matrix Specimens",
    romanIndex: "IV",
    tagline: "Raw contrast between host stone and crystalline birth.",
    description:
      "Dramatic mineral dialogues where striated obsidian schorl, milky feldspar, and luminous quartz coexist in raw equilibrium.",
    originFocus: "Erongo, Namibia & Pakistan",
    heroImage: "/images/crystal-black-tourmaline.jpg",
  },
];

export const PRODUCTS: CrystalProduct[] = [
  {
    id: "hlx-001",
    slug: "vespera-clear-quartz-cathedral",
    name: "Vespera Clear Quartz Cathedral",
    subtitle: "Museum-grade Brazilian cluster on raw mineral matrix",
    category: "Cathedral Quartz",
    collectionSlug: "cathedral-quartz",
    price: 1480,
    origin: "Corinto, Minas Gerais, Brazil",
    crystalSystem: "Trigonal (Hexagonal Prisms)",
    mohsHardness: "7.0",
    refractiveIndex: "1.544 – 1.553",
    dimensions: "19.0 × 15.5 × 15.2 cm",
    weight: "2.48 kg",
    weightGrams: 2480,
    rarityIndex: 98,
    featured: true,
    signature: true,
    has3DModel: true,
    shaderVariant: "clear",
    images: [
      "/images/crystal-clear-quartz.jpg",
      "/images/editorial-atelier.jpg",
      "/images/editorial-macro-facets.jpg",
    ],
    shortDescription:
      "Luminous natural quartz points emerging from a frost-veiled mineral matrix with glass-clear hexagonal terminations.",
    description:
      "Selected from a single pocket in Corinto, the Vespera Cathedral presents nineteen distinct hexagonal spires radiating from an untouched matrix bed. Its transition from milky translucent root to optically pure tip captures ambient light with serene precision.",
    story:
      "Formed within hydrothermal silica veins more than sixty million years ago, every striated prism face records microscopic pauses in geological growth. Nothing has been cut, dyed, or flame-polished — the mirror-bright terminations belong entirely to nature.",
    materialDetails:
      "100% natural unheated Silicon Dioxide (SiO₂) with fine internal growth veils and subtle chlorite mineral inclusions near the matrix bed.",
    variants: [
      { id: "raw", label: "Natural Mineral Base", finish: "Untouched matrix", priceDelta: 0 },
      { id: "travertine", label: "Honed Travertine Plinth", finish: "Warm ivory stone pedestal", priceDelta: 180 },
      { id: "bronze", label: "Brushed Bronze Armature", finish: "Custom museum mount", priceDelta: 260 },
    ],
  },
  {
    id: "hlx-002",
    slug: "sovereign-uruguayan-amethyst",
    name: "Sovereign Uruguayan Amethyst",
    subtitle: "Deep royal-violet basalt geode cathedral",
    category: "Geodes & Clusters",
    collectionSlug: "geodes-clusters",
    price: 2250,
    origin: "Artigas Basin, Uruguay",
    crystalSystem: "Trigonal",
    mohsHardness: "7.0",
    refractiveIndex: "1.544 – 1.553",
    dimensions: "34.0 × 18.0 × 15.5 cm",
    weight: "6.85 kg",
    weightGrams: 6850,
    rarityIndex: 96,
    featured: true,
    signature: true,
    has3DModel: true,
    shaderVariant: "amethyst",
    images: [
      "/images/crystal-amethyst-geode.jpg",
      "/images/editorial-macro-facets.jpg",
    ],
    shortDescription:
      "Saturated deep plum-violet crystals framed by banded chalcedony agate and charcoal volcanic basalt.",
    description:
      "Harvested from ancient basalt flows in northern Uruguay, this upright cathedral geode exhibits extraordinarily tight crystal packing and deep burgundy-violet colour saturation that shifts dramatically under warm architectural lighting.",
    story:
      "Iron trace elements trapped inside silica-rich volcanic gas cavities underwent natural terrestrial irradiation over eons, yielding the unmistakable nocturnal violet prized by European mineral cabinets.",
    materialDetails:
      "Natural basalt host shell, concentric grey agate rind, and untreated high-luster amethyst terminations.",
    variants: [
      { id: "raw", label: "Cut Basalt Standing Base", finish: "Self-standing specimen", priceDelta: 0 },
      { id: "slate", label: "Charcoal Slate Plinth", finish: "Matte Belgian bluestone", priceDelta: 220 },
    ],
  },
  {
    id: "hlx-003",
    slug: "antsirabe-rose-quartz-monolith",
    name: "Antsirabe Rose Quartz Monolith",
    subtitle: "Translucent blush-ivory sculptural crystal form",
    category: "Sculptural Monoliths",
    collectionSlug: "sculptural-monoliths",
    price: 940,
    origin: "Antsirabe, Madagascar",
    crystalSystem: "Trigonal (Massive Fibrous)",
    mohsHardness: "7.0",
    refractiveIndex: "1.544",
    dimensions: "22.5 × 11.0 × 9.5 cm",
    weight: "1.92 kg",
    weightGrams: 1920,
    rarityIndex: 89,
    featured: true,
    has3DModel: true,
    shaderVariant: "rose",
    images: [
      "/images/crystal-rose-quartz.jpg",
      "/images/editorial-macro-facets.jpg",
    ],
    shortDescription:
      "Soft translucent rose-ivory monolith with subtle asterism shimmer and warm travertine poise.",
    description:
      "Defined by whisper-soft translucency rather than opaque pink, this Madagascar specimen radiates warm alabaster-blush depth when grazed by side lighting. Ideal as an architectural centerpiece on ivory stone or dark walnut.",
    story:
      "Microscopic dumortierite-family borosilicate fibers suspended within pure quartz impart both its delicate blush hue and soft internal opalescence.",
    materialDetails:
      "Natural translucent rose quartz with hand-preserved sculptural contours and honed resting base.",
    variants: [
      { id: "travertine", label: "With Travertine Pedestal", finish: "Honed ivory travertine", priceDelta: 0 },
      { id: "standalone", label: "Specimen Only", finish: "Flat precision-cut base", priceDelta: -120 },
    ],
  },
  {
    id: "hlx-004",
    slug: "valais-alpine-smoky-cluster",
    name: "Valais Alpine Smoky Cluster",
    subtitle: "Translucent amber-charcoal mountain quartz",
    category: "Cathedral Quartz",
    collectionSlug: "cathedral-quartz",
    price: 1720,
    origin: "Valais Alps, Switzerland",
    crystalSystem: "Trigonal",
    mohsHardness: "7.0",
    refractiveIndex: "1.544 – 1.553",
    dimensions: "17.5 × 14.0 × 12.0 cm",
    weight: "1.74 kg",
    weightGrams: 1740,
    rarityIndex: 95,
    featured: true,
    signature: true,
    has3DModel: true,
    shaderVariant: "smoky",
    images: [
      "/images/crystal-smoky-quartz.jpg",
      "/images/editorial-macro-facets.jpg",
    ],
    shortDescription:
      "High-altitude Alpine smoky quartz prisms with warm cognac-charcoal clarity and fine natural growth lines.",
    description:
      "Recovered from high-elevation Alpine clefts, this cluster reveals dark amber-espresso clarity when backlit, transitioning seamlessly into crisp silver-grey crystal edges.",
    story:
      "Alpine cleft crystals grow slowly in alpine tectonic fissures, prized since the Renaissance for their near-flawless internal transparency and architectural poise.",
    materialDetails:
      "Untreated natural Alpine smoky quartz (Morion-to-Cairngorm gradient) on granite cleft matrix.",
    variants: [
      { id: "raw", label: "Natural Granite Matrix", finish: "Original alpine cleft base", priceDelta: 0 },
      { id: "bronze", label: "Brushed Bronze Armature", finish: "Custom museum mount", priceDelta: 240 },
    ],
  },
  {
    id: "hlx-005",
    slug: "minas-imperial-citrine-spire",
    name: "Minas Imperial Citrine Spire",
    subtitle: "Warm champagne-amber natural crystal point",
    category: "Sculptural Monoliths",
    collectionSlug: "sculptural-monoliths",
    price: 1890,
    origin: "Minas Gerais, Brazil",
    crystalSystem: "Trigonal",
    mohsHardness: "7.0",
    refractiveIndex: "1.544 – 1.553",
    dimensions: "26.0 × 10.5 × 9.8 cm",
    weight: "2.15 kg",
    weightGrams: 2150,
    rarityIndex: 97,
    featured: false,
    signature: true,
    has3DModel: true,
    shaderVariant: "citrine",
    images: [
      "/images/crystal-citrine-point.jpg",
      "/images/editorial-macro-facets.jpg",
    ],
    shortDescription:
      "Rare natural unheated citrine point glowing with champagne gold internal refraction and delicate mineral veils.",
    description:
      "True natural citrine is among the rarest members of the quartz family. This tall solitary spire displays an even champagne-to-honey brilliance devoid of the burnt-orange saturation found in heat-treated amethyst.",
    story:
      "Natural aluminium-related color centers within slow-cooling pegmatites create its understated champagne warmth, echoed in HILYONIX's signature gold accents.",
    materialDetails:
      "100% unheated natural citrine quartz mounted cleanly for vertical gallery display.",
    variants: [
      { id: "bronze", label: "Brushed Champagne Bronze Plinth", finish: "Integrated mount", priceDelta: 0 },
      { id: "slate", label: "Charcoal Slate Base", finish: "Minimalist stone stand", priceDelta: -80 },
    ],
  },
  {
    id: "hlx-006",
    slug: "schorl-in-milky-quartz-matrix",
    name: "Schorl in Milky Quartz Matrix",
    subtitle: "Striated black tourmaline needles in crystalline alabaster",
    category: "Matrix Specimens",
    collectionSlug: "matrix-specimens",
    price: 1160,
    origin: "Erongo Mountains, Namibia",
    crystalSystem: "Trigonal Tourmaline in Quartz",
    mohsHardness: "7.0 – 7.5",
    refractiveIndex: "1.62 – 1.64 (Schorl)",
    dimensions: "16.5 × 13.0 × 11.5 cm",
    weight: "2.05 kg",
    weightGrams: 2050,
    rarityIndex: 91,
    featured: true,
    has3DModel: false,
    shaderVariant: "clear",
    images: [
      "/images/crystal-black-tourmaline.jpg",
      "/images/editorial-atelier.jpg",
    ],
    shortDescription:
      "Architectural jet-black striated tourmaline prisms piercing a sculptural bed of luminous milky quartz.",
    description:
      "A study in chiaroscuro mineral contrast: glossy obsidian-black schorl rods intersect crisp white quartz crystals at bold geometric angles.",
    story:
      "Formed during late-stage granitic pegmatite crystallization, boron-rich fluids yielded sharp black tourmaline pillars encased simultaneously within silica.",
    materialDetails:
      "Natural black schorl tourmaline and milky-to-clear quartz matrix on warm ivory travertine.",
    variants: [
      { id: "travertine", label: "With Travertine Plinth", finish: "Honed ivory stone", priceDelta: 0 },
      { id: "raw", label: "Specimen Only", finish: "Natural matrix underside", priceDelta: -90 },
    ],
  },
  {
    id: "hlx-007",
    slug: "diamantina-phantom-quartz-point",
    name: "Diamantina Phantom Quartz Point",
    subtitle: "Nested mineral ghost formations inside clear quartz",
    category: "Cathedral Quartz",
    collectionSlug: "cathedral-quartz",
    price: 1340,
    origin: "Diamantina, Brazil",
    crystalSystem: "Trigonal",
    mohsHardness: "7.0",
    refractiveIndex: "1.544",
    dimensions: "18.0 × 12.2 × 11.0 cm",
    weight: "1.62 kg",
    weightGrams: 1620,
    rarityIndex: 93,
    featured: false,
    has3DModel: true,
    shaderVariant: "clear",
    images: [
      "/images/editorial-macro-facets.jpg",
      "/images/crystal-clear-quartz.jpg",
    ],
    shortDescription:
      "Optically clear quartz revealing suspended internal 'phantom' crystal silhouettes dusted in white mineral veil.",
    description:
      "Gazing into the Diamantina Phantom feels like peering through frozen time: three concentric earlier crystal terminations remain visible within the outer transparent prism.",
    story:
      "When crystal growth paused for thousands of years, fine silicate dust settled on the apex before silica growth resumed, sealing the memory inside.",
    materialDetails:
      "Optical-grade natural quartz with multi-generational internal phantom zoning.",
    variants: [
      { id: "raw", label: "Natural Matrix Cluster", finish: "Untreated base", priceDelta: 0 },
      { id: "bronze", label: "Custom Brass Gallery Cradle", finish: "Champagne patina", priceDelta: 190 },
    ],
  },
  {
    id: "hlx-008",
    slug: "nocturne-amethyst-calcite-druzy",
    name: "Nocturne Amethyst & Calcite Druzy",
    subtitle: "Sparkling micro-crystalline geode with ivory calcite",
    category: "Geodes & Clusters",
    collectionSlug: "geodes-clusters",
    price: 2680,
    origin: "Iraí, Rio Grande do Sul, Brazil",
    crystalSystem: "Trigonal & Rhombohedral",
    mohsHardness: "7.0 / 3.0",
    refractiveIndex: "1.544 / 1.658",
    dimensions: "38.0 × 21.0 × 17.0 cm",
    weight: "8.40 kg",
    weightGrams: 8400,
    rarityIndex: 99,
    featured: false,
    has3DModel: false,
    shaderVariant: "amethyst",
    images: [
      "/images/crystal-amethyst-geode.jpg",
      "/images/crystal-black-tourmaline.jpg",
    ],
    shortDescription:
      "Monumental violet amethyst sanctuary punctuated by luminous ivory calcite formations.",
    description:
      "An archival collector's statement piece combining deep wine-violet amethyst terminations with warm cream-ivory calcite crystals along its inner arch.",
    story:
      "A secondary mineral-rich hydrothermal pulse crystallized calcite directly atop mature amethyst druses, an extraordinary two-act geological performance.",
    materialDetails:
      "Natural Brazilian amethyst geode with secondary dogtooth calcite growth; includes signed provenance dossier.",
    variants: [
      { id: "slate", label: "Architectural Slate Base", finish: "Recessed steel pin", priceDelta: 0 },
      { id: "travertine", label: "Custom Travertine Plinth", finish: "Hand-honed stone", priceDelta: 290 },
    ],
  },
];

export function getProductBySlug(slug: string): CrystalProduct | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function getProductsByCollection(slug: CollectionSlug): CrystalProduct[] {
  return PRODUCTS.filter((p) => p.collectionSlug === slug);
}

export function formatPrice(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}
