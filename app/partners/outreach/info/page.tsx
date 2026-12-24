import Link from "next/link";
import { OUTREACH_PRICE } from "../../../lib/outreach/price";

export const metadata = {
  title: "XRED EYEZ Partner Package",
  description: "What the £9.99 a month Launch Partner plan includes.",
};

export default function OutreachInfoPage() {
  return (
    <main style={{ minHeight: "100vh", background: "#0a0a0a", color: "#f0ebe2", padding: "64px 24px", fontFamily: "sans-serif" }}>
      <div style={{ maxWidth: "640px", margin: "0 auto" }}>
        <div style={{ fontSize: "9px", letterSpacing: "0.3em", color: "#84C51F", marginBottom: "12px" }}>
          XRED EYEZ — PARTNER PACKAGE
        </div>

        <h1 style={{ fontSize: "clamp(32px, 6vw, 52px)", fontWeight: 700, lineHeight: 1.1, marginBottom: "32px" }}>
          What you get for {OUTREACH_PRICE.display} a month
        </h1>

        <div style={{ display: "flex", flexDirection: "column", gap: "16px", marginBottom: "40px" }}>
          {[
            ["Your own branded page", "Your name, colours and story on a page of its own, instead of a standard listing."],
            ["Your photos and links", "Your pictures, plus links to your website, menu or booking page."],
            ["A partner badge", "Shown on your page and listing while you're a partner."],
            ["A look before it goes live", "We set the page up with you and show it to you first."],
          ].map(([title, desc]) => (
            <div key={title} style={{ padding: "16px 20px", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "6px" }}>
              <div style={{ fontSize: "13px", fontWeight: 600, color: "#f0ebe2", marginBottom: "4px" }}>{title}</div>
              <div style={{ fontSize: "13px", color: "rgba(240,235,226,0.6)", lineHeight: 1.6 }}>{desc}</div>
            </div>
          ))}
        </div>

        <div style={{ padding: "24px", background: "rgba(132,197,31,0.08)", border: "1px solid rgba(132,197,31,0.25)", borderRadius: "8px", marginBottom: "32px" }}>
          <div style={{ fontSize: "28px", fontWeight: 700, color: "#84C51F" }}>{OUTREACH_PRICE.display} / month</div>
          <div style={{ fontSize: "13px", color: "rgba(240,235,226,0.6)", marginTop: "4px" }}>Cancel any time. No setup fee.</div>
        </div>

        {/* Plain link: prefetching it would open a Stripe checkout for every visitor. */}
        <Link
          prefetch={false}
          href="/api/outreach/stripe-checkout"
          style={{
            display: "inline-block",
            background: "#84C51F",
            color: "#0a0a0a",
            fontWeight: 700,
            fontSize: "14px",
            letterSpacing: "0.06em",
            padding: "16px 32px",
            borderRadius: "4px",
            textDecoration: "none",
            marginBottom: "16px",
          }}
        >
          Complete setup for {OUTREACH_PRICE.display}/month
        </Link>

        <div style={{ marginTop: "24px", fontSize: "13px", color: "rgba(240,235,226,0.4)" }}>
          Questions? Email us at{" "}
          <a href="mailto:partners@redeyez.co.uk" style={{ color: "#84C51F" }}>
            partners@redeyez.co.uk
          </a>
        </div>
      </div>
    </main>
  );
}
