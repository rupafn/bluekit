"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";
import { pull, spring, useActive, useFrame, useLatest, useStill, type MotionProps } from "../../motion-kit";
import "./tilt-card.css";

type Props = MotionProps & {
  /** Anything. Add data-lift="40" to an element inside to raise it that many pixels towards you. */
  children: ReactNode;
  /** The most it turns, in degrees. */
  tilt?: number;
  /** How far away you seem to be, in pixels. Smaller looks more dramatic. */
  perspective?: number;
  /** How strong the reflection is, from 0 to 1. 0 turns it off. */
  glare?: number;
  /** How firmly it springs back. */
  stiffness?: number;
  /** How soon it settles. Lower swings more. */
  damping?: number;
};

export function TiltCard({ children, tilt = 11, perspective = 1000, glare = 0.35, stiffness = 170, damping = 14, className = "", style, disabled, reducedMotion, paused }: Props) {
  const host = useRef<HTMLDivElement>(null), card = useRef<HTMLDivElement>(null), light = useRef<HTMLElement>(null);
  const still = useStill({ disabled, reducedMotion });
  const active = useActive(host, !still) && !paused;
  const live = useLatest({ tilt, glare, stiffness, damping });
  const x = useRef(spring()), y = useRef(spring()), up = useRef(spring()), goal = useRef({ x: 0, y: 0, up: 0 });
  const move = (event: PointerEvent<HTMLElement>) => { const box = event.currentTarget.getBoundingClientRect(); goal.current = { x: ((event.clientX - box.left) / box.width - 0.5) * 2, y: ((event.clientY - box.top) / box.height - 0.5) * 2, up: 1 }; };
  const leave = () => { goal.current = { x: 0, y: 0, up: 0 }; };
  useFrame((_, step) => {
    const now = live.current, to = goal.current, busy = [pull(x.current, to.x, now.stiffness, now.damping, step), pull(y.current, to.y, now.stiffness, now.damping, step), pull(up.current, to.up, now.stiffness, now.damping + 8, step)].some(Boolean);
    const node = card.current!;
    if (!busy && !to.up) { if (node.style.transform) { node.style.transform = ""; node.removeAttribute("data-up"); if (light.current) light.current.style.opacity = "0"; } return; }
    if (!node.hasAttribute("data-up")) { node.setAttribute("data-up", ""); }
    node.style.transform = `rotateX(${(-y.current.value * now.tilt).toFixed(3)}deg) rotateY(${(x.current.value * now.tilt).toFixed(3)}deg) translateZ(${(up.current.value * 14).toFixed(2)}px)`;
    node.style.setProperty("--shadow", `${(-x.current.value * 16).toFixed(1)}px ${(22 - y.current.value * 14).toFixed(1)}px`);
    node.querySelectorAll<HTMLElement>("[data-lift]").forEach((part) => { part.style.transform = `translateZ(${(Number(part.dataset.lift) * up.current.value).toFixed(1)}px)`; });
    if (light.current) {
      // A band of light that slides across as the card turns, like a window reflected in glass.
      light.current.style.opacity = String(now.glare * up.current.value);
      light.current.style.backgroundPosition = `${(50 - x.current.value * 42 - y.current.value * 18).toFixed(1)}% 50%`;
    }
  }, active);
  return (
    <div ref={host} className={`bk-tilt-card ${className}`.trim()} style={{ perspective, ...style }} onPointerMove={still ? undefined : move} onPointerDown={still ? undefined : move} onPointerLeave={leave} onPointerCancel={leave}>
      <div ref={card}>{children}{glare > 0 && <i ref={light} aria-hidden="true" />}</div>
    </div>
  );
}
