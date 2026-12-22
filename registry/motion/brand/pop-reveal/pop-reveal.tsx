"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { spring, pull, useActive, useEntrance, useFrame, useLatest, useStill, type MotionProps, type TimingProps } from "../../motion-kit";
import "./pop-reveal.css";

type Props = MotionProps & Pick<TimingProps, "delay" | "trigger" | "onAnimationStart" | "onAnimationComplete"> & {
  /** Anything: text, a logo or a picture. Several children pop in one after another. */
  children: ReactNode;
  /** How springy it is. 0 arrives without overshooting, and 1 wobbles. */
  bounce?: number;
  /** The size it starts at. */
  scale?: number;
  /** Seconds to arrive, before any wobble. */
  duration?: number;
  /** Degrees it turns as it arrives. */
  rotate?: number;
  /** Seconds between children. */
  stagger?: number;
};

export function PopReveal({ children, bounce = 0.3, scale = 0.72, duration = 0.45, rotate = 0, stagger = 0.08, delay = 0, trigger = "view", className = "", style, disabled, reducedMotion, paused, onAnimationStart, onAnimationComplete }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const still = useStill({ disabled, reducedMotion });
  const active = useActive(host, !still);
  const items = Array.isArray(children) ? children.flat() : [children];
  const live = useLatest({ bounce, scale, duration, rotate, stagger, delay });
  // A real spring. Less damping means more overshoot.
  const settle = duration * (1.4 + bounce * 3.4);
  const stage = useEntrance(host, { trigger, still, delay, length: settle + stagger * (items.length - 1), paused, onAnimationStart, onAnimationComplete });
  const springs = useRef<ReturnType<typeof spring>[]>([]), clock = useRef(0), was = useRef(stage);
  useFrame((_, step) => {
    const now = live.current, parts = host.current?.children;
    if (was.current !== "playing") { springs.current = []; clock.current = 0; was.current = "playing"; }
    clock.current += step;
    const pace = 4.6 / now.duration, stiffness = pace * pace, damping = 2 * pace * (1 - now.bounce * 0.78);
    for (let i = 0; i < (parts?.length ?? 0); i++) {
      const s = (springs.current[i] ??= spring()), part = parts![i] as HTMLElement;
      if (clock.current < now.delay + i * now.stagger) continue;
      pull(s, 1, stiffness, damping, step);
      part.style.opacity = String(Math.min(1, Math.max(0, s.value * 2.2)));
      part.style.transform = `scale(${(now.scale + (1 - now.scale) * s.value).toFixed(4)}) rotate(${((1 - s.value) * now.rotate).toFixed(3)}deg)`;
    }
  }, stage === "playing" && active && !paused);
  // Once it has arrived, nothing is left on the element to get in the way of your own styles.
  useEffect(() => {
    if (stage === "playing") return;
    was.current = stage;
    for (const part of host.current?.children ?? []) (part as HTMLElement).removeAttribute("style");
  }, [stage]);
  return (
    <div ref={host} className={`bk-pop-reveal ${className}`.trim()} style={style} data-stage={stage}>
      {items.map((item, i) => <span key={i}>{item}</span>)}
    </div>
  );
}
