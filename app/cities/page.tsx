import DestinationTile from "../components/DestinationTile";
import PlatformShell from "../components/PlatformShell";
import { cities, getSortedVenuesByCity } from "../data/platform";

export const metadata = {
  openGraph: { title: `Cannabis City Guides — ${cities.length} Destinations | XRED EYEZ`, description: "Amsterdam, Barcelona, Bangkok, Berlin and more. Places, maps, neighbourhoods and local rules for each destination.", type: "website", url: "https://www.redeyez.co.uk/cities" },
  title: "Cannabis City Guides — Amsterdam, Barcelona, Prague & More | XRED EYEZ",
  description: "Browse XRED EYEZ cannabis culture city guides. Coffeeshops, social clubs, hotels, restaurants and curated routes across Europe and beyond.",
  alternates: {
    canonical: "https://www.redeyez.co.uk/cities",
  },
};

const WORLDWIDE = ["thailand", "usa", "south-africa", "canada"];

export default function CitiesPage() {
  const regions = [
    { name: "Europe", list: cities.filter((c) => !WORLDWIDE.includes(c.slug)) },
    { name: "Worldwide", list: cities.filter((c) => WORLDWIDE.includes(c.slug)) },
  ];

  return (
    <PlatformShell>
      <div className="wrap">
        <header className="page-head">
          <h1>Destinations</h1>
          <p>Places, maps, neighbourhoods and local rules for each one.</p>
        </header>
        {regions.map((region, r) => (
          <section key={region.name} className="block" aria-labelledby={`region-${r}`}>
            <h2 id={`region-${r}`} className="block-title">{region.name}</h2>
            <div className="dt-grid">
              {region.list.map((city, i) => (
                <DestinationTile key={city.id} city={city} count={getSortedVenuesByCity(city.id).length} priority={r === 0 && i < 4} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </PlatformShell>
  );
}
