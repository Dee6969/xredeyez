import type { Metadata } from "next";
import { Bricolage_Grotesque, Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import "./refresh.css";
import ShopProviders from "./components/ShopProviders";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { organizationSchema, toJsonLd } from "./lib/schema";

const head = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-head",
  display: "swap",
  // The automatic stand-in is a serif; use the device sans while this loads
  adjustFontFallback: false,
  fallback: ["system-ui", "sans-serif"],
});

// The XRED EYEZ wordmark only.
const logo = Playfair_Display({
  subsets: ["latin"],
  weight: "700",
  variable: "--font-logo",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.redeyez.co.uk"),
  title: "XRED EYEZ",
  description: "Premium cannabis culture discovery. Find cities, venues, vibes, and routes.",
  verification: {
    google: "zNE8Nv4Ff4leTc2HsYZSA1kD1D_y6v_bz2-Vy58P-cw",
  },
  openGraph: {
    title: "XRED EYEZ",
    description: "Premium cannabis culture discovery. Find cities, venues, vibes, and routes.",
    type: "website",
    url: "https://www.redeyez.co.uk",
    siteName: "XRED EYEZ",
  },
  twitter: {
    card: "summary_large_image",
    title: "XRED EYEZ",
    description: "Premium cannabis culture discovery. Find cities, venues, vibes, and routes.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`h-full ${head.variable} ${logo.variable} ${inter.variable}`}>
      <head>
        <meta name="google-site-verification" content="zNE8Nv4Ff4leTc2HsYZSA1kD1D_y6v_bz2-Vy58P-cw" />
      </head>
      <body className="h-full antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: toJsonLd(organizationSchema()) }}
        />
        <ShopProviders>
          {children}
        </ShopProviders>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
