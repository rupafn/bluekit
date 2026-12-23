"use client";

import { useEffect } from "react";

/** Opens the folded entry that a link points to. */
export function OpenTarget() {
  useEffect(() => {
    const open = () => { const el = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (el instanceof HTMLDetailsElement) { el.open = true; el.scrollIntoView(); } };
    open();
    addEventListener("hashchange", open);
    return () => removeEventListener("hashchange", open);
  }, []);
  return null;
}
