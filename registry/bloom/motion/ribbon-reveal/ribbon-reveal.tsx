"use client";

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { clamp, ease, mix, useFrame, useStill, type MotionProps } from "../../../motion/motion-kit";
import { n, useOwn, type BloomStyle } from "../../bloom-kit";
import "./ribbon-reveal.css";

type Props = Omit<MotionProps, "disabled"> & {
  /** What's under the paper. */
  children: ReactNode;
  /** The colour of the ribbon. Leave it out to use --bloom-petal-deep. */
  color?: string;
  /** The colour of the paper. Leave it out to use --bloom-wash. */
  paper?: string;
  /** Leaves the ribbon lying where it fell. Turn it off, and it fades once it's down. */
  keepRibbon?: boolean;
  /** What pulling the ribbon does, for screen readers. */
  label?: string;
  /** Whether it's undone, if you keep that yourself. */
  open?: boolean;
  /** Whether it starts undone. */
  defaultOpen?: boolean;
  /** Runs when the ribbon is pulled. */
  onOpenChange?: (open: boolean) => void;
  /** Seconds to untie and unwrap. */
  duration?: number;
};
type Point = [x: number, y: number];
type Size = { w: number; h: number };
/** Half of the ribbon at one moment: where it is, how wide it looks and which side of the cloth faces up. */
type Cloth = { at: Point[]; wide: number[]; face: number[]; /** Pieces to paint, lowest first. */ order: [from: number, to: number][] };

const useAtOnce = typeof window === "undefined" ? useEffect : useLayoutEffect;
const soft = (t: number) => { const x = clamp(t); return x * x * (3 - 2 * x); }, part = (t: number, from: number, to: number) => clamp((t - from) / (to - from));
/** How many points each half has, half its width, and how many moments the fall is worked out for. */
const COUNT = 76, HALF = 13, STEPS = 200, FALL = 0.36, DOWN = 0.86;

