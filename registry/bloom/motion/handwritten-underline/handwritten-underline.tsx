"use client";

import { useId, useMemo, useRef, type ReactNode } from "react";
import { curve, useEntrance, useStill, type MotionProps, type TimingProps } from "../../../motion/motion-kit";
import { n, seeded, type BloomStyle } from "../../bloom-kit";
import "./handwritten-underline.css";

type Props = Omit<MotionProps, "paused"> & Pick<TimingProps, "duration" | "delay" | "easing" | "onAnimationStart" | "onAnimationComplete"> & {
  /** The words to underline. Keep them on one line. */
  children: ReactNode;
  /** What it's drawn with. */
  tool?: "pencil" | "ink" | "brush" | "highlighter";
  /** The shape of the line. */
  shape?: "line" | "double" | "wave" | "loop";
  /** The colour. Leave it out to use --bloom-petal-deep, or --bloom-butter for the highlighter. */
  color?: string;
  /** How thick it is. 1 is normal. */
  weight?: number;
  /** Changes the small wobbles, so two lines on a page don't match. */
  seed?: number;
  /** What starts it. Hover also works with the keyboard, on the nearest link or button around it. */
  trigger?: "view" | "mount" | "hover" | "click";
};
/** The middle of the line, as points. The box is 200 wide and 24 tall. */
function points(shape: NonNullable<Props["shape"]>, seed: number, highlighter: boolean): [number, number][][] {
  const rand = seeded(seed * 5 + 1), count = 26, tilt = rand(-1.4, 1.4), bow = rand(-1.8, 1.8), a = rand(0, 6), b = rand(0, 6);
  // A hand never draws straight. It bows a little, drifts, and shakes less than you'd think.
  const base = (t: number) => (highlighter ? 12 : 11) + tilt * (t - 0.5) * 2 + bow * Math.sin(t * Math.PI) + Math.sin(t * 7 + a) * 0.5 + Math.sin(t * 17 + b) * 0.22;
  const row = (from: number, to: number, y: (t: number) => number) => Array.from({ length: count + 1 }, (_, i): [number, number] => { const t = i / count; return [from + (to - from) * t, y(t)]; });
  if (shape === "wave") return [Array.from({ length: 61 }, (_, i): [number, number] => { const t = i / 60; return [3 + 194 * t, base(t) + Math.sin(t * Math.PI * 2 * 7.5 + a) * 3.1 * (0.85 + 0.15 * Math.sin(t * 9))]; })];
  if (shape === "loop") return [Array.from({ length: 81 }, (_, i): [number, number] => { const t = i / 80, turn = t * Math.PI * 2 * 5; return [14 + 172 * t + Math.sin(turn) * 13, base(t) + 1.5 - Math.cos(turn) * 4.8]; })];
  if (shape === "double") return [row(2, 197, (t) => base(t) - 2.6), row(194, 12, (t) => base(1 - t) + 4.4 + Math.sin(t * 5) * 0.4)];
  return [row(highlighter ? -1 : 2, highlighter ? 201 : 198, base)];
}
const line = (list: [number, number][]) => { let d = `M${n(list[0][0])} ${n(list[0][1])}`; for (let i = 1; i < list.length - 1; i++) { const [x, y] = list[i], [u, v] = list[i + 1]; d += `Q${n(x)} ${n(y)} ${n((x + u) / 2)} ${n((y + v) / 2)}`; } const end = list.at(-1)!; return `${d}L${n(end[0])} ${n(end[1])}`; };
/** A stroke with changing width: it presses down, runs, and lifts off. */
function stroke(list: [number, number][], wide: (t: number) => number) {
  const top: [number, number][] = [], low: [number, number][] = [];
  list.forEach(([x, y], i) => { const [ax, ay] = list[Math.max(0, i - 1)], [bx, by] = list[Math.min(list.length - 1, i + 1)], long = Math.hypot(bx - ax, by - ay) || 1, w = wide(i / (list.length - 1)) / 2; top.push([x - ((by - ay) / long) * w, y + ((bx - ax) / long) * w]); low.unshift([x + ((by - ay) / long) * w, y - ((bx - ax) / long) * w]); });
  return `${line(top)}L${line(low).slice(1)}Z`;
}

export function HandwrittenUnderline({ children, tool = "ink", shape = "line", color, weight = 1, seed = 1, duration = 0.7, delay = 0, easing = "smooth", trigger = "view", className = "", style, disabled, reducedMotion, onAnimationStart, onAnimationComplete }: Props) {
  const id = useId().replace(/[^\w-]/g, ""), host = useRef<HTMLSpanElement>(null), still = useStill({ disabled, reducedMotion }), hover = trigger === "hover";
  const stage = useEntrance(host, { trigger: hover ? "hover" : trigger, still: still || hover, delay, length: duration, onAnimationStart, onAnimationComplete });
  const drawn = useMemo(() => points(shape, seed, tool === "highlighter").map((list, i) => {
    const rand = seeded(seed + i * 7), shake = rand(0, 6), size = { pencil: 1.5, ink: 2.1, brush: 5.4, highlighter: 15 }[tool] * weight * (tool === "highlighter" || shape === "line" ? 1 : 0.8);
    const wide = (t: number) => tool === "highlighter" ? size * (1 + Math.sin(t * 5 + shake) * 0.03) : tool === "pencil" ? size * (0.8 + 0.2 * Math.sin(t * 11 + shake)) : size * (Math.min(1, 0.3 + t * 9) * (1 - 0.72 * t ** (tool === "brush" ? 1.7 : 3)) * (1 + 0.16 * Math.sin(t * 6 + shake)));
    return { spine: line(list), body: stroke(list, wide), size };
  }), [shape, seed, tool, weight]);
  const vars: BloomStyle = { ...(color ? { "--line": color } : {}), "--time": `${duration / drawn.length}s`, "--wait": `${delay}s`, "--ease": curve(easing), ...style };
  return (
    <span ref={host} className={`bk-handwritten-underline ${className}`.trim()} style={vars} data-tool={tool} data-trigger={trigger} data-stage={still ? "done" : hover ? "hover" : stage}>
      {children}
      <svg viewBox="0 0 200 24" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          {/* Pencil and dry brush skip over the grain of the paper. */}
          {(tool === "pencil" || tool === "brush") && <filter id={`${id}g`} x="-2%" y="-40%" width="104%" height="180%"><feTurbulence type="fractalNoise" baseFrequency={tool === "pencil" ? "0.9 1.1" : "0.03 0.75"} numOctaves="2" seed={seed} result="g" /><feColorMatrix in="g" values={`0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 ${tool === "pencil" ? "0 0 0 -2.6 2.35" : "0 0 0 -5 3.5"}`} result="m" /><feComposite in="SourceGraphic" in2="m" operator="in" /></filter>}
          {drawn.map(({ spine, size }, i) => <mask key={i} id={`${id}m${i}`} maskUnits="userSpaceOnUse" x="-10" y="-10" width="220" height="44"><path d={spine} pathLength={1} stroke="#FFF" strokeWidth={size + 5} style={{ "--n": i } as BloomStyle} className="bk-handwritten-underline-draw" /></mask>)}
        </defs>
        <g filter={tool === "pencil" || tool === "brush" ? `url(#${id}g)` : undefined}>{drawn.map(({ body }, i) => <path key={i} d={body} mask={`url(#${id}m${i})`} />)}</g>
      </svg>
    </span>
  );
}
