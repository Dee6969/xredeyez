import { createHash, randomBytes } from "node:crypto";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { del, get, list, put } from "@vercel/blob";
import type { Basis } from "./rules";
import type { Niche, Sender } from "./templates";

/**
 * Outreach records: one private blob per contact, plus separate opt-out
 * records that outlive the contact. Read errors are thrown, not hidden, so an
 * opt-out that can't be checked blocks the email instead of letting it through.
 */
export type OutreachStatus = "new" | "sent" | "followed-up" | "replied" | "joined" | "declined";

export interface OutreachContact {
  id: string;
  business: string;
  contactName?: string;
  email: string;
  niche: Niche;
  country: string;
  venueSlug?: string;
  basis: Basis;
  permissionNote?: string;
  source: string;
  personal: string;
  status: OutreachStatus;
  createdAt: string;
  firstPreparedAt?: string;
  firstSentAt?: string;
  followUpPreparedAt?: string;
  followUpSentAt?: string;
}

const CONTACTS = "outreach/contact/";
const OPT_OUTS = "outreach/optout/";
const STOP_LINKS = "outreach/stop/";
const SETTINGS = "outreach/settings.json";

/** Local folder instead of Vercel Blob, for testing on a machine without the token. */
const LOCAL = process.env.OUTREACH_LOCAL_DIR;
const localFile = (key: string) => path.join(/* turbopackIgnore: true */ LOCAL!, key.replaceAll("/", "__"));

async function save(key: string, data: unknown): Promise<void> {
  const text = JSON.stringify(data);
  if (LOCAL) {
    await mkdir(LOCAL, { recursive: true });
    return writeFile(localFile(key), text);
  }
  await put(key, text, { access: "private", addRandomSuffix: false, allowOverwrite: true, contentType: "application/json" });
}

async function keys(prefix: string): Promise<string[]> {
  if (LOCAL) {
    const files = await readdir(LOCAL).catch(() => [] as string[]);
    return files.map((file) => file.replaceAll("__", "/")).filter((key) => key.startsWith(prefix));
  }
  const found: string[] = [];
  let cursor: string | undefined;
  do {
    const page = await list({ prefix, cursor });
    found.push(...page.blobs.map((blob) => blob.pathname));
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return found;
}

async function load<T>(key: string): Promise<T | null> {
  if (!(await keys(key)).includes(key)) return null;
  if (LOCAL) return JSON.parse(await readFile(localFile(key), "utf8")) as T;
  const result = await get(key, { access: "private", useCache: false });
  if (!result || result.statusCode !== 200) throw new Error(`Could not read ${key}`);
  return JSON.parse(await new Response(result.stream).text()) as T;
}

const emailHash = (email: string) => createHash("sha256").update(email.trim().toLowerCase()).digest("hex");
const validId = (id: string) => /^[a-f0-9]{32}$/.test(id);

export const newId = () => randomBytes(16).toString("hex");

export async function readContacts(): Promise<OutreachContact[]> {
  const found = await Promise.all((await keys(CONTACTS)).map((key) => load<OutreachContact>(key)));
  return found.filter((item): item is OutreachContact => item !== null).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getContact(id: string): Promise<OutreachContact | null> {
  return validId(id) ? load<OutreachContact>(`${CONTACTS}${id}.json`) : null;
}

export const saveContact = (contact: OutreachContact) => save(`${CONTACTS}${contact.id}.json`, contact);

export async function removeContact(id: string): Promise<void> {
  if (!validId(id)) return;
  const key = `${CONTACTS}${id}.json`;
  if (LOCAL) return rm(localFile(key), { force: true });
  await del(key);
}

export const readSettings = () => load<Sender>(SETTINGS);
export const saveSettings = (sender: Sender) => save(SETTINGS, sender);

/** Remembers which address a stop link belongs to, even after the contact is deleted. */
export const saveStopLink = (id: string, email: string) => save(`${STOP_LINKS}${id}.json`, { hash: emailHash(email) });

export async function optOutEmail(email: string): Promise<void> {
  await save(`${OPT_OUTS}${emailHash(email)}.json`, { at: new Date().toISOString() });
}

export async function optOutByLink(id: string): Promise<boolean> {
  const link = validId(id) ? await load<{ hash: string }>(`${STOP_LINKS}${id}.json`) : null;
  if (!link) return false;
  await save(`${OPT_OUTS}${link.hash}.json`, { at: new Date().toISOString() });
  return true;
}

export async function isOptedOut(email: string): Promise<boolean> {
  return (await keys(`${OPT_OUTS}${emailHash(email)}.json`)).length > 0;
}

export async function optedOutIds(contacts: OutreachContact[]): Promise<string[]> {
  const all = new Set(await keys(OPT_OUTS));
  return contacts.filter((item) => all.has(`${OPT_OUTS}${emailHash(item.email)}.json`)).map((item) => item.id);
}
