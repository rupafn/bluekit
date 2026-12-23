"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { ease, mix, useActive, useFrame, useLatest, useStill, type MotionProps } from "../../../motion/motion-kit";
import { seeded, type BloomStyle } from "../../bloom-kit";
import "./butterfly-hover.css";

type Props = MotionProps & {
  /** What the butterfly rests on. */
  children: ReactNode;
  /** Where it sits. */
  perch?: "top left" | "top" | "top right" | "bottom left" | "bottom right";
  /** How wide its open wings are, in pixels. */
  size?: number;
  /** The colour of the wings. Leave it out to use --bloom-petal. */
  color?: string;
  /** The pattern on the wings. */
  species?: "painted" | "swallowtail" | "blue";
  /** How far it flies, in pixels. */
  range?: number;
  /** Seconds it takes to fly off. */
  duration?: number;
  /** Seconds it stays away once nobody is near. */
  away?: number;
  /** How close the pointer can come before it leaves, in pixels. */
  shy?: number;
  /** Runs when it takes off. */
  onLeave?: () => void;
  /** Runs when it has landed again. */
  onReturn?: () => void;
};
type Point = [x: number, y: number];
const SPOTS: Record<NonNullable<Props["perch"]>, Point> = { "top left": [0.08, 0], top: [0.5, 0], "top right": [0.92, 0], "bottom left": [0.08, 1], "bottom right": [0.92, 1] };
const curve = (p: Point[], t: number, k: 0 | 1) => { const u = 1 - t; return u * u * u * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t * t * t * p[3][k]; };

/* The right wings, drawn from the body at 0,0. The left ones are the same, turned over. */
const FORE = "M0 -6C10 -30 34 -56 64 -62C76 -64 82 -57 79 -47C75 -32 62 -14 42 -5C28 1 10 2 0 -1Z";
const HIND = { painted: "M0 0C16 -1 40 0 53 10C63 18 62 32 52 41C42 50 28 50 19 40C10 30 3 14 0 4Z", swallowtail: "M0 0C16 -1 40 0 51 10C60 19 57 30 50 37C48 43 50 55 45 64C42 66 40 62 40 56C39 50 38 46 34 45C20 42 6 18 0 4Z", blue: "M0 0C16 -1 38 0 50 9C60 17 59 31 49 39C39 47 25 45 17 36C9 27 3 14 0 4Z" };
const VEINS = "M1 -4C18 -20 42 -46 66 -58M1 -3C22 -16 50 -34 77 -47M1 -2C22 -9 46 -18 66 -26M1 -1C16 -3 32 -4 50 -10M34 -36C44 -33 52 -30 60 -20", HINDVEINS = "M1 1C18 4 38 8 55 15M1 2C16 10 34 22 55 33M1 3C12 14 24 32 38 46M1 3C8 16 14 28 22 42";

function Wing({ id, species }: { id: string; species: NonNullable<Props["species"]> }) {
  const edge = species === "blue" ? 0.9 : 1;
  return (
    <>
      <path d={HIND[species]} fill={`url(#${id}h)`} /><path d={HINDVEINS} className="bk-butterfly-hover-vein" />
      <path d={HIND[species]} fill="none" className="bk-butterfly-hover-edge" strokeWidth={4.6 * edge} clipPath={`url(#${id}k)`} />
      {species === "swallowtail" ? <><circle cx="41" cy="33" r="4.4" fill="var(--bloom-heart, #DDAE45)" /><path d="M37 31a4.4 4.4 0 0 1 8 1" fill="none" stroke="#3C5D8C" strokeWidth="2" /></> : [[50, 18], [52, 28], [45, 37], [34, 42]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={species === "blue" ? 1 : 1.7} fill="#FFF6EE" />)}
      <path d={FORE} fill={`url(#${id}f)`} /><path d={VEINS} className="bk-butterfly-hover-vein" />
      <path d={FORE} fill="none" className="bk-butterfly-hover-edge" strokeWidth={(species === "painted" ? 11 : 6.5) * edge} clipPath={`url(#${id}c)`} />
      {species === "painted" && <><path d="M30 -36C36 -38 42 -34 40 -28C34 -26 28 -30 30 -36ZM50 -43C56 -45 60 -40 58 -35C52 -33 47 -38 50 -43Z" className="bk-butterfly-hover-mark" />{[[67, -55, 2.6], [73, -47, 2], [68, -36, 1.8], [60, -25, 1.6], [49, -14, 1.4]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill="#FFF6EE" />)}</>}
      {species === "swallowtail" && <path d="M22 -28L30 -9M36 -42L46 -14M50 -52L60 -26" className="bk-butterfly-hover-mark" fill="none" strokeWidth="3.4" />}
    </>
  );
}

