"use client";
import { useCallback, useDeferredValue, useEffect, useMemo, useState } from "react";
import type { DiscoveryLayer } from "../data/platform";
import { isLayer, LAYERS } from "../lib/layers";
import { openState } from "../lib/hours";
import { useNow } from "../lib/use-now";
import type { VenueCardData } from "../lib/venue-card";
import VenueTile from "./VenueTile";

const PAGE = 24;

function kmBetween(a: { lat: number; lng: number }, b: { lat?: number; lng?: number }) {
  if (!b.lat || !b.lng) return Infinity;
  const rad = Math.PI / 180;
  const h = Math.sin(((b.lat - a.lat) * rad) / 2) ** 2
    + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lng - a.lng) * rad) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

function distanceLabel(km: number) {
  if (!Number.isFinite(km)) return undefined;
  return km < 1 ? `About ${Math.max(50, Math.round(km * 20) * 50)} m away` : `About ${km < 10 ? km.toFixed(1) : Math.round(km)} km away`;
}

/**
 * Filters live in the URL (?type=stay&city=amsterdam&q=garden), so a filtered
 * list can be linked to, shared, and is still there after pressing Back.
 */
export default function ExploreDirectory({
  cards,
  cities,
}: {
  cards: VenueCardData[];
  cities: { id: string; name: string }[];
}) {
  const [query, setQuery] = useState("");
  const [layer, setLayer] = useState<DiscoveryLayer | "all">("all");
  const [city, setCity] = useState("all");
  const [limit, setLimit] = useState(PAGE);
  const [openOnly, setOpenOnly] = useState(false);
  const [here, setHere] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState<"idle" | "busy" | "failed">("idle");
  const now = useNow();
  const [ready, setReady] = useState(false);
  const deferredQuery = useDeferredValue(query);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const type = params.get("type");
    const cityParam = params.get("city");
    /* eslint-disable react-hooks/set-state-in-effect -- the page is static, so the URL can only be read after mount */
    if (isLayer(type)) setLayer(type);
    if (cityParam && cities.some((c) => c.id === cityParam)) setCity(cityParam);
    setQuery(params.get("q") ?? "");
    setReady(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [cities]);

  useEffect(() => {
    if (!ready) return;
    const params = new URLSearchParams();
    if (layer !== "all") params.set("type", layer);
    if (city !== "all") params.set("city", city);
    if (deferredQuery.trim()) params.set("q", deferredQuery.trim());
    const search = params.toString();
    window.history.replaceState(window.history.state, "", search ? `?${search}` : window.location.pathname);
  }, [ready, layer, city, deferredQuery]);

  const results = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return cards
      .filter((c) => layer === "all" || c.layer === layer)
      .filter((c) => city === "all" || c.cityId === city)
      .filter((c) => !q || [c.name, c.type, c.neighborhood, c.city, c.description].some((t) => t.toLowerCase().includes(q)))
      .filter((c) => !openOnly || now === null || openState(c.hours, c.zone, now)?.open)
      .map((card) => ({ card, km: here ? kmBetween(here, card) : null }))
      .sort((a, b) => (a.km !== null && b.km !== null ? a.km - b.km || 0 : b.card.tier - a.card.tier));
  }, [cards, layer, city, deferredQuery, openOnly, here, now]);

  const change = useCallback((apply: () => void) => {
    apply();
    setLimit(PAGE);
  }, []);

  const reset = () => change(() => { setQuery(""); setLayer("all"); setCity("all"); setOpenOnly(false); setHere(null); });
  const filtered = Boolean(query) || layer !== "all" || city !== "all" || openOnly || here !== null;

  const toggleNear = () => {
    if (here) { change(() => setHere(null)); return; }
    if (!navigator.geolocation) { setLocating("failed"); return; }
    setLocating("busy");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => { setLocating("idle"); change(() => { setCity("all"); setHere({ lat: coords.latitude, lng: coords.longitude }); }); },
      () => setLocating("failed"),
      { timeout: 10000, maximumAge: 300000 },
    );
  };

  return (
    <>
      <div className="dir-bar">
        <div className="dir-fields">
          <label className="dir-search">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(e) => change(() => setQuery(e.target.value))}
              placeholder="Name or area"
              aria-label="Search places by name or area"
              autoComplete="off"
              spellCheck={false}
            />
          </label>
          <select value={city} onChange={(e) => change(() => setCity(e.target.value))} aria-label="City" className="dir-select">
            <option value="all">All cities</option>
            {cities.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div className="seg" role="group" aria-label="Filters">
          <button type="button" className={`seg-btn is-quick${here ? " is-active" : ""}`} aria-pressed={here !== null} onClick={toggleNear} disabled={locating === "busy"}>
            {locating === "busy" ? "Finding you" : "Near me"}
          </button>
          <button type="button" className={`seg-btn is-quick${openOnly ? " is-active" : ""}`} aria-pressed={openOnly} onClick={() => change(() => setOpenOnly((v) => !v))}>
            Open now
          </button>
          {[{ id: "all" as const, label: "All" }, ...LAYERS].map((item) => (
            <button
              key={item.id}
              type="button"
              className={`seg-btn${layer === item.id ? " is-active" : ""}`}
              aria-pressed={layer === item.id}
              onClick={() => change(() => setLayer(item.id))}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="dir-count" aria-live="polite">
        <span>{results.length} {results.length === 1 ? "place" : "places"}</span>
        {locating === "failed" && <span role="status">Couldn&apos;t get your location. Allow it in your browser, or pick a city.</span>}
        {openOnly && <span>Based on listed hours</span>}
        {filtered && <button type="button" onClick={reset}>Clear filters</button>}
      </div>

      {results.length > 0 ? (
        <div className="vt-grid">
          {results.slice(0, limit).map(({ card, km }) => <VenueTile key={card.id} card={card} distance={km === null ? undefined : distanceLabel(km)} />)}
        </div>
      ) : (
        <div className="dir-empty">
          <h2>No places match those filters</h2>
          <p>Try another city or type, or clear the filters to see everything.</p>
          <button type="button" className="btn-quiet" onClick={reset}>Clear filters</button>
        </div>
      )}

      {results.length > limit && (
        <div className="more-row">
          <button type="button" className="btn-quiet" onClick={() => setLimit((n) => n + PAGE)}>
            Show {Math.min(PAGE, results.length - limit)} more
          </button>
        </div>
      )}
    </>
  );
}
