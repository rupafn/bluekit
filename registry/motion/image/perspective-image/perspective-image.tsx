"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { clamp, pull, spring, useActive, useFrame, useLatest, useStill, type MotionProps } from "../../motion-kit";
import "./perspective-image.css";

export type Layer = {
  src: string;
  /** How close it is. 0 is far away and stays still, and 1 is right in front. */
  depth: number;
};
type Props = MotionProps & {
  /** From the back to the front. Every layer after the first needs a see-through background. */
  layers: Layer[];
  /** Describes the whole scene. */
  alt: string;
  /** How far the nearest layer moves, in percent of the width. */
  strength?: number;
  /** Follows the pointer across the whole page, or only over the picture. */
  area?: "picture" | "page";
  /** How quickly it follows. */
  stiffness?: number;
  /** The width and height, such as "7 / 5". */
  ratio?: string;
};

export function PerspectiveImage({ layers, alt, strength = 4, area = "picture", stiffness = 60, ratio = "7 / 5", className = "", style, disabled, reducedMotion, paused }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const still = useStill({ disabled, reducedMotion });
  const active = useActive(host, !still) && !paused;
  const live = useLatest({ strength, stiffness, depths: layers.map((layer) => clamp(layer.depth)) });
  const x = useRef(spring()), y = useRef(spring()), goal = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const node = host.current;
    if (!node || !active) return;
    const move = (event: PointerEvent) => { const box = node.getBoundingClientRect(); goal.current = { x: clamp(((event.clientX - box.left) / box.width - 0.5) * 2, -1, 1), y: clamp(((event.clientY - box.top) / box.height - 0.5) * 2, -1, 1) }; };
    const leave = () => { goal.current = { x: 0, y: 0 }; };
    const target: HTMLElement = area === "page" ? document.documentElement : node;
    target.addEventListener("pointermove", move, { passive: true }); target.addEventListener("pointerdown", move, { passive: true }); target.addEventListener("pointerleave", leave);
    return () => { target.removeEventListener("pointermove", move); target.removeEventListener("pointerdown", move); target.removeEventListener("pointerleave", leave); };
  }, [active, area]);
  useFrame((_, step) => {
    const now = live.current, a = pull(x.current, goal.current.x, now.stiffness, 15, step), b = pull(y.current, goal.current.y, now.stiffness, 15, step);
    if (!a && !b) return;
    now.depths.forEach((depth, i) => { const node = host.current?.children[i] as HTMLElement | undefined; if (node) node.style.transform = `translate3d(${(-x.current.value * depth * now.strength).toFixed(3)}%, ${(-y.current.value * depth * now.strength * 0.45).toFixed(3)}%, 0) scale(var(--room))`; });
  }, active);
  return (
    <div ref={host} role="img" aria-label={alt} className={`bk-perspective-image ${className}`.trim()} style={{ aspectRatio: ratio, ...style }}>
      {/* Each layer is big enough that its edge never shows. */}
      {layers.map((layer, i) => <img key={i} src={layer.src} alt="" draggable={false} style={{ "--room": 1 + (clamp(layer.depth) * strength * 2.2) / 100 } as CSSProperties} />)}
    </div>
  );
}
