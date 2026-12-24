import Link from "next/link";
import PartnerClaimForm from "../../components/PartnerClaimForm";
import PlatformShell from "../../components/PlatformShell";
import { cities, getVenue, venues } from "../../data/platform";

export const metadata = {
  alternates: { canonical: "https://www.redeyez.co.uk/partners/claim" },
  openGraph: { title: "Claim your listing | XRED EYEZ", description: "Correct your listing for free, or get your own branded page from £9.99 a month.", type: "website", url: "https://www.redeyez.co.uk/partners/claim" },
  title: "Claim your listing | XRED EYEZ",
  description: "Run a venue on XRED EYEZ? Correct your listing for free, or get your own branded page from £9.99 a month.",
};

interface ClaimListingPageProps {
  searchParams: Promise<{ venue?: string; package?: string; checkout?: string }>;
}

export default async function ClaimListingPage({ searchParams }: ClaimListingPageProps) {
  const { venue: venueSlug, package: packageId, checkout } = await searchParams;
  const venue = venueSlug ? getVenue(venueSlug) : undefined;
  const groups = cities
    .map((city) => ({
      city: city.name,
      venues: venues
        .filter((item) => item.cityId === city.id)
        .map(({ name, slug }) => ({ name, slug }))
        .sort((a, b) => a.name.localeCompare(b.name)),
    }))
    .filter((group) => group.venues.length > 0);

  return (
    <PlatformShell>
      <div className="wrap">
        <header className="page-head">
          <h1>{venue ? `Is ${venue.name} yours?` : "Claim your listing"}</h1>
          <p>Fix your details for free, or get your own branded page from £9.99 a month.</p>
        </header>

        {checkout && (
          <p className="claim-notice" role="status">
            <strong>Card payment isn&apos;t working right now, and you haven&apos;t been charged.</strong>{" "}
            Send us your details here and we&apos;ll set up your listing by email.
          </p>
        )}

        <div className="claim-cols">
          <PartnerClaimForm
            groups={groups}
            currentVenue={venue ? { name: venue.name, slug: venue.slug } : undefined}
            packageId={packageId ?? (checkout ? "launch" : undefined)}
          />

          <aside className="claim-side">
            <h2>What happens next</h2>
            <ol>
              <li>We check that you run the venue.</li>
              <li>You send us your photos, links and opening hours.</li>
              <li>We show you the page before it goes live.</li>
            </ol>
            <p>You pay nothing by sending this form. No setup fee, and you can cancel a paid plan at any time.</p>
            <p><Link href="/premium">See an example branded page</Link></p>
            <p><Link href="/partners/list">Compare the plans</Link></p>
          </aside>
        </div>
      </div>
    </PlatformShell>
  );
}
