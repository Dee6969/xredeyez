"use client";

import { useMemo, useState } from "react";
import { COUNTRIES, DAILY_LIMIT, FOLLOW_UP_DAYS, emailBlocker, type Basis } from "../lib/outreach/rules";
import type { OutreachContact } from "../lib/outreach/store";
import { NICHES, NICHE_COPY, askScript, type Niche, type Sender, type Step } from "../lib/outreach/templates";

export interface DeskVenue { slug: string; name: string; city: string; country: string; niche: Niche }
interface ReadyEmail { subject: string; body: string }

const STATUS: Record<OutreachContact["status"], { label: string; tone: string }> = {
  new: { label: "Not sent", tone: "" },
  sent: { label: "Sent", tone: " is-gold" },
  "followed-up": { label: "Followed up", tone: " is-gold" },
  replied: { label: "Replied", tone: " is-green" },
  joined: { label: "Joined", tone: " is-green" },
  declined: { label: "Said no", tone: " is-red" },
};

const EMPTY = { business: "", contactName: "", email: "", niche: "hotel" as Niche, country: "United Kingdom", venueSlug: "", basis: "company" as Basis, permissionNote: "", source: "" };
const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

async function call<T>(payload: object): Promise<T> {
  const res = await fetch("/api/admin/outreach", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  }).catch(() => null);
  if (!res) throw new Error("No connection. Try again.");
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "That didn't work. Try again.");
  return data as T;
}

