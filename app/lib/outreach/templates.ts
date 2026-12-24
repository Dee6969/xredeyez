import { PLANS, planPrice } from "../plans";

/**
 * Outreach email templates, one set per kind of business.
 * Only promise what the plan in lib/plans.ts includes. No reach figures, no
 * "limited slots", nothing about results: we can't back any of that up.
 */
export const NICHES = [
  { id: "coffeeshop", label: "Coffeeshop" },
  { id: "social-club", label: "Cannabis social club" },
  { id: "dispensary", label: "Dispensary or cannabis shop" },
  { id: "hotel", label: "Hotel or place to stay" },
  { id: "restaurant", label: "Restaurant, café or bar" },
  { id: "clinic", label: "Medical cannabis clinic" },
  { id: "experience", label: "Tour, museum or event" },
] as const;

export type Niche = (typeof NICHES)[number]["id"];
export type Step = "first" | "follow-up";

interface NicheCopy {
  subject: string;
  /** Why it matters to this kind of business. */
  why: string;
  question: string;
  /** Shown to the sender, never sent. */
  tip: string;
}

export const NICHE_COPY: Record<Niche, NicheCopy> = {
  coffeeshop: {
    subject: "Your page on XRED EYEZ, {business}",
    why: "Visitors often turn up unsure about the basics: when you're open, what ID they need, what the house rules are. A page lets you explain that in your own words. I know coffeeshops can't advertise, so it can stay strictly factual.",
    question: "Is there anything on your page you'd like me to correct?",
    tip: "Dutch coffeeshops aren't allowed to advertise. Offer accurate information, not promotion, and let them decide if a paid page suits their licence.",
  },
  "social-club": {
    subject: "How {business} is described on XRED EYEZ",
    why: "Travellers often don't know that clubs are private, or how membership works. A page can set that out in your own words, so nobody arrives expecting a walk-in shop. It's there as information, not as an invitation.",
    question: "Would you like to check how your club is described?",
    tip: "Spanish clubs are private associations and shouldn't be promoted to tourists. If a club asks not to be listed, take the page down.",
  },
  dispensary: {
    subject: "{business} on XRED EYEZ",
    why: "People planning a trip want to know what a shop is like before they go: where it is, when it's open, what ID to bring. A branded page lets you show them the store the way you'd want it shown.",
    question: "Shall I put a draft page together so you can see it first?",
    tip: "Cannabis advertising rules differ by US state. Keep to the shop itself, not products, prices or effects.",
  },
  hotel: {
    subject: "{business} in our travel guide",
    why: "Our readers are choosing where to stay as well as what to see. Your page can show the rooms at their best, link straight to your own booking page and make your smoking policy clear, whatever it is.",
    question: "Would you like to see a draft with your own photos?",
    tip: "Some hotels won't want to appear on a cannabis site at all. If they say so, remove the listing.",
  },
  restaurant: {
    subject: "{business} in our travel guide",
    why: "Every trip needs somewhere good to eat. Your page can show the room and the food, link to your menu and your own booking page, and keep your opening hours right.",
    question: "Would you like to see a draft with your own photos?",
    tip: "Mention a dish or detail you really know about. If you haven't been, say what caught your eye.",
  },
  clinic: {
    subject: "Checking the details for {business} on XRED EYEZ",
    why: "Our medical section compares private cannabis clinics in the UK. I'd like your fees and details to be right, and corrections are always free. Paying for a page never changes how a clinic is compared.",
    question: "Could you tell me if anything we show is out of date?",
    tip: "Never mention treatment results or products. Prescription medicines can't be advertised to the public in the UK.",
  },
  experience: {
    subject: "{business} in our travel guide",
    why: "Our readers want things to do as well as places to stay. Your page can show what a visit is like, link to your own tickets and keep your times up to date.",
    question: "Would you like to see a draft with your own photos?",
    tip: "Say which city guide they appear in, and why they fit.",
  },
};

export interface Sender { name: string; company: string; address: string }

export interface MessageInput {
  niche: Niche;
  step: Step;
  business: string;
  contactName?: string;
  /** The line only this business could receive. */
  personal: string;
  venueUrl?: string;
  venueSlug?: string;
  sender: Sender;
  stopUrl: string;
  firstSentAt?: string;
}

const SITE = "https://www.redeyez.co.uk";

export function buildEmail(input: MessageInput): { subject: string; body: string } {
  const copy = NICHE_COPY[input.niche];
  const plan = PLANS.find((item) => item.id === "launch")!;
  const subject = copy.subject.replace("{business}", input.business);
  const claimUrl = `${SITE}/partners/claim?${input.venueSlug ? `venue=${input.venueSlug}&` : ""}package=launch`;
  const hello = `Hello${input.contactName ? ` ${input.contactName}` : ""},`;
  const footer = [
    input.sender.name,
    `XRED EYEZ, ${input.sender.company}`,
    input.sender.address.replace(/\s*\n\s*/g, ", "),
    "",
    `This is a marketing email. If you'd rather not hear from me again, reply "no thanks" or use this link: ${input.stopUrl}`,
  ];

  const isClinic = input.niche === "clinic";
  const intro = input.venueUrl
    ? `${input.business} already has a free page: ${input.venueUrl}`
    : isClinic
      ? `Our clinic comparison is here: ${SITE}/medical/clinics`
      : `I'd like to add ${input.business} to it.`;
  // Asking about "your page" only makes sense once there is one.
  const question = input.venueUrl || isClinic ? copy.question : "Shall I put a draft page together so you can see it first?";

  if (input.step === "follow-up") {
    const date = input.firstSentAt
      ? new Date(input.firstSentAt).toLocaleDateString("en-GB", { day: "numeric", month: "long" })
      : undefined;
    return {
      subject: `Following up: ${subject}`,
      body: [
        hello, "",
        `I wrote${date ? ` on ${date}` : " recently"} about a page for ${input.business} on XRED EYEZ. This is the only follow-up I'll send.`, "",
        `If you'd like your own branded page, it's ${planPrice("launch")} a month and you can cancel at any time: ${claimUrl}`, "",
        "If you only want a detail corrected, tell me what's wrong and I'll fix it for free.", "",
        ...footer,
      ].join("\n"),
    };
  }

  return {
    subject,
    body: [
      hello, "",
      input.personal.trim(), "",
      `I run XRED EYEZ, a guide for people planning cannabis-friendly trips. ${intro}`, "",
      copy.why, "",
      `The paid version is ${planPrice("launch")} a month: ${plan.short.charAt(0).toLowerCase()}${plan.short.slice(1)} There's no setup fee and you can cancel at any time.`, "",
      `See an example: ${SITE}/premium`,
      `Set yours up: ${claimUrl}`, "",
      question, "",
      ...footer,
    ].join("\n"),
  };
}

/** What to say on the phone or in person to ask for permission to email. */
export function askScript(business: string, listed: boolean, senderName?: string): string {
  return `Hi, it's ${senderName || "[your name]"} from XRED EYEZ. We're a guide for people planning cannabis-friendly trips${listed ? `, and ${business} already has a free page with us` : ""}. Could I email you how your page would look and what it costs? Which address is best, and who should I say agreed to it?`;
}

export function venueTypeToNiche(type: string, layer: string): Niche {
  const t = type.toLowerCase();
  if (t.includes("coffeeshop")) return "coffeeshop";
  if (t.includes("social") && t.includes("club")) return "social-club";
  if (t.includes("medical")) return "clinic";
  if (layer === "cannabis") return "dispensary";
  if (layer === "stay") return "hotel";
  if (layer === "eat") return "restaurant";
  return "experience";
}