export function ButterflyHover({ children, perch = "top right", size = 58, color, species = "painted", range = 150, duration = 1.9, away = 1.6, shy = 14, onLeave, onReturn, className = "", style, disabled, reducedMotion, paused }: Props) {
  const id = useId().replace(/[^\w-]/g, ""), host = useRef<HTMLDivElement>(null), bug = useRef<HTMLSpanElement>(null), turn = useRef<HTMLSpanElement>(null), right = useRef<SVGGElement>(null), left = useRef<SVGGElement>(null);
  const still = useStill({ disabled, reducedMotion }), active = useActive(host, !still, "120px") && !paused;
  const live = useLatest({ range, duration, away, onLeave, onReturn, perch });
  const fly = useRef({ state: "rest" as "rest" | "leaving" | "gone" | "coming", clock: 0, near: false, beat: 0, wing: 0.24, path: [] as Point[], count: 1, heading: 0, idle: 0 });
  const scare = (near: boolean) => { fly.current.near = near; };

  // Notices a pointer that comes close, before it touches the content.
  useEffect(() => {
    const node = host.current;
    if (!node || !active) return;
    const move = (e: PointerEvent) => { if (e.pointerType === "touch") return; const b = node.getBoundingClientRect(); scare(e.clientX > b.left - shy && e.clientX < b.right + shy && e.clientY > b.top - shy && e.clientY < b.bottom + shy); };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [active, shy]);

  /** A new way out each time: up and to one side, never straight. */
  const plan = (out: boolean) => {
    const f = fly.current, rand = seeded(f.count++ * 5 + 2), { range, perch } = live.current, side = perch.includes("left") ? -1 : perch.includes("right") ? 1 : rand() > 0.5 ? 1 : -1;
    const end: Point = [side * range * rand(0.45, 0.8), -range * rand(0.75, 1)];
    const there: Point[] = [[0, 0], [side * range * rand(-0.5, -0.2), -range * rand(0.3, 0.45)], [side * range * rand(0.5, 0.95), -range * rand(0.25, 0.5)], end];
    if (out) return there;
    const from = f.path[3] ?? end;
    return [from, [from[0] * rand(0.1, 0.5), from[1] * rand(1, 1.25)], [-side * range * rand(0.12, 0.3), -range * rand(0.3, 0.45)], [0, 0]] as Point[];
  };
  useFrame((_, step) => {
    const f = fly.current, { duration, away } = live.current; f.clock += step;
    let x = 0, y = 0, tilt = 0, lift = 1, fade = 1;
    if (f.state === "rest" && f.near) { f.state = "leaving"; f.clock = 0; f.path = plan(true); live.current.onLeave?.(); }
    if (f.state === "gone" && f.near) f.clock = 0;
    if (f.state === "gone" && f.clock > away) { f.state = "coming"; f.clock = 0; f.path = plan(false); }
    if (f.state === "leaving" || f.state === "coming") {
      const out = f.state === "leaving", time = duration * (out ? 1 : 1.35), raw = Math.min(1, f.clock / time), t = out ? 1 - (1 - raw) ** 1.7 : ease(raw) * 0.55 + (1 - (1 - raw) ** 2.2) * 0.45;
      x = curve(f.path, t, 0); y = curve(f.path, t, 1);
      const ahead = Math.min(1, t + 0.02), dx = curve(f.path, ahead, 0) - x, dy = curve(f.path, ahead, 1) - y;
      const heading = Math.abs(dx) + Math.abs(dy) > 0.01 ? Math.max(-62, Math.min(62, (Math.atan2(dx, -dy) * 180) / Math.PI)) : f.heading;
      f.heading += (heading - f.heading) * Math.min(1, step * 7);
      // Each beat of the wings lifts the body a little, and it sinks between beats.
      const speed = mix(12, 7.6, raw), settle = out ? 1 : 1 - Math.max(0, (raw - 0.86) / 0.14);
      f.beat += step * speed * Math.PI * 2 * 0.62;
      f.wing = 0.52 + 0.46 * Math.sin(f.beat) * settle; y -= Math.sin(f.beat - 0.9) * 5.5 * settle; x += Math.sin(f.beat * 0.31) * 6 * settle * Math.sin(raw * Math.PI);
      tilt = f.heading * settle; lift = 1 + 0.14 * Math.sin(raw * Math.PI); fade = out ? 1 - Math.max(0, (raw - 0.72) / 0.28) : Math.min(1, raw / 0.2);
      if (raw >= 1) { f.clock = 0; if (out) f.state = "gone"; else { f.state = "rest"; f.idle = 0; live.current.onReturn?.(); } }
    } else if (f.state === "gone") fade = 0;
    else {
      // At rest it opens and closes its wings slowly a few times, then sits still until something happens.
      f.idle += step; const calm = Math.max(0, 1 - f.idle / 9), target = 0.86 - 0.5 * (0.5 - 0.5 * Math.cos(f.idle * 1.5)) * calm;
      f.wing += (target - f.wing) * Math.min(1, step * 5); f.heading *= 0.9; tilt = f.heading;
    }
    if (bug.current) { bug.current.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${lift.toFixed(3)})`; bug.current.style.opacity = fade.toFixed(3); }
    if (turn.current) turn.current.style.transform = `rotate(${tilt.toFixed(1)}deg)`;
    const wide = Math.max(0.1, f.wing), skew = (1 - wide) * 7;
    right.current?.setAttribute("transform", `scale(${wide.toFixed(3)} 1) skewY(${(-skew).toFixed(2)})`); left.current?.setAttribute("transform", `scale(${(-wide).toFixed(3)} 1) skewY(${(-skew).toFixed(2)})`);
  }, active);

  const [px, py] = SPOTS[perch], vars: BloomStyle = { ...(color ? { "--bloom-petal": color, "--bloom-petal-deep": `color-mix(in srgb, ${color} 60%, #3A1230)` } : {}), ...style };
  return (
    <div ref={host} className={`bk-butterfly-hover ${className}`.trim()} style={vars} onFocus={() => scare(true)} onBlur={() => scare(false)}
      onPointerDown={(e) => { if (e.pointerType === "touch") { scare(true); setTimeout(() => scare(false), 600); } }}>
      {children}
      <span className="bk-butterfly-hover-perch" style={{ left: `${px * 100}%`, top: `${py * 100}%`, width: size, height: size }} aria-hidden="true">
        <span ref={bug}><span ref={turn}>
          <svg viewBox="-84 -74 168 148">
            <defs>
              <radialGradient id={`${id}f`} gradientUnits="userSpaceOnUse" cx="4" cy="-6" r="86"><stop offset="0" style={{ stopColor: "var(--bloom-petal-deep, #A34F69)" }} /><stop offset="0.4" style={{ stopColor: "var(--bloom-petal, #D58CA0)" }} /><stop offset="1" style={{ stopColor: "color-mix(in srgb, var(--bloom-petal, #D58CA0) 55%, #FFF3EA)" }} /></radialGradient>
              <radialGradient id={`${id}h`} gradientUnits="userSpaceOnUse" cx="4" cy="4" r="62"><stop offset="0" style={{ stopColor: "var(--bloom-petal-deep, #A34F69)" }} /><stop offset="0.55" style={{ stopColor: "color-mix(in srgb, var(--bloom-petal, #D58CA0) 80%, #FFF3EA)" }} /><stop offset="1" style={{ stopColor: "var(--bloom-petal, #D58CA0)" }} /></radialGradient>
              <clipPath id={`${id}c`}><path d={FORE} /></clipPath><clipPath id={`${id}k`}><path d={HIND[species]} /></clipPath>
            </defs>
            <g ref={left} transform="scale(-0.86 1)"><Wing id={id} species={species} /></g><g ref={right} transform="scale(0.86 1)"><Wing id={id} species={species} /></g>
            <path d="M-1 -17C-5 -30 -10 -38 -17 -43M1 -17C5 -30 10 -38 17 -43" fill="none" stroke="#3A2B30" strokeWidth="1.3" strokeLinecap="round" /><circle cx="-17.4" cy="-43.4" r="1.9" fill="#3A2B30" /><circle cx="17.4" cy="-43.4" r="1.9" fill="#3A2B30" />
            <path d="M0 -19C3.4 -19 4 -15.4 3 -13C5 -9 4.6 -2 2.8 2C3.6 14 2 27 0 33C-2 27 -3.6 14 -2.8 2C-4.6 -2 -5 -9 -3 -13C-4 -15.4 -3.4 -19 0 -19Z" fill="#3A2B30" /><path d="M-2 5Q0 6.4 2 5M-2 10Q0 11.4 2 10M-1.8 15Q0 16.4 1.8 15M-1.5 20Q0 21.2 1.5 20" fill="none" stroke="#9B7E72" strokeWidth="0.9" /><path d="M-1.4 -10Q-1.8 -5 -1 -1" fill="none" stroke="#B9998A" strokeWidth="1" strokeLinecap="round" />
          </svg>
        </span></span>
      </span>
    </div>
  );
}
