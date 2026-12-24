import { NextRequest, NextResponse } from "next/server";
import { optOutByLink } from "@/app/lib/outreach/store";

/** Opt-out needs a button press (POST), because mail scanners open every link. */
export async function POST(req: NextRequest) {
  const { id } = (await req.json().catch(() => ({}))) as { id?: unknown };
  try {
    const done = typeof id === "string" && (await optOutByLink(id));
    return NextResponse.json({ done }, { status: done ? 200 : 404 });
  } catch (err) {
    console.error("Outreach opt-out failed:", err);
    return NextResponse.json({ done: false }, { status: 502 });
  }
}
