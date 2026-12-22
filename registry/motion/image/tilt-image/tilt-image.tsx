"use client";

import { useRef, type PointerEvent } from "react";
import { pull, spring, useActive, useFrame, useLatest, useStill, type MotionProps } from "../../motion-kit";
import "./tilt-image.css";

type Props = MotionProps & {
  src: string;
  /** Describes the picture. Leave it empty if it's only decoration. */
  alt: string;
  /** The most it turns, in degrees. */
  tilt?: number;
  /** How far away you seem to be, in pixels. Smaller looks more dramatic. */
  perspective?: number;
  /** How much bigger the picture gets inside its frame while you're over it. */
  zoom?: number;
  /** Turns towards the pointer, or away from it. */
  direction?: "towards" | "away";
  /** How firmly it follows. */
  stiffness?: number;
  /** How soon it settles. Lower swings more. */
  damping?: number;
};

export function TiltImage({ src, alt, tilt = 9, perspective = 900, zoom = 1.06, direction = "towards", stiffness = 120, damping = 18, className = "", style, disabled, reducedMotion, paused }: Props) {
  const host = useRef<HTMLDivElement>(null), frame = useRef<HTMLDivElement>(null), picture = useRef<HTMLImageElement>(null);
  const still = useStill({ disabled, reducedMotion });
  const active = useActive(host, !still) && !paused;
  const live = useLatest({ tilt, zoom, direction, stiffness, damping });
  const x = useRef(spring()), y = useRef(spring()), near = useRef(spring()), goal = useRef({ x: 0, y: 0, near: 0 });
  const move = (event: PointerEvent<HTMLElement>) => {
    // The outer box doesn't turn, so measuring it gives steady numbers.
    const box = event.currentTarget.getBoundingClientRect();
    goal.current = { x: ((event.clientX - box.left) / box.width - 0.5) * 2, y: ((event.clientY - box.top) / box.height - 0.5) * 2, near: 1 };
  };
  const leave = () => { goal.current = { x: 0, y: 0, near: 0 }; };
  useFrame((_, step) => {
    const now = live.current, to = goal.current, side = now.direction === "towards" ? 1 : -1;
    const busy = [pull(x.current, to.x, now.stiffness, now.damping, step), pull(y.current, to.y, now.stiffness, now.damping, step), pull(near.current, to.near, now.stiffness, now.damping + 6, step)].some(Boolean);
    if (!busy && !to.near && !frame.current?.style.transform) return;
    frame.current!.style.transform = `rotateX(${(-y.current.value * now.tilt * side).toFixed(3)}deg) rotateY(${(x.current.value * now.tilt * side).toFixed(3)}deg)`;
    // The picture slides the other way behind its frame, like a view through a window.
    const spare = (now.zoom - 1) * 45;
    picture.current!.style.transform = `scale(${(1 + (now.zoom - 1) * near.current.value).toFixed(4)}) translate(${(-x.current.value * spare * near.current.value * side).toFixed(3)}%, ${(-y.current.value * spare * near.current.value * side).toFixed(3)}%)`;
    if (!busy && !to.near) { frame.current!.style.transform = ""; picture.current!.style.transform = ""; }
  }, active);
  return (
    <div ref={host} className={`bk-tilt-image ${className}`.trim()} style={{ perspective, ...style }} onPointerMove={still ? undefined : move} onPointerDown={still ? undefined : move} onPointerLeave={leave} onPointerCancel={leave}>
      <div ref={frame}><img ref={picture} src={src} alt={alt} draggable={false} /></div>
    </div>
  );
}
