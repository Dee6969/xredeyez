"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState, useSyncExternalStore } from "react";
import type { PickResponse } from "../api/pick/route";
import type { DiscoveryLayer } from "../data/platform";
import { mapSearchUrl, walkingDirectionsUrl } from "./MapActions";
import OpenNow from "./OpenNow";
import VenueVisual from "./VenueVisual";

const WANTS: { id: DiscoveryLayer; label: string }[] = [
  { id: "cannabis", label: "a coffeeshop or club" },
  { id: "eat", label: "something to eat" },
  { id: "stay", label: "a place to stay" },
  { id: "do", label: "something to do" },
];
const CITY_KEY = "xred-last-city";
const noop = () => () => {};
const readCity = () => {
  try { return window.localStorage.getItem(CITY_KEY); } catch { return null; }
};

export interface DeciderCity { id: string; name: string; image: string; counts: Record<DiscoveryLayer, number> }

/** For people who don't want to browse: say what and where, get one place. */
export default function Decider({ cities, children }: { cities: DeciderCity[]; children: React.ReactNode }) {
  const lastCity = useSyncExternalStore(noop, readCity, () => null);
  const [chosen, setChosen] = useState<string | null>(null);
  const [want, setWant] = useState<DiscoveryLayer>("cannabis");
  const [state, setState] = useState<"idle" | "busy" | "failed">("idle");
  const [result, setResult] = useState<PickResponse["pick"]>(null);
  const [total, setTotal] = useState(0);
  const seen = useRef<string[]>([]);
  const resultRef = useRef<HTMLDivElement>(null);

  const city = cities.find((c) => c.id === (chosen ?? lastCity)) ?? cities[0];
  const wants = WANTS.filter((w) => city.counts[w.id] > 0);
  const type = wants.some((w) => w.id === want) ? want : wants[0].id;
  const allHref = `/explore?type=${type}&city=${city.id}`;

  const clear = () => { setResult(null); seen.current = []; setState("idle"); };

  async function pick() {
    setState("busy");
    try { window.localStorage.setItem(CITY_KEY, city.id); } catch { /* private mode */ }
    try {
      const res = await fetch(`/api/pick?city=${city.id}&type=${type}&seen=${seen.current.join(",")}`);
      if (!res.ok) throw new Error("pick failed");
      const data = (await res.json()) as PickResponse;
      if (data.pick) seen.current = [...seen.current, data.pick.id].slice(-Math.max(1, data.total - 1));
      setResult(data.pick);
      setTotal(data.total);
      setState("idle");
      requestAnimationFrame(() => resultRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }));
    } catch {
      setState("failed");
    }
  }

  return (
    <section className="dec" aria-label="Find a place">
      <div className="dec-photo">
        <Image key={city.image} src={city.image} alt="" fill priority sizes="(max-width: 900px) 100vw, 46vw" style={{ objectFit: "cover" }} />
      </div>
      <div className="dec-main">
        {children}
        <p className="dec-line">
          Find me{" "}
          <select aria-label="What you want" value={type} onChange={(e) => { setWant(e.target.value as DiscoveryLayer); clear(); }}>
            {wants.map((w) => <option key={w.id} value={w.id}>{w.label}</option>)}
          </select>{" "}
          in{" "}
          <select aria-label="Where" value={city.id} onChange={(e) => { setChosen(e.target.value); clear(); }}>
            {cities.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </p>
        <div className="dec-buttons">
          <button type="button" className="dec-go" onClick={pick} disabled={state === "busy"}>
          {state === "busy" ? "Picking" : result ? "Pick another" : "Pick one for me"}
        </button>
        <Link href={allHref} className="dec-all">Show all {city.counts[type]}</Link>
        </div>
        {state === "failed" && <p className="dec-fail" role="alert">That didn&apos;t load. Check your connection and try again.</p>}

        <div ref={resultRef} aria-live="polite">
          {result && (
            <article className="dec-card" key={result.id}>
              <div className="dec-card-img">
                <VenueVisual photo={result.photo} photoArea={result.photoArea} accent={result.accent} layer={result.layer} name={result.name} sizes="160px" />
              </div>
              <div>
                <h2><Link href={`/venues/${result.slug}`}>{result.name}</Link></h2>
                <p>{result.type}, {result.neighborhood}</p>
                {result.photoArea && <p className="dec-card-note">Area photo: {result.photoArea}</p>}
                <OpenNow hours={result.hours} zone={result.zone} showClosed />
                <p className="dec-card-links">
                  {result.lat && result.lng && (
                    <a href={result.approxPin ? mapSearchUrl(result.name, result.neighborhood, result.city) : walkingDirectionsUrl(result.lat, result.lng, result.name, result.address, result.city)} target="_blank" rel="noopener noreferrer">{result.approxPin ? "Find on Google Maps" : "Take me there"}</a>
                  )}
                  <Link href={`/venues/${result.slug}`}>See details</Link>
                </p>
                {total > 1 && <p className="dec-card-note">Picked at random from {total}.</p>}
              </div>
            </article>
          )}
        </div>
      </div>
    </section>
  );
}
