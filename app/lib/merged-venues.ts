/**
 * Listings that were duplicates, and the listing each was merged into (by id).
 * Old links redirect (next.config.ts) and saved places carry over.
 */
export const MERGED_VENUES: Record<string, string> = {
  "hoxton-amsterdam": "the-hoxton-amsterdam",
  "marbella-club-marbella": "marbella-club-hotel",
  "augustine-hotel-prague": "augustine-prague",
  "la-degustation-boheme-prague": "la-degustation-prague",
  "the-silo-hotel-cape-town": "the-silo-cape-town",
  "alo-restaurant-toronto": "alo-toronto",
  "fairmont-pacific-rim-vancouver": "fairmont-pacific-rim",
};

/** Swaps merged venues in a saved list ("venue:id" keys) for the listing they now live in. */
export function mergeSavedKeys(keys: string[]): string[] {
  return [...new Set(keys.map((key) => {
    const merged = key.startsWith("venue:") ? MERGED_VENUES[key.slice(6)] : undefined;
    return merged ? `venue:${merged}` : key;
  }))];
}
