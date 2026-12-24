"use client";
import { useSyncExternalStore } from "react";

/** Current time to the minute; null while rendering on the server. */
const minute = () => Math.floor(Date.now() / 60000) * 60000;
const subscribe = (onChange: () => void) => {
  const timer = setInterval(onChange, 30000);
  return () => clearInterval(timer);
};
export function useNow(): number | null {
  return useSyncExternalStore<number | null>(subscribe, minute, () => null);
}
