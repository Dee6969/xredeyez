import type { DiscoveryLayer } from "../data/platform";

/**
 * Traveller-facing names for the four place types. Kept apart from
 * platform.ts so client components can use them without pulling the
 * whole venue dataset into the browser bundle.
 */
export const LAYERS: { id: DiscoveryLayer; label: string; hint: string }[] = [
  { id: "cannabis", label: "Cannabis", hint: "Coffeeshops, social clubs and lounges" },
  { id: "stay", label: "Stay", hint: "Hotels, boutiques and apartments" },
  { id: "eat", label: "Eat", hint: "Cafés, brunch and restaurants" },
  { id: "do", label: "Do", hint: "Galleries, walks and wellness" },
];

export function isLayer(value: string | null): value is DiscoveryLayer {
  return LAYERS.some((layer) => layer.id === value);
}
