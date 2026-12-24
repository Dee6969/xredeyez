import { NextRequest, NextResponse } from "next/server";
import getStripe from "@/app/lib/stripe";
import { OUTREACH_PRICE } from "@/app/lib/outreach/price";
import { getContact } from "@/app/lib/outreach/store";

const BASE_URL = process.env.BASE_URL ?? "https://www.redeyez.co.uk";

export async function GET(req: NextRequest) {
  const contactId = req.nextUrl.searchParams.get("contact");
  const contact = contactId ? await getContact(contactId) : null;

  // A partner ready to pay should never meet a blank error page: if Stripe is
  // not reachable or not set up, send them to the enquiry form and log why.
  const fallback = (reason: string) => NextResponse.redirect(`${BASE_URL}/partners/claim?checkout=${reason}`);
  if (!process.env.STRIPE_SECRET_KEY) {
    console.error("Outreach checkout: STRIPE_SECRET_KEY is not set");
    return fallback("not-configured");
  }

  try {
    const session = await getStripe().checkout.sessions.create({
      mode: "subscription",
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "gbp",
            unit_amount: OUTREACH_PRICE.pence,
            recurring: { interval: "month" },
            product_data: { name: "XRED EYEZ Launch Partner listing" },
          },
        },
      ],
      success_url: `${BASE_URL}/partners/outreach/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${BASE_URL}/partners/claim`,
      ...(contact
        ? {
            customer_email: contact.email,
            metadata: {
              contactId: contact.id,
              venueName: contact.venueName ?? "",
              sector: contact.sector,
            },
          }
        : {}),
    });

    if (!session.url) {
      return fallback("stripe-error");
    }
    return NextResponse.redirect(session.url);
  } catch (err) {
    console.error("Outreach checkout failed:", err);
    return fallback("stripe-error");
  }
}
