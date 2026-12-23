"use client";

import { useId, useRef, useState } from "react";
import { clamp, useActive, useFrame, useStill, type MotionProps } from "../../../motion/motion-kit";
import { n, type BloomStyle } from "../../bloom-kit";
import "./pearl-loading.css";

type Props = Omit<MotionProps, "disabled"> & {
  /** Says what's loading. Screen readers hear it. */
  label?: string;
  /** Shows the label under the pearls. */
  showLabel?: boolean;
  /** How far along it is, from 0 to 100. Leave it out when you don't know. */
  value?: number;
  /** How many pearls there are. */
  pearls?: number;
  /** How the thread hangs. */
  shape?: "strand" | "ring";
  /** The colour of the pearls. */
  color?: string;
  /** How wide it is, in pixels. */
  size?: number;
  /** Seconds for one round, when there's no value. */
  duration?: number;
};

export function PearlLoading({ label = "Loading", showLabel = true, value, pearls = 11, shape = "strand", color, size = 180, duration = 3.4, className = "", style, reducedMotion, paused }: Props) {
  const id = useId().replace(/[^\w-]/g, ""), host = useRef<HTMLDivElement>(null), beads = useRef<(SVGGElement | null)[]>([]), thread = useRef<SVGPathElement>(null), still = useStill({ reducedMotion }), active = useActive(host, !still) && !paused, known = value !== undefined;
  const sagged = useRef(known ? 18 + clamp((value ?? 0) / 100) * 24 : 42);
  const ring = shape === "ring", count = Math.max(3, Math.min(24, Math.round(pearls))), clock = useRef(0), spots = useRef<number[]>([]);
  const radius = ring ? 62 : 88, r = Math.min(10, ring ? (Math.PI * radius) / count / 1.02 : 88 / count);
  /** A place on the thread. 0 is one end and 1 the other. sag is how far the strand hangs. */
  const place = (t: number, sag: number) => { if (ring) { const a = t * Math.PI * 2 - Math.PI / 2; return [Math.cos(a) * radius, Math.sin(a) * radius]; } const x = (t - 0.5) * 2 * radius; return [x, sag * (1 - (x / radius) ** 2) - 14]; };
  /** Where each pearl rests once it's in place, packed against the ones before it. */
  const home = (i: number) => (ring ? i / count : 0.5 + ((i - (count - 1) / 2) * r * 2.02) / (radius * 2.12)), filled = known ? (clamp(value / 100) * count) : count;
  const seat = (i: number, t: number, sag: number, shown = 1) => { const [x, y] = place(t, sag), bead = beads.current[i]; if (bead) { bead.setAttribute("transform", `translate(${x.toFixed(2)} ${y.toFixed(2)})`); bead.style.opacity = shown.toFixed(2); } };
  const draw = (sag: number) => { if (!ring) thread.current?.setAttribute("d", `M-88 -14Q0 ${n(sag * 2 - 14)} 88 -14`); };
  // With a value, it only draws until the pearls have settled. A new value starts it again.
  const [settled, setSettled] = useState<number | null>(null);
  useFrame((_, step) => {
    clock.current += step; let moving = false, weight = 0;
    const cycle = (clock.current / duration) % 1;
    for (let i = 0; i < count; i++) {
      let aim: number, shown = 1;
      // Pearls come in from the right one at a time, slide down the thread and stop against the last one. Then they all run off to the left.
      if (known) { aim = i < Math.floor(filled + 0.001) ? home(i) : i < filled ? 1 - (filled % 1) * (1 - home(i)) * 0.55 : 1.02; shown = i < filled ? 1 : 0; }
      else { const start = (i / count) * 0.46, came = cycle > start, left = cycle > 0.74 + (i / count) * 0.12; aim = left ? -0.06 : came ? home(i) : 1.06; shown = came && !(left && (spots.current[i] ?? 0) < 0.03) ? 1 : 0; if (!came) spots.current[i] = 1.04; }
      const now = (spots.current[i] ??= known ? aim : 1.04), pace = known ? 5.5 : 7.5, next = now + (aim - now) * Math.min(1, step * pace);
      spots.current[i] = next; if (Math.abs(aim - next) > 0.0006) moving = true; weight += shown;
      seat(i, clamp(next), sagged.current, shown * clamp((next + 0.05) / 0.06) * clamp((1.05 - next) / 0.05));
    }
    // More pearls pull the thread lower.
    sagged.current += (18 + (weight / count) * 24 - sagged.current) * Math.min(1, step * 3.4); draw(sagged.current);
    if (known && !moving) { setSettled(value ?? null); return false; }
  }, active && !(known && settled === value));
  const vars: BloomStyle = { ...(color ? { "--pearl": color } : {}), width: size, ...style };
  return (
    <div ref={host} className={`bk-pearl-loading ${className}`.trim()} style={vars} data-still={still || undefined} role="progressbar" aria-label={label} {...(known ? { "aria-valuenow": Math.round(clamp(value, 0, 100)), "aria-valuemin": 0, "aria-valuemax": 100 } : {})}>
      <svg viewBox={ring ? "-80 -80 160 160" : "-98 -26 196 72"} aria-hidden="true">
        <defs>
          {/* Pearls aren't white. They're warm at the edge, cool underneath, with a soft window of light. */}
          <radialGradient id={`${id}a`} cx="0.36" cy="0.3" r="0.78"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.18" className="bk-pearl-loading-light" /><stop offset="0.5" className="bk-pearl-loading-body" /><stop offset="0.86" className="bk-pearl-loading-shade" /><stop offset="1" className="bk-pearl-loading-rim" /></radialGradient>
          <radialGradient id={`${id}b`} cx="0.68" cy="0.8" r="0.42"><stop offset="0" stopColor="#CFE0EE" stopOpacity="0.5" /><stop offset="1" stopColor="#CFE0EE" stopOpacity="0" /></radialGradient>
        </defs>
        {ring ? <circle r={radius} className="bk-pearl-loading-thread" /> : <path ref={thread} d={`M-88 -14Q0 ${known ? 40 : 70} 88 -14`} className="bk-pearl-loading-thread" />}
        {Array.from({ length: count }, (_, i) => { const show = still || known ? i < Math.max(still && !known ? count : 0, Math.floor(filled + 0.001)) : false, [x, y] = place(home(i), 42), k = r * (ring ? 1 : 1.12 - Math.abs(i - (count - 1) / 2) * (0.4 / count)); return (
          <g key={i} ref={(node) => { beads.current[i] = node; }} transform={`translate(${n(x)} ${n(y)})`} style={{ opacity: show ? 1 : 0 }}><ellipse cx="0.8" cy={n(k * 0.55)} rx={n(k * 0.95)} ry={n(k * 0.72)} fill="#4A3038" fillOpacity="0.17" /><circle r={n(k)} fill={`url(#${id}a)`} /><circle r={n(k)} fill={`url(#${id}b)`} /><ellipse cx={n(-k * 0.34)} cy={n(-k * 0.4)} rx={n(k * 0.23)} ry={n(k * 0.16)} fill="#FFF" transform={`rotate(-34 ${n(-k * 0.34)} ${n(-k * 0.4)})`} /></g>
        ); })}
      </svg>
      {showLabel && <p aria-hidden="true">{label}{known && <span>{Math.round(clamp(value, 0, 100))}%</span>}</p>}
    </div>
  );
}
