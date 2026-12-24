"use client";
import Link from "next/link";
import { useState } from "react";
import { trackEvent } from "../lib/analytics";
import { PLANS } from "../lib/plans";

type VenueOption = { name: string; slug: string };

interface PartnerClaimFormProps {
  groups: { city: string; venues: VenueOption[] }[];
  currentVenue?: VenueOption;
  packageId?: string;
}

type FormState = "idle" | "sending" | "sent" | "error";

export default function PartnerClaimForm({ groups, currentVenue, packageId }: PartnerClaimFormProps) {
  const [state, setState] = useState<FormState>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === "sending") return;

    const form = event.currentTarget;
    const data = new FormData(form);
    const payload = {
      venue: String(data.get("venue") || ""),
      businessName: String(data.get("businessName") || ""),
      contactName: String(data.get("contactName") || ""),
      email: String(data.get("email") || ""),
      phone: String(data.get("phone") || ""),
      message: String(data.get("message") || ""),
      packageId: String(data.get("plan") || ""),
      sourcePage: typeof window !== "undefined" ? window.location.pathname + window.location.search : "",
    };

    setState("sending");
    setErrorMessage("");

    try {
      const res = await fetch("/api/partners/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error || "Something went wrong. Please try again.");
      }
      trackEvent("enquiry_submit", {
        hasVenue: Boolean(payload.venue),
        package: payload.packageId || "none",
      });
      setState("sent");
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setState("error");
    }
  }

  // Picking a listing fills in the business name, unless they have typed their own.
  function handleVenueChange(event: React.ChangeEvent<HTMLSelectElement>) {
    const { selectedOptions, value, form } = event.currentTarget;
    const nameField = form?.elements.namedItem("businessName");
    if (nameField instanceof HTMLInputElement && (!nameField.value || nameField.dataset.filled === nameField.value)) {
      nameField.value = value ? selectedOptions[0].text : "";
      nameField.dataset.filled = nameField.value;
    }
  }

  if (state === "sent") {
    return (
      <div className="claim-form" role="status">
        <h2>Thanks, we&apos;ve got it.</h2>
        <p>We&apos;ll reply by email, usually within two working days.</p>
        <p><Link href="/explore" className="btn-quiet">Browse places</Link></p>
      </div>
    );
  }

  const chosen = PLANS.some((plan) => plan.id === packageId) ? packageId : "correction";

  return (
    <form className="claim-form" onSubmit={handleSubmit}>
      <label>
        Your listing
        <select name="venue" defaultValue={currentVenue?.slug || ""} onChange={handleVenueChange}>
          <option value="">Not listed yet</option>
          {groups.map((group) => (
            <optgroup key={group.city} label={group.city}>
              {group.venues.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
            </optgroup>
          ))}
        </select>
      </label>

      <fieldset className="claim-plans">
        <legend>What would you like?</legend>
        <label>
          <input type="radio" name="plan" value="correction" defaultChecked={chosen === "correction"} />
          <span><b>Add or correct a listing</b> Name, address, hours, photo or link.</span>
          <em>Free</em>
        </label>
        {PLANS.map((plan) => (
          <label key={plan.id}>
            <input type="radio" name="plan" value={plan.id} defaultChecked={chosen === plan.id} />
            <span><b>{plan.name}</b> {plan.short}</span>
            <em>{plan.price}/month</em>
          </label>
        ))}
      </fieldset>

      <label>
        Business name
        <input name="businessName" defaultValue={currentVenue?.name || ""} autoComplete="organization" required />
      </label>
      <label>
        Your name
        <input name="contactName" autoComplete="name" required />
      </label>
      <label>
        Email
        <input name="email" type="email" autoComplete="email" required />
      </label>
      <label>
        Phone or WhatsApp (optional)
        <input name="phone" type="tel" autoComplete="tel" />
      </label>
      <label>
        Anything to add or correct? (optional)
        <textarea name="message" rows={4} />
      </label>
      {state === "error" && <p role="alert" className="claim-error">{errorMessage}</p>}
      <button type="submit" className="btn-main" disabled={state === "sending"}>
        {state === "sending" ? "Sending…" : "Send to XRED EYEZ"}
      </button>
    </form>
  );
}
