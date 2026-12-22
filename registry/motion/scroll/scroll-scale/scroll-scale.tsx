"use client";

import { useRef, type ReactNode } from "react";
import { clamp, ease, mix, useActive, useScroll, useStill, type MotionProps } from "../../motion-kit";
import "./scroll-scale.css";

type Props = MotionProps & {
  children: ReactNode;
  /** The size when it first appears. */
  from?: number;
  /** The size when it's fully in view. */
  to?: number;
  /** The corner radius at the start, in pixels. It becomes radiusTo. */
  radius?: number;
  /** The corner radius at the end, in pixels. */
  radiusTo?: number;
  /** Where the top of the element is when it starts: 1 is the bottom of the screen and 0 is the top. */
  start?: number;
  /** Where the top of the element is when it finishes. */
  end?: number;
};

export function ScrollScale({ children, from = 0.72, to = 1, radius = 28, radiusTo = 8, start = 1, end = 0.25, className = "", style, disabled, reducedMotion, paused }: Props) {
  const host = useRef<HTMLDivElement>(null), body = useRef<HTMLDivElement>(null);
  const still = useStill({ disabled, reducedMotion });
  const active = useActive(host, !still, "200px") && !paused;
  useScroll(host, ({ top, view }) => {
    const part = ease(clamp((view * start - top) / Math.max(1, view * (start - end)))), size = mix(from, to, part);
    if (!body.current) return;
    // Only the inside changes size, so nothing else on the page moves.
    body.current.style.transform = `scale(${size.toFixed(4)})`;
    body.current.style.borderRadius = `${(mix(radius, radiusTo, part) / size).toFixed(1)}px`;
  }, active);
  return <div ref={host} className={`bk-scroll-scale ${className}`.trim()} style={style}><div ref={body} style={{ borderRadius: radiusTo }}>{children}</div></div>;
}
