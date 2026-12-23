"use client";

import { useState, type CSSProperties, type ReactNode } from "react";

/** The example page of an aesthetic, with its dark version if it has one. */
export function SpecimenFrame({ id, label, light, dark, children }: { id: string; label: string; light: Record<string, string>; dark?: Record<string, string>; children: ReactNode }) {
  const [night, setNight] = useState(false);
  return (
    <>
      <div className="bl-spec" data-look={id} role="group" aria-label={label} style={{ ...(night && dark ? dark : light), colorScheme: night || id === "midnight-feminine" ? "dark" : "light" } as CSSProperties}>{children}</div>
      {dark && <div className="mo-bar bl-spec-bar" role="group" aria-label="Version"><button type="button" aria-pressed={!night} onClick={() => setNight(false)}>Light</button><button type="button" aria-pressed={night} onClick={() => setNight(true)}>Dark</button></div>}
    </>
  );
}
