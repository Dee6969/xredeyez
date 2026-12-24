/**
 * Reads listed opening hours such as "Daily 08:00–01:00" or
 * "Mon–Fri 07:00–22:00, Sat–Sun 09:00–22:00". Anything it does not fully
 * understand returns null, so we never guess that somewhere is open.
 */
const DAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

export interface OpenRange { day: number; open: number; close: number }

export function parseHours(text?: string): OpenRange[] | null {
  if (!text) return null;
  const all = [0, 1, 2, 3, 4, 5, 6];
  if (/^(daily\s+)?(24 hours|24\/7)$/i.test(text.trim())) return all.map((day) => ({ day, open: 0, close: 1440 }));

  const ranges: OpenRange[] = [];
  for (const part of text.split(/[,;·]/)) {
    const m = part.trim().match(/^(daily|[a-z]{3})(?:\s*[–-]\s*([a-z]{3}))?\s+(\d{1,2}):(\d{2})\s*[–-]\s*(\d{1,2}):(\d{2})$/i);
    if (!m) return null;
    let days = all;
    if (m[1].toLowerCase() !== "daily") {
      const from = DAYS.indexOf(m[1].toLowerCase());
      const to = m[2] ? DAYS.indexOf(m[2].toLowerCase()) : from;
      if (from < 0 || to < 0) return null;
      days = all.slice(0, ((to - from + 7) % 7) + 1).map((step) => (from + step) % 7);
    }
    const open = Number(m[3]) * 60 + Number(m[4]);
    let close = Number(m[5]) * 60 + Number(m[6]);
    if (close <= open) close += 1440;
    days.forEach((day) => ranges.push({ day, open, close }));
  }
  return ranges;
}

const ZONES: Record<string, string> = {
  tenerife: "Atlantic/Canary",
  marbella: "Europe/Madrid",
  barcelona: "Europe/Madrid",
  thailand: "Asia/Bangkok",
  germany: "Europe/Berlin",
  "czech-republic": "Europe/Prague",
  "south-africa": "Africa/Johannesburg",
  amsterdam: "Europe/Amsterdam",
  "den-haag": "Europe/Amsterdam",
  rotterdam: "Europe/Amsterdam",
};

/** The USA and Canada guides cover several cities, so their zone comes from longitude. */
export function timeZoneFor(cityId: string, lng?: number): string | null {
  if (ZONES[cityId]) return ZONES[cityId];
  if (lng === undefined) return null;
  if (lng > -87) return "America/New_York";
  if (lng > -101) return "America/Chicago";
  if (lng > -114.9) return "America/Denver";
  return "America/Los_Angeles";
}

export interface OpenState { open: boolean; until?: string }

export function openState(hours: string | undefined, zone: string | null | undefined, now: number): OpenState | null {
  const ranges = parseHours(hours);
  if (!ranges || !zone) return null;
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: zone, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const day = DAYS.indexOf(get("weekday").toLowerCase());
  const minute = Number(get("hour")) * 60 + Number(get("minute"));
  const hit = ranges.find((r) =>
    (r.day === day && minute >= r.open && minute < r.close) ||
    (r.day === (day + 6) % 7 && minute + 1440 < r.close));
  if (!hit) return { open: false };
  if (hit.close - hit.open === 1440) return { open: true };
  const end = hit.close % 1440;
  return { open: true, until: `${String(Math.floor(end / 60)).padStart(2, "0")}:${String(end % 60).padStart(2, "0")}` };
}
