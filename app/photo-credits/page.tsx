import Link from "next/link";
import PlatformShell from "../components/PlatformShell";
import { venues } from "../data/platform";
import { getPhotoCredit } from "../lib/venue-card";

export const metadata = {
  title: "Photo Credits | XRED EYEZ",
  description: "Photographers and licences for the freely licensed photos used on XRED EYEZ.",
  alternates: { canonical: "https://www.redeyez.co.uk/photo-credits" },
};

export default function PhotoCreditsPage() {
  const credited = venues.flatMap((venue) => {
    const credit = getPhotoCredit(venue.id);
    return credit ? [{ venue, credit }] : [];
  });

  return (
    <PlatformShell>
      <div className="wrap">
        <header className="page-head">
          <h1>Photo credits</h1>
          <p>These photos come from Wikimedia Commons under free licences. Where we have no photo of a venue, we show its area and say so. We crop them to fit. Thank you to everyone who shared them.</p>
        </header>
        <ul className="credits">
          {credited.map(({ venue, credit }) => (
            <li key={venue.id}>
              <Link href={`/venues/${venue.slug}`}>{venue.name}, {venue.city}</Link>{credit.area && ` (area photo: ${credit.area})`}: <a href={credit.page}>{credit.by}</a>,{" "}
              {credit.licenceUrl ? <a href={credit.licenceUrl}>{credit.licence}</a> : credit.licence}
            </li>
          ))}
        </ul>
      </div>
    </PlatformShell>
  );
}
