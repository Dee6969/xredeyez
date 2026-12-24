import type { NextConfig } from "next";
import path from "path";
import { MERGED_VENUES } from "./app/lib/merged-venues";
import { SHOP_OPEN } from "./app/lib/shop";

const nextConfig: NextConfig = {
  turbopack: {
    root: path.resolve(__dirname),
  },
  async redirects() {
    return [
      // Listing removed: we could not confirm this hotel exists.
      { source: "/venues/rosewood-chiang-mai", destination: "/cities/thailand", permanent: false },
      // The old outreach console sent automatic sequences. The desk replaced it.
      { source: "/partners/outreach", destination: "/admin/outreach", permanent: false },
      { source: "/partners/outreach/unsubscribed", destination: "/partners/outreach/stop", permanent: false },
      // Closed for good (checked December 2026).
      { source: "/venues/tickets-barcelona", destination: "/cities/barcelona", permanent: true },
      { source: "/venues/the-test-kitchen-cape-town", destination: "/cities/south-africa", permanent: true },
      { source: "/venues/beast-and-bottle-denver", destination: "/cities/usa", permanent: true },
      // Reported closed by one source only, so this one stays temporary.
      { source: "/venues/restaurant-as-amsterdam", destination: "/cities/amsterdam", permanent: false },
      // Merged duplicates. The Fairmont pair already shared one address.
      ...Object.entries(MERGED_VENUES)
        .filter(([from]) => from !== "fairmont-pacific-rim-vancouver")
        .map(([from, to]) => ({ source: `/venues/${from}`, destination: `/venues/${to}`, permanent: true })),
      ...(SHOP_OPEN ? [] : [{ source: "/shop/:path*", destination: "/", permanent: false }]),
    ];
  },
  transpilePackages: ["leaflet", "react-leaflet"],
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    remotePatterns: [
      { protocol: "https", hostname: "**" },
    ],
  },
};

export default nextConfig;
