"use client";

/** Opens the site search from anywhere. GlobalSearch (in the nav) listens for this event. */
export default function SearchLauncher({ label }: { label: string }) {
  return (
    <button type="button" className="search-launcher" onClick={() => window.dispatchEvent(new Event("xred-open-search"))}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
      </svg>
      <span>{label}</span>
    </button>
  );
}
