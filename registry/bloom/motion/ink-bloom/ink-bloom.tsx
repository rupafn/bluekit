"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { clamp, ease, useActive, useEntrance, useFrame, useLatest, useStill, type MotionProps, type TimingProps } from "../../../motion/motion-kit";
import { seeded } from "../../bloom-kit";
import "./ink-bloom.css";

type Props = MotionProps & Pick<TimingProps, "delay" | "trigger" | "onAnimationStart" | "onAnimationComplete"> & {
  /** What the ink uncovers: text, a picture, or anything else. */
  children: ReactNode;
  /** The colour of the ink at its edge. */
  ink?: string;
  /** The colour of the paper that covers the content. Make it the same as what's around it. It follows --bloom-paper by itself. */
  paper?: string;
  /** Where the first drop lands. */
  origin?: "center" | "top left" | "top right" | "bottom left" | "bottom right";
  /** How many drops there are. */
  drops?: number;
  /** How ragged the edge is, from 0 to 1. */
  bleed?: number;
  /** Seconds to spread over everything. */
  duration?: number;
};
/** The mask is worked out on a small grid. Paint has soft edges, so nobody can tell. */
const GRID = 280;

/** For every point, the moment the ink gets there, from 0 to about 1. Wet paper carries it further along some fibres than others. */
function arrival(w: number, h: number, origin: string, drops: number, bleed: number) {
  const rand = seeded(11), size = 24, lattice = Float32Array.from({ length: size * size * 4 }, () => rand()), long = Math.max(w, h);
  const noise = (x: number, y: number, k: number) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), at = (a: number, b: number) => lattice[k * size * size + (((b % size) + size) % size) * size + (((a % size) + size) % size)]; return (at(xi, yi) * (1 - u) + at(xi + 1, yi) * u) * (1 - v) + (at(xi, yi + 1) * (1 - u) + at(xi + 1, yi + 1) * u) * v; };
  const first = { center: [0.5, 0.5], "top left": [0.12, 0.16], "top right": [0.88, 0.16], "bottom left": [0.12, 0.84], "bottom right": [0.88, 0.84] }[origin] ?? [0.5, 0.5];
  const seeds = Array.from({ length: drops }, (_, i) => (i ? [rand(0.06, 0.94) * w, rand(0.08, 0.92) * h, rand(0.08, 0.34)] : [first[0] * w, first[1] * h, 0])), field = new Float32Array(w * h); let most = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const nx = (x / long) * 6, ny = (y / long) * 6, wx = nx + noise(nx * 1.4, ny * 1.4, 1) * 1.6, wy = ny + noise(nx * 1.4 + 7, ny * 1.4, 2) * 1.6;
    const rough = (noise(wx, wy, 0) * 0.56 + noise(wx * 2.6, wy * 2.6, 1) * 0.27 + noise(wx * 6.4, wy * 6.4, 3) * 0.17 - 0.5) * bleed; let near = 9;
    for (const [sx, sy, late] of seeds) near = Math.min(near, Math.hypot(x - sx, y - sy) / long + late * 0.7);
    const t = near * (1 + rough * 1.5) + rough * 0.16; field[y * w + x] = t; if (t > most) most = t;
  }
  for (let i = 0; i < field.length; i++) field[i] = Math.max(0, field[i] / most);
  return field;
}

export function InkBloom({ children, ink = "#7E3B57", paper = "var(--bloom-paper, #FBF8F4)", origin = "center", drops = 4, bleed = 0.7, duration = 2.6, delay = 0, trigger = "view", className = "", style, disabled, reducedMotion, paused, onAnimationStart, onAnimationComplete }: Props) {
  const host = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), still = useStill({ disabled, reducedMotion }), active = useActive(host, !still);
  const stage = useEntrance(host, { trigger, still, delay, length: duration, paused, onAnimationStart, onAnimationComplete }), live = useLatest({ ink, paper, duration, delay }), clock = useRef(0), art = useRef<{ field: Float32Array; pixels: ImageData; w: number; h: number } | null>(null);
  const covered = !still && (stage === "waiting" || stage === "playing");
  /** Reads any CSS colour, variables too. */
  const known = useRef(new Map<string, Uint8ClampedArray>());
  const colour = (value: string) => {
    const old = known.current.get(value); if (old) return old;
    const c = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
    canvas.current!.style.color = value; c.fillStyle = getComputedStyle(canvas.current!).color; c.fillRect(0, 0, 1, 1);
    const read = c.getImageData(0, 0, 1, 1).data; known.current.set(value, read); return read;
  };
  const paint = (t: number, force = false) => {
    const node = canvas.current, box = host.current; if (!node || !box) return;
    if (!art.current || force) {
      const long = Math.max(box.offsetWidth, box.offsetHeight, 1), w = Math.max(8, Math.round((box.offsetWidth / long) * GRID)), h = Math.max(8, Math.round((box.offsetHeight / long) * GRID));
      node.width = w; node.height = h; art.current = { field: arrival(w, h, origin, Math.max(1, drops), bleed), pixels: new ImageData(w, h), w, h };
    }
    const { field, pixels } = art.current, d = pixels.data, back = colour(live.current.paper), front = colour(live.current.ink), at = t * 1.42 - 0.12;
    for (let i = 0, k = 0; i < field.length; i++, k += 4) {
      // Behind the edge the pigment is pushed outwards, so it's darkest at the rim and clears towards the middle.
      const past = at - field[i], wet = clamp((past + 0.012) / 0.024), rim = Math.exp(-((past - 0.012) ** 2) / 0.00032) * 0.95, wash = clamp(1 - past / 0.3) ** 1.6 * 0.7, colourful = wet * Math.max(rim, wash), cover = 1 - wet, alpha = cover + colourful * (1 - cover), part = alpha ? cover / alpha : 0;
      d[k] = back[0] * part + front[0] * (1 - part); d[k + 1] = back[1] * part + front[1] * (1 - part); d[k + 2] = back[2] * part + front[2] * (1 - part); d[k + 3] = alpha * 255;
    }
    node.getContext("2d")!.putImageData(pixels, 0, 0);
  };
  useEffect(() => { art.current = null; clock.current = 0; }, [origin, drops, bleed, trigger]);
  useEffect(() => { if (stage === "waiting") { clock.current = 0; known.current.clear(); paint(0, true); } if (stage === "idle") clock.current = 0; }, [stage]); // eslint-disable-line react-hooks/exhaustive-deps
  useFrame((_, step) => {
    clock.current += step; const { duration, delay } = live.current, raw = clamp((clock.current - delay) / duration);
    // It runs quickly at first, and slower as the paper dries.
    paint((1 - (1 - raw) ** 2.1) * 0.72 + ease(raw) * 0.28);
  }, stage === "playing" && active && !paused);
  return (
    <div ref={host} className={`bk-ink-bloom ${className}`.trim()} style={style} data-stage={stage}>
      {children}
      {covered && <canvas ref={canvas} aria-hidden="true" style={{ backgroundColor: stage === "waiting" && !art.current ? paper : undefined }} />}
    </div>
  );
}
