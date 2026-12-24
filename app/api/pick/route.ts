import { NextRequest, NextResponse } from "next/server";
import { venues } from "../../data/platform";
import { isLayer } from "../../lib/layers";
import { toCardData, type VenueCardData } from "../../lib/venue-card";

export interface PickResponse {
  pick: (VenueCardData & { address?: string }) | null;
  total: number;
}

/** One random place for a city and type, skipping the ones just shown. */
export function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const type = params.get("type");
  const city = params.get("city");
  const seen = (params.get("seen") ?? "").split(",").filter(Boolean);
  if (!isLayer(type) || !city) return NextResponse.json({ error: "Choose a city and a type" }, { status: 400 });

  const pool = venues.filter((v) => v.cityId === city).filter((v) => toCardData(v).layer === type);
  const fresh = pool.filter((v) => !seen.includes(v.id));
  const from = fresh.length > 0 ? fresh : pool;
  const venue = from[Math.floor(Math.random() * from.length)];
  const body: PickResponse = {
    pick: venue ? { ...toCardData(venue), address: venue.address } : null,
    total: pool.length,
  };
  return NextResponse.json(body, { headers: { "Cache-Control": "no-store" } });
}
