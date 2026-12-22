"use client";

import { useEffect, useRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { pull, spring, useActive, useFrame, useLatest, useStill, type MotionProps } from "../../motion-kit";
import "./magnetic-button.css";

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "style" | "className" | "disabled"> & Omit<MotionProps, "disabled"> & {
  children: ReactNode;
  /** Makes it a link. */
  href?: string;
  /** How far it moves towards the pointer, from 0 to 1. */
  strength?: number;
  /** How close the pointer has to be, in pixels from the edge. */
  radius?: number;
  /** How firmly it springs back. */
  stiffness?: number;
  /** How soon it settles. Lower swings more. */
  damping?: number;
  /** Turns the button off. */
  disabled?: boolean;
};

export function MagneticButton({ children, href, strength = 0.3, radius = 70, stiffness = 220, damping = 17, className = "", style, disabled, reducedMotion, paused, ...props }: Props) {
  const host = useRef<HTMLSpanElement>(null), face = useRef<HTMLSpanElement>(null), words = useRef<HTMLSpanElement>(null);
  const still = useStill({ disabled, reducedMotion });
  const active = useActive(host, !still) && !paused;
  const live = useLatest({ strength, radius, stiffness, damping });
  const x = useRef(spring()), y = useRef(spring()), goal = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const node = host.current;
    if (!node || !active) return;
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      // Measured on the outer part, which never moves, so the place to click never moves either.
      const box = node.getBoundingClientRect(), { strength: pullBy, radius: reach } = live.current;
      const dx = event.clientX - box.left - box.width / 2, dy = event.clientY - box.top - box.height / 2;
      const gap = Math.hypot(Math.max(0, Math.abs(dx) - box.width / 2), Math.max(0, Math.abs(dy) - box.height / 2));
      const near = gap < reach ? 1 - (gap / Math.max(reach, 1)) ** 2 : 0;
      goal.current = { x: dx * pullBy * near, y: dy * pullBy * near };
    };
    const leave = () => { goal.current = { x: 0, y: 0 }; };
    document.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => { document.removeEventListener("pointermove", move); document.documentElement.removeEventListener("pointerleave", leave); };
  }, [active, live]);

  useFrame((_, step) => {
    const now = live.current;
    const a = pull(x.current, goal.current.x, now.stiffness, now.damping, step), b = pull(y.current, goal.current.y, now.stiffness, now.damping, step);
    if (!a && !b && !face.current?.style.transform && !goal.current.x) return;
    face.current!.style.transform = `translate(${x.current.value.toFixed(2)}px, ${y.current.value.toFixed(2)}px)`;
    words.current!.style.transform = `translate(${(x.current.value * 0.18).toFixed(2)}px, ${(y.current.value * 0.18).toFixed(2)}px)`;
  }, active);

  const inside = <span ref={face}><span ref={words} data-label>{children}</span></span>;
  return (
    <span ref={host} className={`bk-magnetic-button ${className}`.trim()} style={style}>
      {href && !disabled ? <a href={href}>{inside}</a> : <button type="button" disabled={disabled} {...props}>{inside}</button>}
    </span>
  );
}
