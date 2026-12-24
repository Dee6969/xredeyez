import Image from "next/image";
import { BedDouble, Compass, Leaf, UtensilsCrossed } from "lucide-react";
import type { CSSProperties } from "react";
import type { DiscoveryLayer } from "../data/platform";

const ICONS = { cannabis: Leaf, stay: BedDouble, eat: UtensilsCrossed, do: Compass };

/** A real photo if we hold one; otherwise a poster of the venue's initial in its own colours. */
export default function VenueVisual({
  photo,
  photoArea,
  accent,
  layer,
  name,
  sizes,
  priority = false,
}: {
  photo?: string;
  photoArea?: string;
  accent: string;
  layer: DiscoveryLayer;
  name: string;
  sizes: string;
  priority?: boolean;
}) {
  if (photo) {
    return <Image src={photo} alt={photoArea ? `${photoArea}, the area around ${name}` : name} fill sizes={sizes} priority={priority} style={{ objectFit: "cover" }} />;
  }
  const Icon = ICONS[layer];
  const initial = name.replace(/^(the|coffeeshop|restaurant|hotel|caf[eé]|bar)\s+/i, "").match(/[\p{L}\p{N}]/u)?.[0] ?? name[0];
  return (
    <span className="vv" style={{ "--c": accent } as CSSProperties} aria-hidden="true">
      <b>{initial.toUpperCase()}</b>
      <Icon size={22} strokeWidth={2} />
    </span>
  );
}
