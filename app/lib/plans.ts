/** The paid listing plans. One place for names and prices, used by the list and claim pages. */
export const PLANS = [
  { id: "launch", name: "Launch Partner", price: "£9.99", short: "Your own branded page, with your photos, links and a partner badge." },
  { id: "featured", name: "Featured Partner", price: "£49.99", short: "Launch, plus a place at the top of your city guide and map." },
  { id: "premium", name: "Premium Partner", price: "£99.99", short: "Featured, plus tracked booking links and a monthly report." },
] as const;

export type PlanId = (typeof PLANS)[number]["id"];

export function planPrice(id: PlanId): string {
  return PLANS.find((plan) => plan.id === id)!.price;
}
