import PlatformShell from "../components/PlatformShell";
import ExploreDirectory from "../components/ExploreDirectory";
import { cities, venues } from "../data/platform";
import { toCardData } from "../lib/venue-card";

const liveCities = cities.filter((c) => c.status !== "coming");
const description = `Search ${venues.length} cannabis culture places across ${liveCities.length} destinations. Coffeeshops, social clubs, hotels, restaurants and things to do, all in one place.`;

export const metadata = {
  title: "Find Cannabis Venues, Coffeeshops & Social Clubs | XRED EYEZ",
  description,
  openGraph: { title: "Find Cannabis Culture Places | XRED EYEZ", description, type: "website", url: "https://www.redeyez.co.uk/explore" },
  alternates: {
    canonical: "https://www.redeyez.co.uk/explore",
  },
};

export default function ExplorePage() {
  return (
    <PlatformShell>
      <div className="wrap">
        <header className="page-head">
          <h1>Find a place</h1>
          <p>{venues.length} coffeeshops, clubs, hotels, restaurants and things to do.</p>
        </header>
        <ExploreDirectory
          cards={venues.map(toCardData)}
          cities={liveCities.map(({ id, name }) => ({ id, name }))}
        />
      </div>
    </PlatformShell>
  );
}
