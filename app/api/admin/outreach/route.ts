import { NextRequest, NextResponse } from "next/server";
import { getVenue } from "@/app/data/platform";
import { isAdminAuthed } from "@/app/lib/adminAuth";
import { COUNTRIES, DAILY_LIMIT, FOLLOW_UP_DAYS, emailBlocker } from "@/app/lib/outreach/rules";
import {
  getContact, isOptedOut, newId, optOutEmail, readContacts, readSettings, removeContact, saveContact, saveSettings, saveStopLink,
  type OutreachContact, type OutreachStatus,
} from "@/app/lib/outreach/store";
import { NICHES, buildEmail, type Niche, type Step } from "@/app/lib/outreach/templates";

/**
 * Actions behind /admin/outreach. Nothing here sends email: "prepare" checks
 * the rules and returns the text, and the owner sends it from his own mailbox.
 */
const DAY = 24 * 60 * 60 * 1000;
const text = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");
const oneLine = (value: unknown, max: number) => text(value, max).replace(/\s+/g, " ");
const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });
const same = (value: string) => value.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthed())) return fail("Please log in again.", 401);
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return fail("Invalid request");

  try {
    if (body.action === "settings") {
      const sender = { name: oneLine(body.name, 80), company: oneLine(body.company, 120), address: oneLine(body.address, 300) };
      if (!sender.name || !sender.company || sender.address.length < 10) return fail("Fill in your name, company and full postal address.");
      await saveSettings(sender);
      return NextResponse.json({ sender });
    }

    if (body.action === "add") {
      const venue = body.venueSlug ? getVenue(text(body.venueSlug, 120)) : undefined;
      const contact: OutreachContact = {
        id: newId(),
        business: oneLine(body.business, 120),
        contactName: oneLine(body.contactName, 80) || undefined,
        email: text(body.email, 254).toLowerCase(),
        niche: body.niche as Niche,
        country: text(body.country, 40),
        venueSlug: venue?.slug,
        basis: body.basis === "permission" ? "permission" : "company",
        permissionNote: oneLine(body.permissionNote, 300) || undefined,
        source: oneLine(body.source, 200),
        personal: "",
        status: "new",
        createdAt: new Date().toISOString(),
      };
      if (!contact.business) return fail("Add the business name.");
      if (!/^[^\s@,;<>?&]+@[^\s@,;<>?&]+\.[^\s@,;<>?&]+$/.test(contact.email)) return fail("Add one valid email address.");
      if (!NICHES.some((item) => item.id === contact.niche)) return fail("Choose the kind of business.");
      if (!(COUNTRIES as readonly string[]).includes(contact.country)) return fail("Choose the country.");
      if (contact.source.length < 4) return fail("Say where you got this email address.");
      const blocker = emailBlocker(contact);
      if (blocker) return fail(blocker);
      if (await isOptedOut(contact.email)) return fail("This address asked not to be emailed.", 409);
      if ((await readContacts()).some((item) => item.email === contact.email)) return fail("This address is already on your list.", 409);
      await saveContact(contact);
      return NextResponse.json({ contact });
    }

    const contact = await getContact(text(body.id, 40));
    if (!contact) return fail("That contact no longer exists.", 404);

    if (body.action === "prepare") {
      const step: Step = body.step === "follow-up" ? "follow-up" : "first";
      const sender = await readSettings();
      if (!sender) return fail("Add your details first.");
      const blocker = emailBlocker(contact);
      if (blocker) return fail(blocker);
      if (await isOptedOut(contact.email)) return fail("This address asked not to be emailed.", 409);

      const others = (await readContacts()).filter((item) => item.id !== contact.id);
      const now = Date.now();
      if (step === "first") {
        if (contact.status !== "new") return fail("The first email has already gone.", 409);
        contact.personal = oneLine(body.personal, 400);
        if (contact.personal.length < 30) return fail("Write a sentence or two that is only true of this business.");
        if (others.some((item) => item.personal && same(item.personal) === same(contact.personal))) {
          return fail("You've used that opening for another business. Write one just for this one.");
        }
      } else {
        if (contact.status !== "sent" || !contact.firstSentAt) return fail("There's no follow-up to send here.", 409);
        const due = new Date(contact.firstSentAt).getTime() + FOLLOW_UP_DAYS * DAY;
        if (now < due) return fail(`Wait until ${new Date(due).toLocaleDateString("en-GB", { day: "numeric", month: "long" })} before following up.`);
      }

      const recent = (iso?: string) => Boolean(iso && now - new Date(iso).getTime() < DAY);
      const used = others.reduce((sum, item) => sum + Number(recent(item.firstPreparedAt)) + Number(recent(item.followUpPreparedAt)), 0);
      if (used >= DAILY_LIMIT) return fail(`That's ${DAILY_LIMIT} emails in 24 hours. Carry on tomorrow.`, 429);

      if (step === "first") contact.firstPreparedAt = new Date().toISOString();
      else contact.followUpPreparedAt = new Date().toISOString();
      await saveStopLink(contact.id, contact.email);
      await saveContact(contact);
      const venue = contact.venueSlug ? getVenue(contact.venueSlug) : undefined;
      const email = buildEmail({
        ...contact, step, sender,
        venueUrl: venue && `https://www.redeyez.co.uk/venues/${venue.slug}`,
        venueSlug: venue?.slug,
        stopUrl: `https://www.redeyez.co.uk/partners/outreach/stop?c=${contact.id}`,
      });
      return NextResponse.json({ contact, email });
    }

    if (body.action === "sent") {
      const now = new Date().toISOString();
      if (contact.status === "new" && contact.firstPreparedAt) Object.assign(contact, { status: "sent", firstSentAt: now });
      else if (contact.status === "sent" && contact.followUpPreparedAt) Object.assign(contact, { status: "followed-up", followUpSentAt: now });
      else return fail("Get the email ready first.", 409);
      await saveContact(contact);
      return NextResponse.json({ contact });
    }

    if (body.action === "status") {
      const status = body.status as OutreachStatus;
      if (!["replied", "joined", "declined"].includes(status)) return fail("Unknown status");
      if (status === "declined") await optOutEmail(contact.email);
      contact.status = status;
      await saveContact(contact);
      return NextResponse.json({ contact, optedOut: status === "declined" });
    }

    if (body.action === "remove") {
      await removeContact(contact.id);
      return NextResponse.json({ removed: contact.id });
    }
    return fail("Unknown action");
  } catch (err) {
    console.error("Outreach desk:", err);
    return fail("Storage didn't respond, so nothing was changed. Try again in a minute.", 502);
  }
}
