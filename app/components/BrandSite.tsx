import Image from "next/image";
import Link from "next/link";
import { Anton, Archivo, Bowlby_One, Unbounded } from "next/font/google";
import type { CSSProperties } from "react";
import { getCity, type Venue } from "../data/platform";
import { getBrandSite, getSisters } from "../lib/brand-site";
import { formatWalk, type nearestVenues } from "../lib/distance";
import { timeZoneFor } from "../lib/hours";
import AddToRouteButton from "./AddToRouteButton";
import ComplianceNote from "./ComplianceNote";
import MapActions from "./MapActions";
import OpenNow from "./OpenNow";
import SaveButton from "./SaveButton";
import VenueCard from "./VenueCard";
import VenueLocationCard from "./VenueLocationCard";
import "../brand-site.css";

// Only the font a page actually uses is downloaded.
const neon = Unbounded({ subsets: ["latin"], variable: "--bs-neon", display: "swap", preload: false });
const signage = Bowlby_One({ subsets: ["latin"], weight: "400", variable: "--bs-signage", display: "swap", preload: false });
const fight = Anton({ subsets: ["latin"], weight: "400", variable: "--bs-fight", display: "swap", preload: false });
const studio = Archivo({ subsets: ["latin"], variable: "--bs-studio", display: "swap", preload: false });
const FONTS = { neon, signage, fight, studio };

