"use client";

import { Children, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { curve, useLatest, useStill, type Easing, type MotionProps } from "../../motion-kit";
import "./scroll-reveal.css";

type Props = MotionProps & {
  /** Each child comes in on its own. */
  children: ReactNode;
  /** Where they come from. */
  direction?: "up" | "down" | "left" | "right" | "none";
  /** How far they travel, in pixels. */
  distance?: number;
  /** Seconds between children that appear together. */
  stagger?: number;
  /** Seconds for each child. */
  duration?: number;
  /** Seconds to wait first. */
  delay?: number;
  /** A name, or any CSS timing function. */
  easing?: Easing;
  /** How much of a child has to be on screen, from 0 to 1. */
  amount?: number;
  /** Plays again each time they come back into view. */
  repeat?: boolean;
  /** Runs when every child has been shown. */
  onAnimationComplete?: () => void;
};

export function ScrollReveal({ children, direction = "up", distance = 28, stagger = 0.08, duration = 0.8, delay = 0, easing = "smooth", amount = 0.2, repeat = false, className = "", style, disabled, reducedMotion, paused, onAnimationComplete }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const still = useStill({ disabled, reducedMotion });
  const [seen, setSeen] = useState<Record<number, number>>({});
  const complete = useLatest(onAnimationComplete), items = Children.toArray(children), count = items.length;
  useEffect(() => {
    const node = host.current;
    if (!node || still) return;
    const watcher = new IntersectionObserver((entries) => {
      // Children that arrive in the same moment go one after another. The order starts again for the next group.
      let turn = 0;
      const now: Record<number, number> = {}, gone: number[] = [];
      for (const entry of entries) {
        const i = [...node.children].indexOf(entry.target);
        if (entry.isIntersecting) { now[i] = turn++; if (!repeat) watcher.unobserve(entry.target); } else if (repeat) gone.push(i);
      }
      setSeen((all) => { const next = { ...now, ...all }; for (const i of gone) if (!(i in now)) delete next[i]; return next; });
    }, { threshold: amount });
    for (const child of node.children) watcher.observe(child);
    return () => watcher.disconnect();
  }, [still, amount, repeat, count]);
  const all = Object.keys(seen).length >= count;
  useEffect(() => { if (all && count) complete.current?.(); }, [all, count, complete]);
  const x = direction === "left" ? distance : direction === "right" ? -distance : 0, y = direction === "up" ? distance : direction === "down" ? -distance : 0;
  return (
    <div ref={host} className={`bk-scroll-reveal ${className}`.trim()} style={{ ...style, "--x": `${x}px`, "--y": `${y}px`, "--time": `${duration}s`, "--ease": curve(easing) } as CSSProperties} data-paused={paused || undefined}>
      {items.map((child, i) => <div key={i} data-stage={still ? "done" : i in seen ? "in" : "waiting"} style={{ animationDelay: `${(delay + (seen[i] ?? 0) * stagger).toFixed(3)}s` }}>{child}</div>)}
    </div>
  );
}
