"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useStill, type MotionProps } from "../../../motion/motion-kit";
import { Sprig, type SprigKind } from "../../bloom-plants";
import type { BloomStyle } from "../../bloom-kit";
import "./pressed-flowers.css";

export type Specimen = {
  kind: SprigKind;
  /** Which edge it's near. */
  side: "left" | "right";
  /** How far down, from 0 to 100. */
  at: number;
  /** Its own size, next to the others. */
  scale?: number;
  /** How far it leans, in degrees. */
  turn?: number;
  /** A small handwritten note under it, such as Mill Lane, June. */
  note?: string;
};
type Props = Omit<MotionProps, "paused"> & {
  /** The page or article they're pressed into. */
  children: ReactNode;
  /** Which plants go where. Leave it out for a mixed set. */
  specimens?: Specimen[];
  /** The kinds in the mixed set. */
  varieties?: SprigKind[];
  /** How many there are in the mixed set. */
  count?: number;
  /** The size of all of them. 1 is about 220 pixels tall. */
  scale?: number;
  /** How strong the colours are, from 0 to 1. Lower looks older. */
  opacity?: number;
  /** Seconds each one takes to settle on the page. */
  duration?: number;
  /** Room kept free at each side, in pixels. The plants sit in it, so they never cover words. */
  gutter?: number;
};

function Pressed({ specimen: { kind, side, at, scale = 1, turn = 0, note }, seed, size, still }: { specimen: Specimen; seed: number; size: number; still: boolean }) {
  const host = useRef<HTMLDivElement>(null), [seen, setSeen] = useState(false);
  useEffect(() => {
    if (still) return;
    const watcher = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { watcher.disconnect(); setSeen(true); } }, { threshold: 0.3 });
    watcher.observe(host.current!);
    return () => watcher.disconnect();
  }, [still]);
  const height = 220 * scale * size;
  return (
    <div ref={host} className="bk-pressed-flowers-one" data-side={side} data-seen={seen || still || undefined} style={{ top: `${at}%`, width: height * 0.8, height }}>
      <svg viewBox="-88 -206 176 220" style={{ transform: `rotate(${turn}deg)` }}><g className="bk-pressed-flowers-shade"><Sprig kind={kind} seed={seed} height={190} /></g><g className="bk-pressed-flowers-plant"><Sprig kind={kind} seed={seed} height={190} /></g></svg>
      {note && <span>{note}</span>}
    </div>
  );
}

export function PressedFlowers({ children, specimens, varieties = ["chrysanthemum", "violet", "lily", "carnation"], count = 5, scale = 1, opacity = 0.86, duration = 1.5, gutter = 150, className = "", style, disabled, reducedMotion }: Props) {
  const still = useStill({ disabled, reducedMotion });
  const list = specimens ?? Array.from({ length: count }, (_, i): Specimen => ({ kind: varieties[i % varieties.length], side: i % 2 ? "left" : "right", at: (i / Math.max(1, count)) * 92 + 2, scale: [1, 0.82, 0.92, 1.06][i % 4], turn: (i % 2 ? 1 : -1) * [8, 13, 5][i % 3] }));
  const vars: BloomStyle = { "--gutter": `${gutter}px`, "--strong": opacity, "--time": `${still ? 0 : duration}s`, ...style };
  return (
    <div className={`bk-pressed-flowers ${className}`.trim()} style={vars}>
      <div className="bk-pressed-flowers-page"><div aria-hidden="true">{list.map((s, i) => <Pressed key={i} specimen={s} seed={i * 2 + (s.side === "left" ? 3 : 2)} size={scale} still={still} />)}</div>{children}</div>
    </div>
  );
}
