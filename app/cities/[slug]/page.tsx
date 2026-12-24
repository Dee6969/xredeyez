import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import CityPlaces from "../../components/CityPlaces";
import CitySectionNav from "../../components/CitySectionNav";
import ComplianceNote from "../../components/ComplianceNote";
import PlatformShell from "../../components/PlatformShell";
import PremiumLockCard from "../../components/PremiumLockCard";
import SaveButton from "../../components/SaveButton";
import { cities, getCity, getSortedVenuesByCity } from "../../data/platform";
import { LAYERS } from "../../lib/layers";
import { breadcrumbSchema, faqSchema, touristDestinationSchema, toJsonLd } from "../../lib/schema";
import { hoodSlug } from "../../lib/utils";
import { bookingHref, toCardData } from "../../lib/venue-card";

interface CityPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return cities.map((city) => ({ slug: city.slug }));
}

export async function generateMetadata({ params }: CityPageProps) {
  const { slug } = await params;
  const city = getCity(slug);
  return {
    title: city
      ? `${city.name} Cannabis Travel Guide | XRED EYEZ`
      : "City Guide | XRED EYEZ",
    description: city
      ? `${city.summary} Discover coffeeshops, social clubs, hotels, restaurants and routes in ${city.name}.`
      : "Cannabis culture city guides on XRED EYEZ.",
    alternates: city ? {
      canonical: `https://www.redeyez.co.uk/cities/${city.slug}`,
    } : undefined,
    openGraph: city ? {
      title: `${city.name} Cannabis Travel Guide | XRED EYEZ`,
      description: city.summary,
      type: "website",
      url: `https://www.redeyez.co.uk/cities/${city.slug}`,
      images: [{ url: city.heroImage }],
    } : undefined,
    twitter: city ? {
      card: "summary_large_image",
      title: `${city.name} Cannabis Travel Guide | XRED EYEZ`,
      description: city.summary,
      images: [city.heroImage],
    } : undefined,
  };
}

export default async function CityPage({ params }: CityPageProps) {
  const { slug } = await params;
  const city = getCity(slug);

  if (!city) notFound();

  const cards = getSortedVenuesByCity(city.id).map(toCardData);
  const groups = LAYERS
    .map(({ id, label }) => ({ id, label, cards: cards.filter((card) => card.layer === id) }))
    .filter((group) => group.cards.length > 0);
  const hotelUrl = bookingHref(city.name, city.slug, "city-page");
  const mapUrl = `/cities/${city.slug}/map`;

  const cityBreadcrumb = breadcrumbSchema([
    { name: "Home", href: "/" },
    { name: "Cities", href: "/cities" },
    { name: city.name, href: `/cities/${city.slug}` },
  ]);

  return (
    <PlatformShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(touristDestinationSchema(city)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(faqSchema(city)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(cityBreadcrumb) }} />

      <section className="ch">
        <Image src={city.heroImage} alt="" fill priority sizes="100vw" style={{ objectFit: "cover" }} />
        <div className="ch-content">
          <Link href="/cities" className="ch-back">All destinations</Link>
          <h1>{city.name}</h1>
          <p>{city.summary}</p>
          <div className="ch-actions">
            <Link href={mapUrl} className="btn-main">Open the map</Link>
            <a href={hotelUrl} className="btn-glass" target="_blank" rel="noopener noreferrer">Find a hotel</a>
            <SaveButton itemType="city" itemId={city.id} label="Save" />
          </div>
        </div>
      </section>

      <CitySectionNav
        items={[
          ...(groups.length > 0 ? [{ id: "places", label: "Places" }] : []),
          ...(city.neighborhoods.length > 0 ? [{ id: "neighbourhoods", label: "Areas" }] : []),
          ...(city.routes.length > 0 ? [{ id: "routes", label: "Routes" }] : []),
          { id: "rules", label: "Rules" },
        ]}
        mapHref={mapUrl}
      />

      <div className="wrap">
        {groups.length > 0 && (
          <section className="block" id="places">
            <h2 className="block-title">Places in {city.name}</h2>
            <CityPlaces groups={groups} cityName={city.name} hotelUrl={hotelUrl} />
          </section>
        )}

        {city.neighborhoods.length > 0 && (
          <section className="block" id="neighbourhoods">
            <h2 className="block-title">Areas to know</h2>
            <ul className="read-list">
              {city.neighborhoods.map((hood) => (
                <li key={hood.name}>
                  <Link href={`/cities/${city.slug}/neighbourhoods/${hoodSlug(hood.name)}`}>
                    <strong>{hood.name}</strong>
                    <span>{hood.note}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {city.routes.length > 0 && (
          <section className="block" id="routes">
            <h2 className="block-title">Ready-made routes</h2>
            <div className="route-grid">
              {city.routes.map((route) => (
                <article key={route.title} className="route">
                  <h3>{route.title}</h3>
                  <p className="route-time">{route.duration}</p>
                  <p>{route.description}</p>
                  <ol>
                    {route.stops.map((stop) => <li key={stop}>{stop}</li>)}
                  </ol>
                </article>
              ))}
              <PremiumLockCard
                eyebrow="Premium route"
                title={`The ${city.name} Insider Circuit`}
                teaser="The editor-planned deep cut: hidden rooms, exact timings, food resets and the stay anchor that makes the whole day work."
                source={`city_routes_${city.slug}`}
              />
            </div>
          </section>
        )}

        <section className="block" id="rules">
          <h2 className="block-title">Local rules</h2>
          <ComplianceNote legalContext={city.legalContext} />
        </section>

        <p className="biz-line">
          Run a venue in {city.name}? <Link href="/partners/list">List it from £9.99/month</Link>
        </p>
      </div>
    </PlatformShell>
  );
}
