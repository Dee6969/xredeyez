"use client";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { trackEvent } from "../lib/analytics";
import { mergeSavedKeys } from "../lib/merged-venues";

interface SaveButtonProps {
  itemType: "city" | "venue" | "vibe" | "collection";
  itemId: string;
  label?: string;
  /** "icon" is the compact heart used on cards; label becomes its accessible name. */
  variant?: "pill" | "icon";
}

const storageKey = "xred-saved-items";

/** Free-tier save allowance. Premium members get unlimited saves. */
export const FREE_SAVE_LIMIT = 10;

function readRaw() {
  try {
    return window.localStorage.getItem(storageKey) || "[]";
  } catch {
    return "[]";
  }
}

function parse(raw: string): string[] {
  try {
    return mergeSavedKeys(JSON.parse(raw) as string[]);
  } catch {
    return [];
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener("xred-saved-change", onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener("xred-saved-change", onChange);
    window.removeEventListener("storage", onChange);
  };
}

export default function SaveButton({ itemType, itemId, label = "Save", variant = "pill" }: SaveButtonProps) {
  const key = `${itemType}:${itemId}`;
  const raw = useSyncExternalStore(subscribe, readRaw, () => "[]");
  const saved = parse(raw).includes(key);
  const [limitHit, setLimitHit] = useState(false);

  const toggle = () => {
    const current = parse(readRaw());
    const isSaved = current.includes(key);

    if (!isSaved && current.length >= FREE_SAVE_LIMIT) {
      // Free allowance reached — this is the premium moment.
      setLimitHit(true);
      trackEvent("save_limit_hit", { itemType });
      return;
    }

    const next = isSaved ? current.filter((item) => item !== key) : [...current, key];
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      return;
    }
    window.dispatchEvent(new Event("xred-saved-change"));
    if (!isSaved) {
      trackEvent("save_place", { itemType, itemId });
    }
  };

  if (limitHit) {
    return (
      <Link
        href="/premium"
        data-hover
        className={`save-button is-limit${variant === "icon" ? " save-limit-card" : ""}`}
        onClick={() => trackEvent("premium_click", { source: "save_limit" })}
      >
        <span>{FREE_SAVE_LIMIT} saves used. See Premium</span>
      </Link>
    );
  }

  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={toggle}
        className={`save-icon${saved ? " is-saved" : ""}`}
        aria-pressed={saved}
        aria-label={label}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21.2l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8Z" />
        </svg>
      </button>
    );
  }

  return (
    <button
      type="button"
      data-hover
      onClick={toggle}
      className={`save-button ${saved ? "is-saved" : ""}`}
      aria-pressed={saved}
    >
      <span>{saved ? "Saved" : label}</span>
    </button>
  );
}
