import Link from "next/link";
import type { Metadata } from "next";
import DestinationTile from "./components/DestinationTile";
import Decider from "./components/Decider";
import PlatformNav from "./components/PlatformNav";
import SearchLauncher from "./components/SearchLauncher";
import SiteFooter from "./components/SiteFooter";
import { cities, getSortedVenuesByCity, getVenueLayer, venues, type DiscoveryLayer } from "./data/platform";
import { guides } from "./data/guides";
import { LAYERS } from "./lib/layers";
import { websiteSchema, toJsonLd } from "./lib/schema";

export const metadata: Metadata = {
  title: "Cannabis Culture Travel Guides — City Intel, Venues & Routes | XRED EYEZ",
  description: "XRED EYEZ is the premium cannabis culture travel platform. City guides for Amsterdam, Barcelona, Prague and more — coffeeshops, social clubs, hotels, restaurants and curated routes.",
  alternates: {
    canonical: "https://www.redeyez.co.uk",
  },
  openGraph: {
    title: "Cannabis Culture Travel Guides | XRED EYEZ",
    description: "City guides, venue discovery and curated routes for cannabis culture travellers. Amsterdam, Barcelona, Prague and beyond.",
    type: "website",
    url: "https://www.redeyez.co.uk",
    images: [{ url: "/cities/amsterdam-canal-day.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Cannabis Culture Travel Guides | XRED EYEZ",
    description: "City guides, venue discovery and curated routes for cannabis culture travellers.",
  },
};

const deciderCities = cities.map((city) => ({
  id: city.id,
  name: city.name,
  image: city.heroImage,
  counts: Object.fromEntries(
    LAYERS.map(({ id }) => [id, getSortedVenuesByCity(city.id).filter((v) => getVenueLayer(v) === id).length]),
  ) as Record<DiscoveryLayer, number>,
}));

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(websiteSchema()) }} />
      <PlatformNav />

      <main className="home">
        <Decider cities={deciderCities}>
          <h1>Know where to go.</h1>
        </Decider>

        <div className="wrap">
          <div className="home-search"><SearchLauncher label="Or search a city or place" /></div>

          <section className="block" aria-labelledby="home-destinations">
            <h2 id="home-destinations" className="block-title">Destinations</h2>
            <div className="dt-grid">
              {cities.map((city) => (
                <DestinationTile key={city.id} city={city} count={getSortedVenuesByCity(city.id).length} />
              ))}
            </div>
          </section>

          <section className="block" aria-labelledby="home-types">
            <h2 id="home-types" className="block-title">Browse by type</h2>
            <div className="type-list">
              {LAYERS.map((layer) => (
                <Link key={layer.id} href={`/explore?type=${layer.id}`}>
                  <strong>{layer.label}</strong>
                  <span>{layer.hint}</span>
                  <b>{venues.filter((v) => getVenueLayer(v) === layer.id).length}</b>
                </Link>
              ))}
            </div>
          </section>

          <section className="block" aria-labelledby="home-read">
            <h2 id="home-read" className="block-title">Read before you travel</h2>
            <ul className="read-list">
              {guides.map((guide) => (
                <li key={guide.slug}>
                  <Link href={`/guides/${guide.slug}`}>
                    <strong>{guide.title}</strong>
                    <span>{guide.subtitle}</span>
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/medical">
                  <strong>Medical cannabis in the UK</strong>
                  <span>How the legal pathway works, and what the clinics charge.</span>
                </Link>
              </li>
            </ul>
          </section>

          <p className="biz-line">
            Run a venue? <Link href="/partners/list">List your business from £9.99/month</Link>
          </p>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
