import { venues, type Venue } from "../data/platform";

/**
 * Art direction for the premium brand pages. Each brand gets its own type,
 * colour and layout. A new partner with no entry here still gets a full page:
 * the "studio" theme, driven by the brand colours in platform.ts.
 */
export type BrandTheme = "neon" | "signage" | "fight" | "studio";

export interface BrandSiteConfig {
  theme: BrandTheme;
  /** Big name in the hero */
  title: string;
  /** Smaller brand line beside it, when the title is the location */
  over?: string;
  line: string;
  flood: string;
  floodInk: string;
  base: string;
  ink: string;
  pop: string;
  popInk: string;
  hero: string;
  gallery: { src: string; alt: string }[];
}

const T = "/venues/tyson-amsterdam/";
const B = "/venues/bulldog-amsterdam/";
const P = "/venues/prix-dami/";

const bulldog = {
  theme: "signage" as const,
  over: "The Bulldog",
  base: "#fff6df",
  ink: "#14163a",
  pop: "#d0342c",
  popInk: "#ffffff",
};
const fight = {
  theme: "fight" as const,
  flood: "#d91f24",
  floodInk: "#ffffff",
  base: "#0b0a0a",
  ink: "#f6f2ee",
  pop: "#ffffff",
  popInk: "#0b0a0a",
};
const tysonGallery = [
  { src: `${T}interior-2.webp`, alt: "Red bar and wooden booths at Tyson 2.0 Amsterdam" },
  { src: `${T}interior-4.webp`, alt: "Neon ear artwork at Tyson 2.0 Amsterdam" },
  { src: `${T}spuistraat.jpg`, alt: "Seating at the Tyson 2.0 Spuistraat shop, Amsterdam" },
  { src: `${T}interior-3.webp`, alt: "Street front and terrace of Tyson 2.0 Amsterdam" },
  { src: `${T}nieuwmarkt.jpg`, alt: "Tyson 2.0 Nieuwmarkt shopfront, Amsterdam" },
  { src: `${T}brandstore.jpg`, alt: "Tyson 2.0 brand store, Amsterdam" },
];
const sign = { src: `${B}the-first-interior.jpg`, alt: "Painted front and hanging sign of The Bulldog The First" };
const mural = { src: `${B}banner-50y.jpg`, alt: "The Bulldog's mural front, half in black and white and half in colour" };
const palace = { src: `${B}palace-interior.jpg`, alt: "Green pillars and wooden floor inside The Bulldog on Leidseplein" };
const bar = { src: `${B}hotel-bar.jpg`, alt: "Stained-glass ceiling and dark wood at The Bulldog" };

const CONFIG: Record<string, BrandSiteConfig> = {
  "prix-dami": {
    theme: "neon",
    title: "Prix d'Ami",
    line: "Pink is more than a colour.",
    flood: "#ff41b4",
    floodInk: "#2b0320",
    base: "#2b0320",
    ink: "#ffe3f4",
    pop: "#ff41b4",
    popInk: "#2b0320",
    hero: `${P}lounge.jpg`,
    gallery: [
      { src: `${P}counter-neon.jpg`, alt: "The pink counter and neon sign at Prix d'Ami" },
      { src: `${P}exterior-night.jpg`, alt: "Prix d'Ami's shopfront lit up at night" },
      { src: `${P}lounge.jpg`, alt: "The lounge at Prix d'Ami in pink and violet light" },
    ],
  },
  "bulldog-first": { ...bulldog, title: "The First", line: "Open since 1975, on the canal where it began.", flood: "#1f3fb0", floodInk: "#ffffff", hero: sign.src, gallery: [mural, sign] },
  "bulldog-energy": { ...bulldog, title: "Energy", line: "The bigger, louder one on the same canal.", flood: "#d0342c", floodInk: "#ffffff", pop: "#1f3fb0", hero: `${B}centrum-interior.jpg`, gallery: [] },
  "bulldog-rockshop": { ...bulldog, title: "Rockshop", line: "First stop off the train, last stop before it.", flood: "#ffc914", floodInk: "#14163a", hero: `${B}brand-store-main.jpg`, gallery: [] },
  "bulldog-port": { ...bulldog, title: "Port", line: "Out in the harbour, away from the crowds.", flood: "#0f6b63", floodInk: "#ffffff", hero: sign.src, gallery: [] },
  "bulldog-ex-police": { ...bulldog, title: "Ex-Police Station", line: "A former police station on Leidseplein.", flood: "#e8791c", floodInk: "#14163a", hero: palace.src, gallery: [palace, bar] },
  "tyson-20-amsterdam": { ...fight, title: "Tyson 2.0", line: "A coffeeshop built like a fight night.", hero: `${T}interior-main.webp`, gallery: tysonGallery },
  "tyson-cannabis-club-marbella": { ...fight, title: "Tyson 2.0", over: "Marbella", line: "A members' social club on the Golden Mile.", hero: `${T}interior-2.webp`, gallery: tysonGallery.slice(1, 2).concat({ src: `${T}interior-main.webp`, alt: "Illuminated wall sign at Tyson 2.0 Amsterdam" }) },
};

function inkFor(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return 0.299 * r + 0.587 * g + 0.114 * b > 0.55 ? "#14110a" : "#ffffff";
}

export function getBrandSite(venue: Venue): BrandSiteConfig {
  if (CONFIG[venue.id]) return CONFIG[venue.id];
  const accent = venue.brand?.accentColor ?? "#84c51f";
  const photos = (venue.galleryImages ?? []).filter((src) => src.startsWith("/"));
  return {
    theme: "studio",
    title: venue.name,
    line: venue.brand?.tagline ?? `${venue.type} in ${venue.neighborhood}, ${venue.city}.`,
    flood: accent,
    floodInk: inkFor(accent),
    base: venue.brand?.primaryColor ?? "#14110a",
    ink: inkFor(venue.brand?.primaryColor ?? "#14110a"),
    pop: accent,
    popInk: inkFor(accent),
    hero: photos[0] ?? venue.brand?.bannerUrl ?? "",
    gallery: photos.slice(1).map((src, i) => ({ src, alt: `${venue.name}, photo ${i + 2}` })),
  };
}

/** The brand's other locations on XRED EYEZ. */
export function getSisters(venue: Venue): Venue[] {
  const brand = venue.brand?.logoText;
  if (!brand) return [];
  return venues.filter((v) => v.id !== venue.id && v.brand?.logoText === brand && v.claimStatus === venue.claimStatus);
}
