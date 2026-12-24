/**
 * Who may be emailed. Deliberately cautious: outside the UK (companies) and
 * the USA, the business has to say yes first. Not legal advice.
 */
export const COUNTRIES = ["United Kingdom", "USA", "Netherlands", "Spain", "Germany", "Czech Republic", "Thailand", "South Africa", "Canada", "Other"] as const;
export type Country = (typeof COUNTRIES)[number];

export type Basis = "company" | "permission";

export const DAILY_LIMIT = 10;
export const FOLLOW_UP_DAYS = 7;

export interface RuleInput { country: string; basis: Basis; permissionNote?: string }

/** Returns the reason an email can't go out, or null when it can. */
export function emailBlocker({ country, basis, permissionNote }: RuleInput): string | null {
  if (basis === "permission") {
    return (permissionNote ?? "").trim().length >= 10
      ? null
      : "Write down who said yes, when and how, for example \"Anna, by phone, 4 January\".";
  }
  if (country === "United Kingdom" || country === "USA") return null;
  return `Businesses in ${country === "Other" ? "this country" : `the country you picked (${country})`} need to say yes before you email them. Call or visit first, then record their yes.`;
}