/** A smooth line through a few points, measured, so cloth can be laid along it. */
function track(through: Point[]) {
  const line: Point[] = [], far = [0], get = (i: number) => through[clamp(i, 0, through.length - 1)];
  for (let i = 0; i < through.length - 1; i++) for (let s = 0; s < 12; s++) {
    const t = s / 12, [a, b, c, d] = [get(i - 1), get(i), get(i + 1), get(i + 2)];
    line.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3)) as Point);
  }
  line.push(through[through.length - 1]);
  for (let i = 1; i < line.length; i++) far.push(far[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  const long = far[far.length - 1];
  return { long, at(d: number): Point {
    let i = 1; while (i < line.length - 1 && far[i] < d) i++;
    const t = (d - far[i - 1]) / (far[i] - far[i - 1] || 1);
    return [mix(line[i - 1][0], line[i][0], t), mix(line[i - 1][1], line[i][1], t)];
  } };
}

const LOOP: Point[] = [[0, 0], [20, 8], [50, 18], [80, 13], [93, -9], [82, -33], [54, -38], [24, -19], [0, 0]];
/** One half comes out from under the top edge, goes round the left loop and ends in a tail. The other does the same from below, on the right. */
function half(top: boolean, { w, h }: Size) {
  const side = top ? -1 : 1, size = clamp(Math.min(w / 320, h / 190), 0.6, 1.1), wide = HALF * clamp(size, 0.75, 1), loop = track(LOOP.map(([x, y]) => [x * side * size, y * size]));
  const band = h / 2, tail = 66 * size, long = band + loop.long + tail, gap = long / (COUNT - 1);
  const falls = track((top ? [[0, 0], [-0.07, 0.17], [-0.19, 0.25], [-0.31, 0.12], [-0.41, 0.2], [-0.4, 0.38], [-0.25, 0.42], [-0.1, 0.36]] : [[0, 0], [0.09, 0.19], [0.17, 0.33], [0.29, 0.31], [0.35, 0.1], [0.44, -0.04], [0.41, -0.27], [0.27, -0.33]]).map(([x, y]) => [x * w, y * h] as Point));

  /** Tied, or part of the way out of the knot. The cloth keeps its length: what leaves the loop turns up in the tail. */
  function tied(pull: number, knot: number): Cloth {
    const left = loop.long * (1 - pull), q = left / loop.long, near = (d: number, over: number) => mix(1, mix(0.4, 1, soft(d / (over * size))), knot), at: Point[] = [], thick: number[] = [], face: number[] = [], marks = [0, 0, 0];
    for (let i = 0; i < COUNT; i++) {
      const d = i * gap, u = d - band, v = u - left;
      if (u <= 0) { at.push([0, (top ? 1 : -1) * u]); thick.push(near(-u, 34)); face.push(1); marks[0] = i; }
      else if (v <= 0 && q > 0.02) { const [x, y] = loop.at(u / q); at.push([x * q, y * q]); thick.push(near(Math.min(u, left - u), 46) * Math.min(1, 0.4 + q)); face.push(mix(-1, 1, soft((u / left - 0.4) / 0.2))); marks[u / left < 0.5 ? 1 : 2] = i; }
      else { at.push(falls.at(Math.max(0, v))); thick.push(near(Math.max(0, v), 40)); face.push(1); }
    }
    const [a, b, c] = [marks[0], Math.max(marks[0], marks[1]), Math.max(marks[0], marks[1], marks[2])];
    return { at, wide: thick, face, order: c > a ? [[0, a + 1], [c, COUNT - 1], [a, b + 1], [b, c + 1]] : [[0, COUNT - 1]] };
  }

  // Lying on the table: out from under the edge, along it, looped over itself once, and back.
  const y = (d: number) => (top ? -1 : 1) * (h / 2 + d), reach = Math.min(w / 2 - wide, long * 0.36), back = Math.min(w / 2 - wide, long);
  const rest = track((top
    ? [[0, 0], [-1, 9], [-14, 23], [-0.24 * reach, 35], [-0.54 * reach, 50], [-0.84 * reach, 52], [-reach, 38], [-0.93 * reach, 20], [-0.68 * reach, 19], [-0.42 * reach, 33], [-0.14 * reach, 51], [0.18 * back, 50], [0.46 * back, 31], [0.72 * back, 26], [back, 42]]
    : [[0, 0], [1, 9], [13, 21], [0.22 * reach, 28], [0.5 * reach, 40], [0.8 * reach, 48], [reach, 38], [0.97 * reach, 19], [0.76 * reach, 15], [0.5 * reach, 26], [0.2 * reach, 46], [-0.12 * back, 50], [-0.42 * back, 32], [-0.7 * back, 28], [-back, 46]]
  ).map(([x, d]) => [x, y(d)] as Point));
  // On a tall gift there's more ribbon than room, so the rest of it slips back under the box.
  const over = Math.max(0, long - rest.long), lying = Array.from({ length: COUNT }, (_, i) => rest.at(Math.max(0, i * gap - over))), slack = Math.ceil(over / gap);
  let turn = 0; lying.forEach(([x], i) => { if (Math.abs(x) > Math.abs(lying[turn][0]) && i * gap - over < reach * 1.25) turn = i; });
  const roll = lying.map((_, i) => Math.PI * soft((i - turn + 5) / 10) + 0.5 * Math.sin(i * 0.21 + (top ? 0 : 2)) * soft((i - slack) / 12));

  /** The fall, worked out once: each point is drawn to where it will lie, the end nearest the box first, and the cloth can't stretch. */
  function drop() {
    const now = tied(1, 0).at.map(([x, y]) => [x, y] as Point), was = now.map(([x, y]) => [x, y] as Point), all: Point[][] = [], root: Point = [0, y(0)];
    for (let s = 0; s <= STEPS; s++) {
      const t = s / STEPS;
      all.push(now.map(([x, y], i) => { const e = soft((t - 0.8) / 0.2); return [mix(x, lying[i][0], e), mix(y, lying[i][1], e)]; }));
      for (let i = 1; i < COUNT; i++) {
        const go = soft((t - 0.03 - (i / COUNT) * 0.3) / 0.44) ** 2 * 0.055, [x, y] = now[i];
        now[i] = [x + (x - was[i][0]) * 0.88 + (lying[i][0] - x) * go, y + (y - was[i][1]) * 0.88 + (lying[i][1] - y) * go]; was[i] = [x, y];
      }
      const slip = soft((t - 0.15) / 0.5);
      for (let r = 0; r < 16; r++) {
        // Satin bends, but it doesn't crumple: points a little way apart keep their distance.
        for (let i = slack; i < COUNT - 7; i++) { const a = now[i], b = now[i + 7], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 0.01, least = gap * 4.4; if (d < least) { const f = ((d - least) / d) * 0.25; if (i) { a[0] += dx * f; a[1] += dy * f; } b[0] -= dx * f; b[1] -= dy * f; } }
        for (let i = 0; i < COUNT - 1; i++) {
        const a = now[i], b = now[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 0.01, want = i < slack ? gap * (1 - slip) : gap, f = (d - want) / d, fa = i ? 0.5 : 0, fb = 1 - fa;
        a[0] += dx * f * fa; a[1] += dy * f * fa; b[0] -= dx * f * fb; b[1] -= dy * f * fb;
        }
      }
      now[0][0] = root[0]; now[0][1] = root[1];
    }
    // Then the small shakes are taken out, more in the middle of the fall than at its ends.
    return all.map((points, s) => { const much = Math.min(1, s / 14, (STEPS - s) / 30); let line = points; for (let r = 0; r < 7; r++) line = line.map((p, i) => (i <= slack || i >= COUNT - 1 ? p : ([0, 1].map((k) => mix(p[k], (line[i - 1][k] + line[i + 1][k]) / 2, 0.5 * much)) as Point))); return line; });
  }
  let fall: Point[][] | undefined;
  return { wide, size, /** Works the fall out early, so nothing stutters later. */ ready() { fall ??= drop(); }, at(t: number, pull: number, knot: number): Cloth & { lift: number } {
    if (t < FALL) return { ...tied(pull, knot), lift: 0.12 * Math.sin(pull * Math.PI) };
    fall ??= drop();
    const u = part(t, FALL, DOWN), s = u * STEPS, i = Math.min(STEPS - 1, Math.floor(s)), over = soft((u - 0.3) / 0.6), flat = tied(1, knot);
    return { at: fall[i].map((p, k) => [mix(p[0], fall![i + 1][k][0], s - i), mix(p[1], fall![i + 1][k][1], s - i)]), wide: flat.wide.map((x, k) => x * mix(1, Math.max(0.16, Math.abs(Math.cos(roll[k] * over))), over)), face: roll.map((r) => Math.cos(r * over)), order: [[Math.floor(slack * soft((u - 0.15) / 0.5)), COUNT - 1]], lift: Math.sin(Math.PI * soft((u - 0.1) / 0.8)) };
  } };
}

/** Satin, from deep in a fold to full in the light. */
const TONES = Array.from({ length: 49 }, (_, i) => { const x = (i - 24) / 24; return x < 0 ? `color-mix(in srgb, var(--ribbon) ${Math.round(100 + x * 48)}%, #2A0C18)` : `color-mix(in srgb, var(--ribbon) ${Math.round(100 - x * 52)}%, #FFFFFF)`; });
function Strip({ cloth: { at, wide, face, order, lift }, half: width }: { cloth: Cloth & { lift: number }; half: number }) {
  const a: Point[] = [], b: Point[] = [], tone: number[] = [];
  at.forEach(([x, y], i) => {
    const p = at[Math.max(0, i - 1)], q = at[Math.min(COUNT - 1, i + 1)], dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy) || 1, r = width * wide[i], lit = Math.abs((dx * 0.94 - dy * 0.34) / d) ** 1.7;
    a.push([x - (dy / d) * r, y + (dx / d) * r]); b.push([x + (dy / d) * r, y - (dx / d) * r]);
    tone.push(Math.round(clamp(mix(1.4 + lit * 3.2, 6.2 + lit * 6 - (1 - wide[i]) * 5, soft(face[i] * 0.7 + 0.5)) * 3, 0, 48)));
  });
  const xy = (p: Point) => `${n(p[0])} ${n(p[1])}`, along = (from: number, to: number, side: number) => { let d = ""; for (let i = from; i <= to; i++) d += `${d ? "L" : "M"}${xy([mix(a[i][0], b[i][0], side), mix(a[i][1], b[i][1], side)])}`; return d; };
  return order.map(([from, to], k) => {
    if (to <= from) return null;
    // A swallow's tail at the end of the ribbon.
    const last = to === COUNT - 1, notch = COUNT - 4, end = last ? Math.max(from, notch) : to, edge = (x: number, y: number) => { let d = `M${xy(a[x])}`; for (let i = x + 1; i <= y; i++) d += `L${xy(a[i])}`; if (last && y === to) d += `L${xy(at[notch + 1])}`; for (let i = y; i >= x; i--) d += `L${xy(b[i])}`; return `${d}Z`; };
    const runs: [number, number][] = []; for (let i = from; i < end;) { let j = i + 1; while (j < end && tone[j] === tone[i]) j++; runs.push([i, j]); i = j; } if (last && end < to) runs.push([end, to]);
    return (
      <g key={k}>
        <path d={edge(from, to)} className="bk-ribbon-reveal-shade" transform={`translate(${n(1 + lift * 5)} ${n(2.5 + lift * 13)})`} opacity={n((0.26 - lift * 0.12) * 100) / 100} />
        {runs.map(([x, y], i) => <path key={i} d={edge(x, y)} style={{ fill: TONES[tone[x]], stroke: TONES[tone[x]] }} strokeWidth="0.6" />)}
        <path d={`${along(from, end, 0.07)}${along(from, end, 0.93)}`} className="bk-ribbon-reveal-hem" />
        <path d={along(from, end, 0.36)} className="bk-ribbon-reveal-shine" />
      </g>
    );
  });
}

export function RibbonReveal({ children, color, paper, keepRibbon = true, label = "Untie the ribbon", open, defaultOpen = false, onOpenChange, duration = 3.6, className = "", style, reducedMotion, paused }: Props) {
  const id = useId().replace(/[^\w-]/g, ""), still = useStill({ reducedMotion }), [now, setNow] = useOwn(open, defaultOpen, onOpenChange), [t, setT] = useState(defaultOpen || open ? 1 : 0), box = useRef<HTMLDivElement>(null), inside = useRef<HTMLDivElement>(null), pressed = useRef(false), done = t >= 1;
  const [size, setSize] = useState<Size>();
  useAtOnce(() => {
    const node = box.current; if (!node) return;
    const look = () => { const w = node.offsetWidth, h = node.offsetHeight; if (w && h) setSize((was) => (was?.w === w && was.h === h ? was : { w, h })); };
    look(); const watcher = new ResizeObserver(look); watcher.observe(node); return () => watcher.disconnect();
  }, []);
  useEffect(() => { if (still) setT(now ? 1 : 0); }, [now, still]);
  useFrame((_, step) => setT((was) => clamp(was + ((now ? 1 : -1.6) * step) / duration)), !still && !paused && (now ? t < 1 : t > 0));
  useEffect(() => { if (done && pressed.current) { pressed.current = false; inside.current?.focus({ preventScroll: true }); } }, [done]);
  const room = size ?? { w: 360, h: 230 }, halves = useMemo(() => [half(true, room), half(false, room)], [room.w, room.h]);
  const ready = () => halves.forEach((one) => one.ready());
  // One end is pulled first, so that loop goes first. The other follows, and then the knot has nothing left to hold.
  const right = ease(part(t, 0.01, 0.23)), left = ease(part(t, 0.1, 0.33)), knot = 1 - soft(part(t, 0.3, 0.39)), roll = part(t, 0.6, 0.98), pull = ease(roll), k = halves[0].size;
  const vars: BloomStyle = { ...(color ? { "--ribbon": color } : {}), ...(paper ? { "--wrap": paper } : {}), ...style };
  // The paper rolls back a little unevenly, as if by hand, and the roll goes behind the edge.
  const lean = Math.sin(roll * Math.PI) * 0.075, high = 100 * clamp(1 - pull * (1 + lean) - lean * 0.3), low = 100 * clamp(1 - pull + lean), curl = roll > 0 ? 30 * Math.sin(Math.PI * clamp(0.1 + roll * 0.9)) ** 0.6 : 0;
  return (
    <div className={`bk-ribbon-reveal ${className}`.trim()} style={vars} data-open={now || undefined}>
      <div ref={box} className="bk-ribbon-reveal-box">
        <div ref={inside} className="bk-ribbon-reveal-inside" tabIndex={-1} inert={!done || undefined}>{children}</div>
        {!done && <div className="bk-ribbon-reveal-wrap" aria-hidden="true">{(["left", "right"] as const).map((side) => (
          <div key={side} className="bk-ribbon-reveal-paper" data-side={side}>
            <i style={{ clipPath: `polygon(0 0, ${n(high)}% 0, ${n(low)}% 100%, 0 100%)` }} />
            {curl > 0.5 && <b style={{ left: `${n((high + low) / 2)}%`, width: curl, marginLeft: -curl * 0.5, transform: `skewX(${n((Math.atan(((low - high) / 100) * (room.w / 2) / room.h) * 180) / Math.PI)}deg)` }} />}
          </div>
        ))}</div>}
        {!size && !now && <div className="bk-ribbon-reveal-band" aria-hidden="true" />}
        {(size || !now) && (keepRibbon || !done) && <svg className="bk-ribbon-reveal-ribbon" aria-hidden="true" style={keepRibbon ? undefined : { opacity: 1 - part(t, 0.86, 1) }}>
          {halves.map((one, i) => <Strip key={i} cloth={one.at(t, i ? right : left, knot)} half={one.wide} />)}
          {knot > 0.02 && <g transform={`scale(${n(k * mix(1.25, 1, knot) * 100) / 100} ${n(k * knot * 100) / 100})`}>
            <defs><linearGradient id={`${id}k`} x1="0" y1="0" x2="1" y2="0.25"><stop offset="0" style={{ stopColor: TONES[9] }} /><stop offset="0.38" style={{ stopColor: TONES[39] }} /><stop offset="0.62" style={{ stopColor: TONES[27] }} /><stop offset="1" style={{ stopColor: TONES[6] }} /></linearGradient></defs>
            <path d="M-11 -13C-5 -17 7 -17 12 -12C15.4 -4 15 7 11 13C5 17 -7 17 -12 12C-15.6 4 -15 -7 -11 -13Z" className="bk-ribbon-reveal-shade" opacity="0.3" transform="translate(1 3)" />
            <path d="M-11 -13C-5 -17 7 -17 12 -12C15.4 -4 15 7 11 13C5 17 -7 17 -12 12C-15.6 4 -15 -7 -11 -13Z" fill={`url(#${id}k)`} />
            <path d="M-6 -14Q-9 0 -5 14M1 -15.4Q-1 0 2 15.4M7 -13Q10 -1 7 13" className="bk-ribbon-reveal-hem" />
          </g>}
        </svg>}
        {!done && <button type="button" className="bk-ribbon-reveal-bow" aria-label={label} aria-expanded={now} onPointerEnter={ready} onFocus={ready} onClick={() => { ready(); pressed.current = true; setNow(true); }} />}
      </div>
    </div>
  );
}
