/**
 * Downloads the vetted, freely licensed venue photos listed in
 * scripts/venue-photos.json and switches them on in the site.
 *
 *   node scripts/fetch-venue-photos.mjs
 *
 * Runs one at a time with a pause, waits when Wikimedia asks it to, and can
 * be stopped and run again: it carries on where it left off.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const list = JSON.parse(readFileSync(path.join(root, "scripts/venue-photos.json"), "utf8"));
const livePath = path.join(root, "app/data/venue-photos.json");
const live = JSON.parse(readFileSync(livePath, "utf8"));
const headers = { "User-Agent": "XREDEYEZ-venue-photos/1.0 (https://www.redeyez.co.uk/contact)" };
const sleep = (s) => new Promise((done) => setTimeout(done, s * 1000));

mkdirSync(path.join(root, "public/venues/photos"), { recursive: true });
let failed = 0;

for (const [i, { id, url, ...credit }] of list.entries()) {
  const file = path.join(root, "public", credit.src);
  for (let attempt = 1; !existsSync(file) && attempt <= 5; attempt++) {
    try {
      const res = await fetch(url, { headers });
      if (res.ok && res.headers.get("content-type")?.startsWith("image/")) {
        writeFileSync(file, Buffer.from(await res.arrayBuffer()));
        await sleep(2);
      } else if (res.status === 429 || res.status >= 500) {
        const wait = Math.min(Number(res.headers.get("retry-after")) || 30, 600);
        console.log(`  Wikimedia asked us to wait ${wait} seconds`);
        await sleep(wait);
      } else {
        console.log(`  ${id}: not available (${res.status})`);
        break;
      }
    } catch (err) {
      console.log(`  ${id}: ${err.message}, trying again`);
      await sleep(5);
    }
  }
  if (existsSync(file)) {
    live[id] = credit;
    writeFileSync(livePath, `${JSON.stringify(live, null, 1)}\n`);
    console.log(`${i + 1}/${list.length} ${id}`);
  } else failed++;
}
console.log(`Done. ${list.length - failed} of ${list.length} photos ready.`);
