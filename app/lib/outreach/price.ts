/**
 * The partner price from the outreach emails. The setup page shows it and
 * Stripe checkout charges it, so the two can never disagree.
 */
export const OUTREACH_PRICE = {
  pence: 999,
  display: "£9.99",
} as const;
