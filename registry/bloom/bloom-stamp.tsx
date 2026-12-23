"use client";

// A postage stamp, with its edge torn along the holes. It's drawn in code. What's printed on it is up to you.
import type { ReactNode } from "react";

const W = 108, H = 132, R = 3.4, GAP = 12;
/** Half circles, one after another, along each side in turn. */
const EDGE = (() => {
  let d = `M${-W / 2} ${-H / 2}`; const flat = GAP / 2 - R;
  for (const [x, y, count] of [[1, 0, W / GAP], [0, 1, H / GAP], [-1, 0, W / GAP], [0, -1, H / GAP]]) for (let i = 0; i < count; i++) d += `l${x * flat} ${y * flat}a${R} ${R} 0 0 0 ${x * 2 * R} ${y * 2 * R}l${x * flat} ${y * flat}`;
  return `${d}Z`;
})();

/** children is drawn around 0,0, in the middle of the stamp, on a panel 92 wide and 116 tall. A photo fills the panel. */
export function Stamp({ children, photo, photoAlt, className }: { children?: ReactNode; photo?: string; photoAlt?: string; className?: string }) {
  return (
    <svg className={className} viewBox="-56 -68 112 136" {...(photo && photoAlt ? { role: "img", "aria-label": photoAlt } : { "aria-hidden": true })}>
      <path d={EDGE} style={{ fill: "var(--bloom-paper, #FBF8F4)", stroke: "color-mix(in srgb, var(--bloom-ink, #292329) 45%, var(--bloom-paper, #FBF8F4))" }} strokeWidth="0.8" />
      <path d="M-46-58H46V58H-46Z" style={{ fill: "var(--bloom-wash, #F5DFE3)" }} />
      {photo ? <image href={photo} x="-46" y="-58" width="92" height="116" preserveAspectRatio="xMidYMid slice" /> : children}
    </svg>
  );
}
