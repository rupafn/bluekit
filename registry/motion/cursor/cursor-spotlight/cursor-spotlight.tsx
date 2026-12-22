"use client";

import { useRef, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { clamp, pull, spring, useActive, useFrame, useLatest, useStill, type MotionProps } from "../../motion-kit";
import "./cursor-spotlight.css";

type Props = MotionProps & {
  /** Your content. It can still be clicked. */
  children: ReactNode;
  /** Shown only inside the light, such as the same words in another colour. Leave it out for light alone. */
  reveal?: ReactNode;
  /** The colour of the light. */
  color?: string;
  /** From the middle to the edge, in pixels. */
  radius?: number;
  /** How strong the light is, from 0 to 1. */
  opacity?: number;
  /** How gently it fades at the edge, from 0 to 1. */
  softness?: number;
};

export function CursorSpotlight({ children, reveal, color = "#CFE3FF", radius = 220, opacity = 0.5, softness = 0.85, className = "", style, disabled, reducedMotion, paused }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const still = useStill({ disabled, reducedMotion });
  const active = useActive(host, !still) && !paused;
  const x = useRef(spring()), y = useRef(spring()), on = useRef(spring()), goal = useRef({ x: 0, y: 0, on: 0 }), live = useLatest({ opacity });
  const move = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    goal.current = { x: event.clientX - box.left, y: event.clientY - box.top, on: 1 };
    if (on.current.value < 0.02) { x.current = spring(goal.current.x); y.current = spring(goal.current.y); }
  };
  const leave = () => { goal.current.on = 0; };
  useFrame((_, step) => {
    const to = goal.current, busy = [pull(x.current, to.x, 190, 26, step), pull(y.current, to.y, 190, 26, step), pull(on.current, to.on, 70, 17, step)].some(Boolean);
    if (!busy && !to.on && on.current.value === 0 && !host.current!.dataset.on) return;
    host.current!.style.setProperty("--at", `${x.current.value.toFixed(1)}px ${y.current.value.toFixed(1)}px`);
    host.current!.style.setProperty("--on", clamp(on.current.value * live.current.opacity).toFixed(3));
    host.current!.style.setProperty("--show", clamp(on.current.value).toFixed(3));
    host.current!.toggleAttribute("data-on", to.on === 1 || busy);
  }, active);
  // The curve has several steps, so the edge fades like real light and doesn't look like a ring.
  const hard = (1 - clamp(softness)) * 92;
  return (
    <div ref={host} className={`bk-cursor-spotlight ${className}`.trim()} style={{ ...style, "--light": color, "--radius": `${radius}px`, "--hard": `${hard}%`, "--mid": `${hard + (100 - hard) * 0.42}%` } as CSSProperties} data-still={still || undefined} onPointerMove={still ? undefined : move} onPointerDown={still ? undefined : move} onPointerLeave={leave} onPointerCancel={leave}>
      {children}
      {reveal ? <div aria-hidden="true" data-reveal>{reveal}</div> : null}
      <i aria-hidden="true" />
    </div>
  );
}
