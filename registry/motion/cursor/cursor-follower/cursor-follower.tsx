"use client";

import { useRef, useState, type PointerEvent, type ReactNode } from "react";
import { pull, spring, useActive, useFrame, useLatest, useStill, type MotionProps } from "../../motion-kit";
import "./cursor-follower.css";

type Props = MotionProps & {
  /** The area it works in. Add data-cursor="View" to anything inside to show that word while you're over it. */
  children: ReactNode;
  /** What follows the pointer: text, an icon or a picture. Leave it out for a dot. */
  follower?: ReactNode;
  /** The follower's colour. */
  color?: string;
  /** The colour of the words in it. */
  textColor?: string;
  /** Pixels between the pointer and the follower, so it never covers what you point at. */
  offset?: number;
  /** How quickly it catches up. */
  stiffness?: number;
  /** How soon it settles. Lower swings more. */
  damping?: number;
};

export function CursorFollower({ children, follower, color = "#18181B", textColor = "#FFFFFF", offset = 18, stiffness = 260, damping = 26, className = "", style, disabled, reducedMotion, paused }: Props) {
  const host = useRef<HTMLDivElement>(null), body = useRef<HTMLDivElement>(null);
  const still = useStill({ disabled, reducedMotion });
  const active = useActive(host, !still) && !paused;
  const [word, setWord] = useState<string | null>(null);
  const live = useLatest({ stiffness, damping, offset });
  const x = useRef(spring()), y = useRef(spring()), grow = useRef(spring()), goal = useRef({ x: 0, y: 0, on: 0 });
  const move = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect(), over = (event.target as Element).closest?.("[data-cursor]");
    goal.current = { x: event.clientX - box.left, y: event.clientY - box.top, on: 1 };
    if (grow.current.value < 0.02) { x.current = spring(goal.current.x); y.current = spring(goal.current.y); }
    setWord(over?.getAttribute("data-cursor") || null);
  };
  const leave = () => { goal.current.on = 0; setWord(null); };
  useFrame((_, step) => {
    const now = live.current, to = goal.current, busy = [pull(x.current, to.x, now.stiffness, now.damping, step), pull(y.current, to.y, now.stiffness, now.damping, step), pull(grow.current, to.on, 300, 27, step)].some(Boolean);
    if (!busy && !to.on && !body.current?.style.transform) return;
    // Stretches a touch in the direction it's moving.
    const speed = Math.min(0.22, Math.hypot(x.current.speed, y.current.speed) / 7000), angle = Math.atan2(y.current.speed, x.current.speed);
    const far = now.offset;
    body.current!.style.transform = `translate(${(x.current.value + far).toFixed(1)}px, ${(y.current.value + far).toFixed(1)}px) rotate(${angle.toFixed(3)}rad) scale(${((1 + speed) * Math.max(0, grow.current.value)).toFixed(3)}, ${((1 - speed) * Math.max(0, grow.current.value)).toFixed(3)}) rotate(${(-angle).toFixed(3)}rad)`;
  }, active);
  const shown = word ?? follower;
  return (
    <div ref={host} className={`bk-cursor-follower ${className}`.trim()} style={style} onPointerMove={still ? undefined : move} onPointerLeave={leave}>
      {children}
      {/* The normal pointer stays. This only keeps it company, and can't be clicked. */}
      {!still && <div ref={body} aria-hidden="true"><span style={{ backgroundColor: word || !follower || typeof follower === "string" ? color : undefined, color: textColor }} data-kind={word || typeof follower === "string" ? "words" : follower ? "custom" : "dot"}>{shown}</span></div>}
    </div>
  );
}
