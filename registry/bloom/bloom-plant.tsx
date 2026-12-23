"use client";

// Grows one plant from BlueKit Bloom. Each drawing is in a file of its own, so a project only gets the ones it uses.
import { n, seeded } from "./bloom-kit";

const INK = "color-mix(in srgb, var(--bloom-ink, #292329) 88%, var(--bloom-stem, #51694F))";
const FILL = { leaf: "var(--bloom-leaf, #86997A)", petal: "var(--bloom-petal, #D58CA0)", heart: "var(--bloom-heart, #DDAE45)" } as const;
/** Every drawing is 500 tall and stands on 0,0. Lines and washes are in ten steps, from the ground up. left and wide say how much room it takes. */
export type Drawing = { left: number; wide: number; lines: string[]; leaf: string[]; petal: string[]; heart: string[] };
const part = (now: number, from: number, long: number) => Math.min(1, Math.max(0, (now - from) / long));

/** A plant from the first line to the flower. growth goes from 0 to 1. Put it in an svg, where it stands on 0,0. */
export function Grown({ drawing, growth = 1, seed = 1, height = 150, line = 0.8 }: { drawing: Drawing; growth?: number; /** Turns and leans it, so two of a kind don't match. */ seed?: number; height?: number; /** How thick the lines are. */ line?: number }) {
  const { lines, ...wash } = drawing, rand = seeded(seed * 13 + 5), g = Math.min(1, Math.max(0, growth)), size = (height / 500) * (0.5 + 0.5 * Math.sqrt(g)), side = rand() > 0.5 ? -1 : 1, lean = rand(-3.5, 3.5), now = g * 1.32;
  if (g <= 0) return null;
  return (
    <g transform={`rotate(${n(lean)}) scale(${(size * side).toFixed(4)} ${size.toFixed(4)})`} strokeLinecap="round" strokeLinejoin="round">
      {/* The colour comes after the line, and sits a little off it, the way a wash of paint does. */}
      <g transform="translate(5 4)">{(["leaf", "petal", "heart"] as const).map((what) => wash[what].map((d, i) => { const seen = part(now, i / 10 + 0.14, 0.18); return d && seen > 0 ? <path key={`${what}${i}`} d={d} style={{ fill: FILL[what] }} fillOpacity={seen < 1 ? seen.toFixed(2) : undefined} /> : null; }))}</g>
      {lines.map((d, i) => { const drawn = part(now, i / 10, 0.24); return d && drawn > 0 ? <path key={i} d={d} fill="none" style={{ stroke: INK }} strokeWidth={(line / size).toFixed(2)} pathLength={drawn < 1 ? 1 : undefined} strokeDasharray={drawn < 1 ? `${drawn.toFixed(3)} 2` : undefined} /> : null; })}
    </g>
  );
}
