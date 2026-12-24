import venuePhotos from "../data/venue-photos.json";
import { timeZoneFor } from "./hours";
import { getImageState, getVenueLayer, type DiscoveryLayer, type Venue } from "../data/platform";

/** Only what a card needs. Keeps list pages light: send this to the client, not Venue. */
export interface VenueCardData {
  id: string;
  slug: string;
  name: string;
  type: string;
  layer: DiscoveryLayer;
  cityId: string;
  city: string;
  neighborhood: string;
  description: string;
  photo?: string;
  accent: string;
  hours?: string;
  zone: string | null;
  lat?: number;
  lng?: number;
  isPartner: boolean;
  isShowcase: boolean;
  tier: number;
}

const isLocal = (src?: string) => Boolean(src?.startsWith("/"));

/**
 * A real photo of the venue, or nothing. Local files only (no hotlinks), and
 * unverified pictures are never passed off as the venue.
 */
export function getVenuePhoto(venue: Venue): string | undefined {
  const trusted = ["verified", "official-source", "partner-supplied"].includes(getImageState(venue));
  if (trusted && isLocal(venue.image)) return venue.image;
  return venue.galleryImages?.find(isLocal) ?? getPhotoCredit(venue.id)?.src;
}

export interface PhotoCredit { src: string; by: string; licence: string; licenceUrl: string; page: string }

/** Freely licensed photos (Wikimedia Commons). The licences require the credit to be shown. */
export function getPhotoCredit(venueId: string): PhotoCredit | undefined {
  return (venuePhotos as Record<string, PhotoCredit>)[venueId];
}

export function toCardData(venue: Venue): VenueCardData {
  const isPartner = venue.claimStatus === "partner";
  return {
    id: venue.id,
    slug: venue.slug,
    name: venue.name,
    type: venue.type,
    layer: getVenueLayer(venue),
    cityId: venue.cityId,
    city: venue.city,
    neighborhood: venue.neighborhood,
    description: venue.description,
    photo: getVenuePhoto(venue),
    accent: venue.brand?.accentColor || "#C2A878",
    hours: venue.openingHours,
    zone: timeZoneFor(venue.cityId, venue.coordinates?.lng),
    lat: venue.coordinates?.lat,
    lng: venue.coordinates?.lng,
    isPartner,
    isShowcase: venue.claimStatus === "showcase",
    tier: isPartner ? 4 : venue.listingTier === "premium" ? 3 : venue.listingTier === "featured" ? 2 : 1,
  };
}

export function bookingHref(city: string, citySlug: string, source: string, venueSlug?: string) {
  const params = new URLSearchParams({ destination: city, city: citySlug, source });
  if (venueSlug) params.set("venue", venueSlug);
  return `/partners/booking?${params.toString()}`;
}