/** A premium venue's page: reads as the shop's own website, one tap from the city guide. */
export default function BrandSite({ venue, nearby }: { venue: Venue; nearby: ReturnType<typeof nearestVenues> }) {
  const site = getBrandSite(venue);
  const sisters = getSisters(venue);
  const isPartner = venue.claimStatus === "partner";
  const socials = Object.entries(venue.brand?.socials ?? {}).filter(([, url]) => url);
  const zone = timeZoneFor(venue.cityId, venue.coordinates?.lng);
  const fullName = site.over ? `${site.over} ${site.title}` : site.title;
  const video = venue.brand?.heroVideoUrl;

  const directions = (
    <MapActions
      lat={venue.entranceLat ?? venue.coordinates?.lat}
      lng={venue.entranceLng ?? venue.coordinates?.lng}
      name={venue.name}
      address={venue.address}
      city={venue.city}
      placeId={venue.googlePlaceId}
      venueId={venue.id}
    />
  );
  const website = venue.partnerUrl && (
    <a className="bs-btn" href={venue.partnerUrl} target="_blank" rel="noopener noreferrer">Visit website</a>
  );

  return (
    <div
      className={`bs ${FONTS[site.theme].variable}`}
      data-theme={site.theme}
      style={{
        "--flood": site.flood,
        "--flood-ink": site.floodInk,
        "--base": site.base,
        "--ink": site.ink,
        "--pop": site.pop,
        "--pop-ink": site.popInk,
      } as CSSProperties}
    >
      <div className="bs-return">
        <Link href={`/cities/${venue.cityId}`}>Back to {venue.city}</Link>
        <Link href="/" className="platform-brand" aria-label="XRED EYEZ home">
          <span className="platform-brand-xred">XRED </span><span className="platform-brand-eyez">EYEZ</span>
        </Link>
      </div>
      {!isPartner && (
        <p className="bs-example">
          <strong>Example page.</strong> A preview of our Premium listing. Not affiliated with or endorsed by {fullName}.{" "}
          <Link href="/partners/list">Get one for your business</Link>
        </p>
      )}

      <header className="bs-head">
        <a href="#top" className="bs-name">{fullName}</a>
        <nav aria-label={fullName}>
          {site.gallery.length > 0 && <a href="#inside">Look inside</a>}
          <a href="#know">Good to know</a>
          <a href="#visit">Visit</a>
        </nav>
      </header>

      <section className="bs-hero" id="top">
        {site.hero && (
          <div className="bs-hero-photo">
            <Image src={site.hero} alt={venue.imageAlt ?? `${fullName}, ${venue.city}`} fill priority sizes="100vw" style={{ objectFit: "cover" }} />
          </div>
        )}
        <div className="bs-hero-text">
          <h1>
            {site.over && <small>{site.over}</small>}
            {site.title}
          </h1>
          <div className="bs-hero-side">
            <p>{site.line}</p>
            <div className="bs-hero-now">
              <OpenNow hours={venue.openingHours} zone={zone} showClosed />
              <span>{venue.address ?? venue.neighborhood}</span>
            </div>
            <div className="bs-actions">{directions}{website}</div>
          </div>
        </div>
      </section>

      <div className="bs-ticker" aria-hidden="true">
        <div>
          {[0, 1].map((copy) => (
            <span key={copy}>{venue.highlights.map((item) => <b key={item}>{item}</b>)}</span>
          ))}
        </div>
      </div>

      <section className="bs-story">
        <p className="bs-story-lead">{venue.description}</p>
        <div className="bs-tip">
          <h2>Our tip</h2>
          <p>{venue.guideNote}</p>
        </div>
      </section>

      {video && (
        <div className="bs-video">
          <video autoPlay muted loop playsInline preload="metadata" poster={venue.brand?.heroVideoPoster} src={video} aria-hidden="true" />
        </div>
      )}

      {site.gallery.length > 0 && (
        <section className="bs-gallery" id="inside" aria-label="Photos">
          <div className="bs-strip" tabIndex={0} role="group" aria-label="Photos, scroll sideways">
            {site.gallery.map((photo) => (
              <figure key={photo.src}>
                <Image src={photo.src} alt={photo.alt} width={1400} height={930} sizes="(max-width: 700px) 86vw, 900px" />
              </figure>
            ))}
          </div>
        </section>
      )}

      <section className="bs-know" id="know">
        <h2>Good to know</h2>
        <ul>
          {venue.highlights.map((item) => <li key={item}>{item}</li>)}
        </ul>
        {venue.bestFor.length > 0 && <p>Best for: {venue.bestFor.join(", ")}.</p>}
      </section>

      <section className="bs-visit" id="visit">
        <div className="bs-visit-text">
          <h2>Visit</h2>
          <dl>
            <div><dt>Address</dt><dd>{[venue.address, venue.postcode, venue.city].filter(Boolean).join(", ")}</dd></div>
            <div><dt>Hours</dt><dd>{venue.openingHours ?? "Check with the venue."}</dd></div>
          </dl>
          <div className="bs-visit-tools">
            {website}
            <SaveButton itemType="venue" itemId={venue.id} />
            <AddToRouteButton venueId={venue.id} cityId={venue.cityId} />
          </div>
          {socials.length > 0 && (
            <p className="bs-socials">
              {socials.map(([name, url]) => (
                <a key={name} href={url} target="_blank" rel="noopener noreferrer">{name[0].toUpperCase() + name.slice(1)}</a>
              ))}
            </p>
          )}
          {venue.photoNote && <p className="bs-small">{venue.photoNote}</p>}
          {isPartner && <p className="bs-small">Verified XRED EYEZ partner.</p>}
        </div>
        <VenueLocationCard venue={venue} />
      </section>

      {sisters.length > 0 && (
        <nav className="bs-sisters" aria-label="Other locations">
          <h2>Other locations</h2>
          <ul>
            {sisters.map((sister) => {
              const other = getBrandSite(sister);
              return (
                <li key={sister.id}>
                  <Link href={`/venues/${sister.slug}`} style={{ background: other.flood, color: other.floodInk }}>
                    <strong>{other.theme === "signage" ? other.title : sister.city}</strong>
                    <span>{sister.neighborhood}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}

      <div className="bs-guide">
        <div className="wrap">
          <ComplianceNote legalContext={getCity(venue.cityId)?.legalContext} />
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
            {isPartner
              ? <Link href="/partners/dashboard">Partner dashboard</Link>
              : <>Is this your business? <Link href={`/partners/claim?venue=${venue.slug}`}>Claim or correct this listing</Link></>}
          </p>
        </div>
      </div>

      <div className="bs-dock">{directions}{website}</div>
    </div>
  );
}
