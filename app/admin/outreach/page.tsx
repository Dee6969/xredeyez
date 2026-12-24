import OutreachDesk, { type DeskVenue } from "../../components/OutreachDesk";
import { getVenueLayer, venues } from "../../data/platform";
import { isAdminAuthed } from "../../lib/adminAuth";
import { optedOutIds, readContacts, readSettings } from "../../lib/outreach/store";
import { venueTypeToNiche } from "../../lib/outreach/templates";

export const dynamic = "force-dynamic";

async function loadDesk() {
  try {
    const [contacts, sender] = await Promise.all([readContacts(), readSettings()]);
    return { contacts, sender, optedOut: await optedOutIds(contacts) };
  } catch (err) {
    console.error("Outreach desk failed to load:", err);
    return null;
  }
}

export default async function AdminOutreachPage() {
  if (!(await isAdminAuthed())) return null;
  const desk = await loadDesk();
  const options: DeskVenue[] = venues
    .filter((venue) => venue.type !== "Market Hub" && venue.claimStatus !== "partner")
    .map((venue) => ({
      slug: venue.slug, name: venue.name, city: venue.city,
      country: venue.country ?? "Other", niche: venueTypeToNiche(venue.type, getVenueLayer(venue)),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <>
      <header className="adm-page-head">
        <div>
          <h1>Outreach</h1>
          <p className="adm-page-sub">Write to one business at a time about the £9.99 plan. You send each email yourself.</p>
        </div>
      </header>
      {desk ? (
        <OutreachDesk initial={desk.contacts} optedOut={desk.optedOut} sender={desk.sender} venues={options} />
      ) : (
        <div className="adm-empty">
          <strong>Your list didn&apos;t load.</strong>
          <p>Storage isn&apos;t responding or isn&apos;t connected. Check that Vercel Blob is connected to this project, then reload.</p>
        </div>
      )}
    </>
  );
}
