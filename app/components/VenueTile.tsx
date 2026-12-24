import Link from "next/link";
import type { VenueCardData } from "../lib/venue-card";
import OpenNow from "./OpenNow";
import SaveButton from "./SaveButton";
import VenueVisual from "./VenueVisual";

/** One venue, one tap target: picture, name, where it is, one short line. */
export default function VenueTile({ card, showCity = true, distance }: { card: VenueCardData; showCity?: boolean; distance?: string }) {
  return (
    <article className={`vt${card.isPartner || card.isShowcase ? " is-partner" : ""}`}>
      <div className="vt-media">
        <VenueVisual
          photo={card.photo}
          photoArea={card.photoArea}
          accent={card.accent}
          layer={card.layer}
          name={card.name}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 380px"
        />
      </div>
      <div className="vt-body">
        <h3 className="vt-name">
          <Link href={`/venues/${card.slug}`} className="vt-link">{card.name}</Link>
        </h3>
        <p className="vt-meta">
          {card.type}, {showCity && card.neighborhood !== card.city ? `${card.neighborhood}, ${card.city}` : card.neighborhood}
        </p>
        <p className="vt-now">
          <OpenNow hours={card.hours} zone={card.zone} />
          {distance && <span>{distance}</span>}
        </p>
        {card.photoArea && <p className="vt-area">Area photo: {card.photoArea}</p>}
        <p className="vt-desc">{card.description}</p>
        {card.isPartner && <p className="vt-partner">Premium Partner</p>}
        {card.isShowcase && <p className="vt-example">Example premium page</p>}
      </div>
      <SaveButton itemType="venue" itemId={card.id} label={`Save ${card.name}`} variant="icon" />
    </article>
  );
}
