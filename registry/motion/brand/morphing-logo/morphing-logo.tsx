"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ease, useActive, useFrame, useLatest, useStill, type MotionProps } from "../../motion-kit";
import "./morphing-logo.css";

export type Shape = {
  /** The d of one SVG path. */
  d: string;
  /** Read out for this shape. */
  label?: string;
  /** The colour of this shape. */
  color?: string;
};
type Props = MotionProps & {
  /** Two or more shapes. They change into each other in order. */
  shapes: Shape[];
  /** Describes the logo. */
  label: string;
  /** The viewBox that every shape is drawn in. */
  viewBox?: string;
  /** Seconds for one change. */
  duration?: number;
  /** Seconds to rest on each shape. */
  hold?: number;
  /** Goes back to the first shape after the last. */
  loop?: boolean;
  /** Changes by itself, or when it's pressed. */
  trigger?: "auto" | "click";
};
type Point = [number, number];
/** "points" keeps every curve, "outline" traces the edges, and "fade" is for shapes that can't turn into each other. */
export type Match = "points" | "outline" | "fade";

const POINTS = 220;
const commands = (d: string) => d.match(/[a-z]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/gi) ?? [];
const kind = (parts: string[]) => parts.map((p) => (/^[a-z]$/i.test(p) ? p : "#")).join("");
const holes = (d: string) => (d.match(/m/gi) ?? []).length;

/** Checks whether two paths can change into each other, and how. */
export function compare(from: string, to: string): Match {
  if (!/^\s*m/i.test(from) || !/^\s*m/i.test(to)) return "fade";
  // Arcs hold switches that are only ever 0 or 1, so their numbers can't be mixed.
  if (kind(commands(from)) === kind(commands(to)) && !/a/i.test(from)) return "points";
  return holes(from) === 1 && holes(to) === 1 ? "outline" : "fade";
}
const trace = (d: string): Point[] => {
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", d);
  const length = path.getTotalLength();
  return Array.from({ length: POINTS }, (_, i) => { const p = path.getPointAtLength((i / POINTS) * length); return [p.x, p.y]; });
};
/** Starts and turns the second outline so that every point has the shortest way to go. */
const line = (from: Point[], to: Point[]) => {
  const way = (points: Point[]) => points.reduce((sum, [x, y], i) => { const [a, b] = points[(i + 1) % points.length]; return sum + (a - x) * (b + y); }, 0);
  const same = Math.sign(way(from)) === Math.sign(way(to)) ? to : [...to].reverse();
  let best = 0, least = Infinity;
  for (let shift = 0; shift < POINTS; shift += 2) {
    let sum = 0;
    for (let i = 0; i < POINTS && sum < least; i += 4) { const a = from[i], b = same[(i + shift) % POINTS]; sum += (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2; }
    if (sum < least) { least = sum; best = shift; }
  }
  return same.map((_, i) => same[(i + best) % POINTS]);
};
const between = (match: Match, from: string, to: string) => {
  if (match === "points") { const a = commands(from), b = commands(to); return (t: number) => a.map((p, i) => (/^[a-z]$/i.test(p) ? p : (Number(p) + (Number(b[i]) - Number(p)) * t).toFixed(3))).join(" "); }
  const a = trace(from), b = line(a, trace(to));
  return (t: number) => `M${a.map(([x, y], i) => `${(x + (b[i][0] - x) * t).toFixed(2)} ${(y + (b[i][1] - y) * t).toFixed(2)}`).join("L")}Z`;
};

export function MorphingLogo({ shapes, label, viewBox = "0 0 100 100", duration = 0.9, hold = 1.4, loop = true, trigger = "auto", className = "", style, disabled, reducedMotion, paused }: Props) {
  const host = useRef<HTMLDivElement>(null), path = useRef<SVGPathElement>(null), ghost = useRef<SVGPathElement>(null);
  const still = useStill({ disabled, reducedMotion });
  const active = useActive(host, !still) && !paused;
  const [at, setAt] = useState(0);
  const count = shapes.length, now = shapes[at % count], next = shapes[(at + 1) % count];
  const match = useMemo(() => (now && next ? compare(now.d, next.d) : "fade"), [now, next]);
  const clock = useRef(0), go = useRef(trigger === "auto"), live = useLatest({ duration, hold });
  const make = useRef<((t: number) => string) | null>(null);
  useEffect(() => { clock.current = 0; make.current = null; go.current = trigger === "auto" && (loop || at < count - 1); }, [at, trigger, loop, count, now?.d, next?.d]);
  useFrame((_, step) => {
    if (!go.current || count < 2) return;
    clock.current += step;
    const wait = trigger === "auto" ? live.current.hold : 0, t = (clock.current - wait) / live.current.duration;
    if (t < 0) return;
    if (t >= 1) { setAt((i) => (i + 1) % count); return false; }
    const part = ease(t);
    if (match === "fade") { path.current!.style.opacity = String(1 - part); ghost.current!.style.opacity = String(part); return; }
    try { make.current ??= between(match, now.d, next.d); path.current!.setAttribute("d", make.current(part)); } catch { setAt((i) => (i + 1) % count); return false; }
    if (now.color !== next.color) path.current!.style.fill = `color-mix(in oklab, ${next.color ?? "currentColor"} ${(part * 100).toFixed(1)}%, ${now.color ?? "currentColor"})`;
  }, active);
  const drawing = now && (
    <svg viewBox={viewBox} aria-hidden="true">
      <path ref={path} key={at} d={now.d} style={{ fill: now.color ?? "currentColor" }} fillRule="evenodd" />
      {match === "fade" && next && <path ref={ghost} key={`${at}-next`} d={next.d} style={{ fill: next.color ?? "currentColor", opacity: 0 }} fillRule="evenodd" />}
    </svg>
  );
  const named = now?.label ? `${label}: ${now.label}` : label;
  return (
    <div ref={host} className={`bk-morphing-logo ${className}`.trim()} style={style} data-match={match}>
      {trigger === "click" ? <button type="button" aria-label={named} onClick={() => { if (still) setAt((i) => (i + 1) % count); else go.current = true; }}>{drawing}</button> : <div role="img" aria-label={label}>{drawing}</div>}
    </div>
  );
}
