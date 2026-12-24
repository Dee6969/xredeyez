import { notFound } from "next/navigation";
import BrandSite from "../../components/BrandSite";
import SiteFooter from "../../components/SiteFooter";
import VenueGuide from "../../components/VenueGuide";
import VenueMobileStrip from "../../components/VenueMobileStrip";
import VenueShell from "../../components/VenueShell";
import { getSortedVenuesByCity, getVenue, venues } from "../../data/platform";
import { nearestVenues } from "../../lib/distance";
import { breadcrumbSchema, localBusinessSchema, toJsonLd } from "../../lib/schema";
import { getVenuePhoto } from "../../lib/venue-card";

interface VenuePageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return venues.map((venue) => ({ slug: venue.slug }));
}

export async function generateMetadata({ params }: VenuePageProps) {
  const { slug } = await params;
  const venue = getVenue(slug);
  if (!venue) return { title: "Venue | XRED EYEZ" };
  // Share images: our own artwork or a photo we are allowed to use, never a hotlink.
  const localBanner = venue.brand?.bannerUrl?.startsWith("/") ? venue.brand.bannerUrl : undefined;
  const heroImage = getVenuePhoto(venue) || localBanner;
  return {
    title: `${venue.name} | ${venue.city} Cannabis Guide | XRED EYEZ`,
    description: venue.description,
    alternates: {
      canonical: `https://www.redeyez.co.uk/venues/${venue.slug}`,
    },
    openGraph: {
      title: `${venue.name} | ${venue.city}`,
      description: venue.description,
      type: "article",
      url: `https://www.redeyez.co.uk/venues/${venue.slug}`,
      ...(heroImage ? { images: [{ url: heroImage }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: `${venue.name} | ${venue.city}`,
      description: venue.description,
      ...(heroImage ? { images: [heroImage] } : {}),
    },
  };
}

export default async function VenuePage({ params }: VenuePageProps) {
  const { slug } = await params;
  const venue = getVenue(slug);
  if (!venue) notFound();

  const nearby = nearestVenues(venue, getSortedVenuesByCity(venue.cityId), 3);

  const crumbs = breadcrumbSchema([
    { name: "Home", href: "/" },
    { name: "Cities", href: "/cities" },
    { name: venue.city, href: `/cities/${venue.cityId}` },
    { name: venue.name, href: `/venues/${venue.slug}` },
  ]);
  const schemas = (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(localBusinessSchema(venue)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(crumbs) }} />
    </>
  );

  // Partners, and the examples we built to show what Premium looks like
  if (venue.claimStatus === "partner" || venue.claimStatus === "showcase") {
    return (
      <>
        <main>
          {schemas}
          <BrandSite venue={venue} nearby={nearby} />
        </main>
        <SiteFooter />
      </>
    );
  }

  return (
    <VenueShell>
      {schemas}
      <VenueGuide venue={venue} nearby={nearby} />
      <VenueMobileStrip venue={venue} />
    </VenueShell>
  );
}
