"use client";
import { openState } from "../lib/hours";
import { useNow } from "../lib/use-now";

/** "Open now, until 01:00" from the listed hours. Renders nothing if the hours are unclear. */
export default function OpenNow({ hours, zone, showClosed = false }: { hours?: string; zone: string | null; showClosed?: boolean }) {
  const now = useNow();
  if (now === null) return null;
  const state = openState(hours, zone, now);
  if (!state || (!state.open && !showClosed)) return null;
  return (
    <span className={`open-now${state.open ? "" : " is-closed"}`}>
      {state.open ? (state.until ? `Open now, until ${state.until}` : "Open 24 hours") : "Closed now"}
    </span>
  );
}
