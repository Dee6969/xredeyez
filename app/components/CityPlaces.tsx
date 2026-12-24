"use client";
import { useState } from "react";
import type { DiscoveryLayer } from "../data/platform";
import type { VenueCardData } from "../lib/venue-card";
import VenueTile from "./VenueTile";

const INITIAL = 9;

/**
 * A city's venues, one type at a time. Every card stays in the HTML (hidden
 * ones included) so search engines still see a link to each venue.
 */
export default function CityPlaces({
  groups,
  cityName,
  hotelUrl,
}: {
  groups: { id: DiscoveryLayer; label: string; cards: VenueCardData[] }[];
  cityName: string;
  hotelUrl: string;
}) {
  const [active, setActive] = useState<DiscoveryLayer>(groups[0]?.id ?? "cannabis");
  const [expanded, setExpanded] = useState<Partial<Record<DiscoveryLayer, boolean>>>({});

  return (
    <>
      <div className="seg" role="group" aria-label="Type of place">
        {groups.map((group) => (
          <button
            key={group.id}
            type="button"
            className={`seg-btn${active === group.id ? " is-active" : ""}`}
            aria-pressed={active === group.id}
            onClick={() => setActive(group.id)}
          >
            {group.label} <span>{group.cards.length}</span>
          </button>
        ))}
      </div>

      {groups.map((group) => (
        <div key={group.id} hidden={active !== group.id}>
          <div className="vt-grid">
            {group.cards.map((card, i) => (
              <div key={card.id} hidden={i >= INITIAL && !expanded[group.id]}>
                <VenueTile card={card} showCity={false} />
              </div>
            ))}
          </div>
          <div className="more-row">
            {group.cards.length > INITIAL && !expanded[group.id] && (
              <button
                type="button"
                className="btn-quiet"
                onClick={() => setExpanded((prev) => ({ ...prev, [group.id]: true }))}
              >
                Show all {group.cards.length}
              </button>
            )}
            {group.id === "stay" && (
              <a href={hotelUrl} target="_blank" rel="noopener noreferrer" className="btn-quiet">
                Search more hotels in {cityName}
              </a>
            )}
          </div>
        </div>
      ))}
    </>
  );
}
