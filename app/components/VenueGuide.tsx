import Link from "next/link";
import { getCity, getVenueLayer, type Venue } from "../data/platform";
import { formatWalk, type nearestVenues } from "../lib/distance";
import { timeZoneFor } from "../lib/hours";
import { bookingHref, getAreaPhoto, getPhotoCredit, getVenuePhoto } from "../lib/venue-card";
import AddToRouteButton from "./AddToRouteButton";
import ComplianceNote from "./ComplianceNote";
import OpenNow from "./OpenNow";
import SaveButton from "./SaveButton";
import VenueCard from "./VenueCard";
import VenueLocationCard from "./VenueLocationCard";
import VenueVisual from "./VenueVisual";

/**
 * The standard venue page: what it is, where it is, when it opens, how to get
 * there. Paying partners get the full brand room in venues/[slug]/page.tsx.
 */
export default function VenueGuide({
  venue,
  nearby,
}: {
  venue: Venue;
  nearby: ReturnType<typeof nearestVenues>;
}) {
  const layer = getVenueLayer(venue);
  const showRules = layer === "cannabis" || venue.cannabisFriendly;
  const area = getAreaPhoto(venue);
  const photo = getVenuePhoto(venue) ?? area?.src;
  const credit = getPhotoCredit(venue.id);
  const claimHref = `/partners/claim?venue=${venue.slug}`;

  return (
    <div className="wrap vg">
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link href="/cities">Cities</Link>
        <Link href={`/cities/${venue.cityId}`}>{venue.city}</Link>
        <span aria-current="page">{venue.name}</span>
      </nav>

      <header className="vg-head">
        <div>
          <h1>{venue.name}</h1>
          <p className="vg-type">{venue.type} in {venue.neighborhood === venue.city ? venue.city : `${venue.neighborhood}, ${venue.city}`}</p>
          <p className="vg-desc">{venue.description}</p>
          <div className="vg-actions">
            {layer === "stay" && (
              <a className="btn-main" href={bookingHref(venue.city, venue.cityId, "venue-page", venue.slug)} target="_blank" rel="noopener noreferrer">
                Check rooms
              </a>
            )}
            {venue.partnerUrl && (
              <a className="btn-quiet" href={venue.partnerUrl} target="_blank" rel="noopener noreferrer">Visit website</a>
            )}
            <SaveButton itemType="venue" itemId={venue.id} />
            <AddToRouteButton venueId={venue.id} cityId={venue.cityId} />
          </div>
        </div>
        <figure className="vg-figure">
        <div className="vg-media">
          <VenueVisual
            photo={photo}
            photoArea={area?.area}
            accent={venue.brand?.accentColor || "#C2A878"}
            layer={layer}
            name={venue.name}
            sizes="(max-width: 900px) 100vw, 520px"
            priority
          />
        </div>
        {credit && credit.src === photo && (
          <figcaption>
            {area && <strong>This is {area.area}, not {venue.name} itself. </strong>}
            Photo: <a href={credit.page} target="_blank" rel="noopener noreferrer">{credit.by}</a>,{" "}
            {credit.licenceUrl ? <a href={credit.licenceUrl} target="_blank" rel="noopener noreferrer">{credit.licence}</a> : credit.licence}, cropped
          </figcaption>
        )}
        </figure>
      </header>

      <div className="vg-cols">
        <div>
          {venue.guideNote && (
            <section className="vg-section">
              <h2>Our tip</h2>
              <p className="vg-tip">{venue.guideNote}</p>
            </section>
          )}
          {venue.highlights.length > 0 && (
            <section className="vg-section">
              <h2>Good to know</h2>
              <ul className="ticks">
                {venue.highlights.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </section>
          )}
          {venue.bestFor.length > 0 && (
            <section className="vg-section">
              <h2>Best for</h2>
              <p>{venue.bestFor.join(", ")}</p>
            </section>
          )}
          {showRules && (
            <section className="vg-section">
              <ComplianceNote legalContext={getCity(venue.cityId)?.legalContext} />
            </section>
          )}
        </div>

        <aside className="vg-side" aria-label="Location and hours">
          <VenueLocationCard venue={venue} />
          <dl>
            <dt>Hours</dt>
            <dd>
              <OpenNow hours={venue.openingHours} zone={timeZoneFor(venue.cityId, venue.coordinates?.lng)} showClosed />
            </dd>
            <dd>{venue.openingHours || "Not confirmed yet. Check with the venue."}</dd>
          </dl>
        </aside>
      </div>

      {nearby.length > 0 && (
        <section className="block">
          <h2 className="block-title">Nearby</h2>
          <div className="vt-grid">
            {nearby.map(({ venue: item, metres }) => (
              <div key={item.id}>
                <VenueCard venue={item} showCity={false} />
                {metres !== null && <p className="vg-walk">{formatWalk(metres)}</p>}
              </div>
            ))}
          </div>
        </section>
      )}

      <p className="biz-line">
        Is this your business? <Link href={claimHref}>Claim or correct this listing</Link>
      </p>
    </div>
  );
}
