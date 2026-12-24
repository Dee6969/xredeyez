"use client";

import { useState } from "react";

const MAIL = "partners@redeyez.co.uk";

export default function OutreachStop({ id }: { id?: string }) {
  const [state, setState] = useState<"idle" | "busy" | "done" | "failed">(id ? "idle" : "failed");

  async function stop() {
    setState("busy");
    const res = await fetch("/api/outreach/stop", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    }).catch(() => null);
    setState(res?.ok ? "done" : "failed");
  }

  return (
    <div className="stop-box" aria-live="polite">
      {state === "done" ? (
        <p><strong>Done.</strong> We won&apos;t email you again.</p>
      ) : state === "failed" ? (
        <p>
          We couldn&apos;t find your address from this link. Email{" "}
          <a href={`mailto:${MAIL}?subject=No%20more%20emails`}>{MAIL}</a> from the address we wrote to, and we&apos;ll stop.
        </p>
      ) : (
        <button type="button" className="btn-main" onClick={stop} disabled={state === "busy"}>
          {state === "busy" ? "Stopping…" : "Stop emails to me"}
        </button>
      )}
    </div>
  );
}