export default function OutreachDesk({ initial, optedOut, sender: savedSender, venues }: {
  initial: OutreachContact[]; optedOut: string[]; sender: Sender | null; venues: DeskVenue[];
}) {
  const [contacts, setContacts] = useState(initial);
  const [stopped, setStopped] = useState(new Set(optedOut));
  const [sender, setSender] = useState<Sender | null>(savedSender);
  const [draftSender, setDraftSender] = useState<Sender>(savedSender ?? { name: "", company: "", address: "" });
  const [editSender, setEditSender] = useState(!savedSender);
  const [form, setForm] = useState(EMPTY);
  const [venueText, setVenueText] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [error, setError] = useState<{ at: string; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const byLabel = useMemo(() => new Map(venues.map((venue) => [`${venue.name}, ${venue.city}`, venue])), [venues]);
  const blocker = emailBlocker(form);
  const needsYes = form.country !== "United Kingdom" && form.country !== "USA";
  const set = (patch: Partial<typeof EMPTY>) => setForm((now) => ({ ...now, ...patch }));

  async function run(at: string, job: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try { await job(); } catch (err) { setError({ at, text: err instanceof Error ? err.message : "That didn't work." }); }
    setBusy(false);
  }
  const replace = (contact: OutreachContact) => setContacts((all) => all.map((item) => (item.id === contact.id ? contact : item)));
  const problem = (at: string) => error?.at === at && <p className="out-error" role="alert">{error.text}</p>;

  function pickVenue(value: string) {
    setVenueText(value);
    const venue = byLabel.get(value);
    if (!venue) return set({ venueSlug: "" });
    const country = (COUNTRIES as readonly string[]).includes(venue.country) ? venue.country : "Other";
    set({ venueSlug: venue.slug, business: venue.name, niche: venue.niche, country, basis: country === "USA" || country === "United Kingdom" ? "company" : "permission" });
  }

  return (
    <>
      <section className="adm-panel">
        <div className="adm-panel-head">
          <h2>Your details</h2>
          {sender && !editSender && <button type="button" className="adm-btn-secondary" onClick={() => setEditSender(true)}>Change</button>}
        </div>
        {sender && !editSender ? (
          <p className="out-text">{sender.name}, {sender.company}, {sender.address}</p>
        ) : (
          <form className="out-form" onSubmit={(event) => { event.preventDefault(); run("sender", async () => {
            const { sender: next } = await call<{ sender: Sender }>({ action: "settings", ...draftSender });
            setSender(next); setEditSender(false);
          }); }}>
            <p className="out-text out-wide">Every email shows who you are and a postal address. The law requires it.</p>
            <label>Your name<input required value={draftSender.name} onChange={(e) => setDraftSender({ ...draftSender, name: e.target.value })} autoComplete="name" /></label>
            <label>Registered company name<input required value={draftSender.company} onChange={(e) => setDraftSender({ ...draftSender, company: e.target.value })} autoComplete="organization" /></label>
            <label className="out-wide">Full postal address<input required value={draftSender.address} onChange={(e) => setDraftSender({ ...draftSender, address: e.target.value })} autoComplete="street-address" /></label>
            {problem("sender")}
            <button className="adm-btn-primary out-go" disabled={busy}>Save details</button>
          </form>
        )}
      </section>

      <section className="adm-panel">
        <div className="adm-panel-head"><h2>Add a business</h2></div>
        <form className="out-form" onSubmit={(event) => { event.preventDefault(); run("add", async () => {
          const { contact } = await call<{ contact: OutreachContact }>({ action: "add", ...form });
          setContacts((all) => [contact, ...all]); setForm(EMPTY); setVenueText(""); setOpen(contact.id);
        }); }}>
          <label className="out-wide">Is it already listed on XRED EYEZ?
            <input list="out-venues" value={venueText} onChange={(e) => pickVenue(e.target.value)} placeholder="Start typing a name, or leave empty" />
            <datalist id="out-venues">{venues.map((venue) => <option key={venue.slug} value={`${venue.name}, ${venue.city}`} />)}</datalist>
          </label>
          <label>Business name<input required value={form.business} onChange={(e) => set({ business: e.target.value })} /></label>
          <label>Kind of business
            <select value={form.niche} onChange={(e) => set({ niche: e.target.value as Niche })}>{NICHES.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select>
          </label>
          <label>Country
            <select value={form.country} onChange={(e) => set({ country: e.target.value, basis: e.target.value === "USA" || e.target.value === "United Kingdom" ? form.basis : "permission" })}>{COUNTRIES.map((item) => <option key={item}>{item}</option>)}</select>
          </label>
          <label>Contact&apos;s first name, if you know it<input value={form.contactName} onChange={(e) => set({ contactName: e.target.value })} /></label>

          <fieldset className="out-wide">
            <legend>Why is it OK to email them?</legend>
            {!needsYes && (
              <label className="out-radio"><input type="radio" name="basis" checked={form.basis === "company"} onChange={() => set({ basis: "company" })} />
                {form.country === "USA" ? "It's a business in the USA" : "It's a UK limited company or LLP, not a sole trader"}</label>
            )}
            <label className="out-radio"><input type="radio" name="basis" checked={form.basis === "permission"} onChange={() => set({ basis: "permission" })} />They said yes to an email</label>
            {form.basis === "permission" && (
              <>
                {needsYes && <p className="out-text">In this country, ask first by phone or in person. You could say:</p>}
                <blockquote className="out-script">{askScript(form.business || "your business", Boolean(form.venueSlug), sender?.name)}</blockquote>
                <label>Who said yes, when and how<input value={form.permissionNote} onChange={(e) => set({ permissionNote: e.target.value })} placeholder="Anna, by phone, 4 January" /></label>
              </>
            )}
          </fieldset>

          <label>Their business email<input required type="email" value={form.email} onChange={(e) => set({ email: e.target.value })} /></label>
          <label>Where you got the address<input required value={form.source} onChange={(e) => set({ source: e.target.value })} placeholder="Contact page on their website" /></label>
          {blocker && form.business && form.email && <p className="out-text out-wide">{blocker}</p>}
          {problem("add")}
          <button className="adm-btn-primary out-go" disabled={busy}>Add business</button>
        </form>
      </section>

      <section className="adm-panel">
        <div className="adm-panel-head"><h2>Businesses</h2><span className="adm-panel-note">Up to {DAILY_LIMIT} emails a day</span></div>
        {contacts.length === 0 ? <p className="out-text">Nobody here yet. Add the first business above.</p> : (
          <ul className="out-list">
            {contacts.map((contact) => (
              <li key={contact.id}>
                <button type="button" className="out-row" aria-expanded={open === contact.id} onClick={() => setOpen(open === contact.id ? null : contact.id)}>
                  <span><strong>{contact.business}</strong><small>{NICHES.find((item) => item.id === contact.niche)?.label}, {contact.country}</small></span>
                  <span className={`adm-pill${stopped.has(contact.id) ? " is-red" : STATUS[contact.status].tone}`}>{stopped.has(contact.id) ? "Do not email" : STATUS[contact.status].label}</span>
                </button>
                {open === contact.id && (
                  <Composer contact={contact} stopped={stopped.has(contact.id)} ready={Boolean(sender)} busy={busy}
                    error={problem(contact.id)}
                    onPrepare={async (step, personal) => {
                      let email: ReadyEmail | null = null;
                      await run(contact.id, async () => {
                        const data = await call<{ contact: OutreachContact; email: ReadyEmail }>({ action: "prepare", id: contact.id, step, personal });
                        replace(data.contact); email = data.email;
                      });
                      return email;
                    }}
                    onSent={() => run(contact.id, async () => replace((await call<{ contact: OutreachContact }>({ action: "sent", id: contact.id })).contact))}
                    onStatus={(status) => run(contact.id, async () => {
                      const data = await call<{ contact: OutreachContact; optedOut: boolean }>({ action: "status", id: contact.id, status });
                      replace(data.contact);
                      if (data.optedOut) setStopped((now) => new Set(now).add(contact.id));
                    })}
                    onRemove={() => { if (window.confirm(`Delete ${contact.business} from this list?`)) run(contact.id, async () => {
                      await call({ action: "remove", id: contact.id });
                      setContacts((all) => all.filter((item) => item.id !== contact.id));
                    }); }}
                  />
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

function Composer({ contact, stopped, ready, busy, error, onPrepare, onSent, onStatus, onRemove }: {
  contact: OutreachContact; stopped: boolean; ready: boolean; busy: boolean; error: React.ReactNode;
  onPrepare: (step: Step, personal: string) => Promise<ReadyEmail | null>;
  onSent: () => void; onStatus: (status: "replied" | "joined" | "declined") => void; onRemove: () => void;
}) {
  const [personal, setPersonal] = useState(contact.personal);
  const [email, setEmail] = useState<ReadyEmail | null>(null);
  const [copied, setCopied] = useState("");
  const [now] = useState(() => Date.now());
  const step: Step | null = stopped ? null : contact.status === "new" ? "first" : contact.status === "sent" ? "follow-up" : null;
  const due = contact.firstSentAt ? new Date(contact.firstSentAt).getTime() + FOLLOW_UP_DAYS * 86_400_000 : 0;
  const waiting = step === "follow-up" && now < due;

  const copy = async (what: string, text: string) => {
    try { await navigator.clipboard.writeText(text); setCopied(what); } catch { setCopied(""); }
  };

  return (
    <div className="out-body">
      <p className="out-text">
        {contact.email} (from: {contact.source}).
        {contact.permissionNote && ` Permission: ${contact.permissionNote}.`}
        {contact.firstSentAt && ` First email ${day(contact.firstSentAt)}.`}
        {contact.followUpSentAt && ` Follow-up ${day(contact.followUpSentAt)}.`}
      </p>
      {stopped && <p className="out-text">This address won&apos;t be emailed again, even if you delete and re-add it.</p>}
      {waiting && <p className="out-text">You can send one follow-up from {day(new Date(due).toISOString())}.</p>}

      {step && !waiting && !email && (
        <>
          <p className="out-text"><strong>Tip:</strong> {NICHE_COPY[contact.niche].tip}</p>
          {step === "first" && (
            <label className="out-field">Your opening, written just for them
              <textarea rows={3} value={personal} onChange={(e) => setPersonal(e.target.value)} placeholder="What do you know or like about this place? Only write what's true." />
            </label>
          )}
          {!ready && <p className="out-text">Save your details at the top first.</p>}
          <button type="button" className="adm-btn-primary" disabled={busy || !ready} onClick={async () => setEmail(await onPrepare(step, personal))}>
            {step === "first" ? "Write the email" : "Write the follow-up"}
          </button>
        </>
      )}

      {email && step && (
        <>
          <p className="out-subject"><strong>Subject:</strong> {email.subject}</p>
          <div className="out-email">{email.body}</div>
          <div className="adm-quick-row">
            <a className="adm-btn-primary out-link" href={`mailto:${encodeURIComponent(contact.email)}?subject=${encodeURIComponent(email.subject)}&body=${encodeURIComponent(email.body.replace(/\n/g, "\r\n"))}`}>Open in my email app</a>
            <button type="button" className="adm-btn-secondary" onClick={() => copy("subject", email.subject)}>{copied === "subject" ? "Copied" : "Copy subject"}</button>
            <button type="button" className="adm-btn-secondary" onClick={() => copy("body", email.body)}>{copied === "body" ? "Copied" : "Copy email"}</button>
            {step === "first" && <button type="button" className="adm-btn-secondary" onClick={() => setEmail(null)}>Edit opening</button>}
          </div>
          <p className="out-text">Read it, change anything you like, and press send in your own email app. Then come back and tick it off.</p>
          <button type="button" className="adm-btn-secondary" disabled={busy} onClick={() => { onSent(); setEmail(null); }}>I&apos;ve sent it</button>
        </>
      )}
      {error}

      <div className="adm-quick-row out-foot">
        {!stopped && contact.status !== "new" && contact.status !== "joined" && (
          <>
            {contact.status !== "replied" && <button type="button" className="adm-btn-secondary" disabled={busy} onClick={() => onStatus("replied")}>They replied</button>}
            <button type="button" className="adm-btn-secondary" disabled={busy} onClick={() => onStatus("joined")}>They joined</button>
          </>
        )}
        {!stopped && <button type="button" className="adm-btn-secondary" disabled={busy} onClick={() => onStatus("declined")}>They said no</button>}
        <button type="button" className="adm-btn-secondary" disabled={busy} onClick={onRemove}>Delete</button>
      </div>
    </div>
  );
}
