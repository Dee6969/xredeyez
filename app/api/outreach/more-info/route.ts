import { NextRequest, NextResponse } from "next/server";

/** Links in older emails. Opening one shows the plan and no longer triggers more email. */
export function GET(req: NextRequest) {
  return NextResponse.redirect(new URL("/partners/outreach/info", req.url));
}
