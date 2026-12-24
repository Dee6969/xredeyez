import { NextRequest, NextResponse } from "next/server";

/** Links in older emails. The stop page tells them how to opt out by email. */
export function GET(req: NextRequest) {
  return NextResponse.redirect(new URL("/partners/outreach/stop", req.url));
}
