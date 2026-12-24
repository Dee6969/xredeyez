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
