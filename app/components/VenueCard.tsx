import type { Venue } from "../data/platform";
import { toCardData } from "../lib/venue-card";
import VenueTile from "./VenueTile";

export default function VenueCard({ venue, showCity }: { venue: Venue; showCity?: boolean }) {
  return <VenueTile card={toCardData(venue)} showCity={showCity} />;
}
