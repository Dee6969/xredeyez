import Link from "next/link";
import { SHOP_OPEN } from "../lib/shop";

const columns = [
  {
    title: "Travel",
    links: [["Cities", "/cities"], ["Places", "/explore"], ["Map", "/map"], ["Guides", "/guides"], ["Medical", "/medical"], ["Saved places", "/saved"]],
  },
  {
    title: "XRED EYEZ",
    links: [["Premium", "/premium"], ["Vault", "/vault"], ["Signal", "/signal"], ...(SHOP_OPEN ? [["Merch", "/shop"]] : []), ["Contact", "/contact"]],
  },
  {
    title: "Business",
    links: [["List your business", "/partners/list"], ["Claim a listing", "/partners/claim"]],
  },
];

const legalLinks = [["Privacy", "/privacy"], ["Cookies", "/cookies"], ["Terms", "/terms"], ["Accessibility", "/accessibility"], ["Photo credits", "/photo-credits"]];

export default function SiteFooter() {
  return (
    <footer className="ft">
      <div className="ft-inner">
        <div className="ft-top">
          <div className="ft-brand">
            <Link href="/" className="platform-brand" aria-label="XRED EYEZ home">
              <span className="platform-brand-xred">XRED </span>
              <span className="platform-brand-eyez">EYEZ</span>
            </Link>
            <p>Powered by Hemp</p>
            <p className="ft-social">
              <a href="https://instagram.com/redeyez_cbd" target="_blank" rel="noopener noreferrer">Instagram</a>
              <a href="https://tiktok.com/@xredeyez" target="_blank" rel="noopener noreferrer">TikTok</a>
            </p>
          </div>
          {columns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h2>{column.title}</h2>
              <ul>
                {column.links.map(([label, href]) => (
                  <li key={href}><Link href={href}>{label}</Link></li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <p className="ft-note">
          For adults. Editorial guide only: cannabis laws vary by country and region, so always check current local rules
          and only visit venues operating lawfully. XRED EYEZ does not sell cannabis, facilitate purchases, or provide
          consumption or medical advice. Travel respectfully.
        </p>
        <div className="ft-legal">
          <span>© XRED EYEZ 2026</span>
          {legalLinks.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
        </div>
      </div>
    </footer>
  );
}
