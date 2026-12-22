"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { curve, useEntrance, useStill, type MotionProps, type TimingProps } from "../../motion-kit";
import "./logo-draw.css";

type Props = MotionProps & TimingProps & {
  /** Your <svg>. Any path, line, circle or other shape inside it gets drawn. */
  children: ReactNode;
  /** Describes the logo. */
  label: string;
  /** The colour of the drawn line. Leave it out to use each shape's own colour. */
  strokeColor?: string;
  /** The thickness of the drawn line, in the units of the SVG. */
  strokeWidth?: number;
  /** Seconds between shapes. */
  stagger?: number;
  /** Fades the colours in after the lines, or leaves only the lines. */
  fill?: boolean;
};

export function LogoDraw({ children, label, strokeColor, strokeWidth = 1.5, stagger = 0.15, fill = true, duration = 1.6, delay = 0, easing = "gentle", trigger = "view", className = "", style, disabled, reducedMotion, paused, onAnimationStart, onAnimationComplete }: Props) {
  const host = useRef<HTMLDivElement>(null), count = useRef(1);
  const still = useStill({ disabled, reducedMotion });
  useEffect(() => {
    const shapes = [...(host.current?.querySelectorAll<SVGGeometryElement>(":is(path, line, polyline, polygon, circle, ellipse, rect):not(defs *, mask *, clipPath *)") ?? [])];
    count.current = Math.max(1, shapes.length);
    shapes.forEach((shape, i) => {
      // Counting every line as 1 long means short and long ones can share the same animation.
      const had = shape.getAttribute("pathLength"), own = getComputedStyle(shape), line = own.stroke !== "none" ? own.stroke : own.fill !== "none" ? own.fill : "currentColor";
      if (!had) shape.setAttribute("pathLength", "1");
      shape.setAttribute("data-draw", own.stroke !== "none" ? "line" : "shape");
      shape.style.setProperty("--i", String(i)); shape.style.setProperty("--ink", line);
    });
    return () => shapes.forEach((shape) => { shape.removeAttribute("pathLength"); shape.removeAttribute("data-draw"); shape.style.removeProperty("--i"); shape.style.removeProperty("--ink"); });
  }, [children]);
  const stage = useEntrance(host, { trigger, still, delay, length: duration + stagger * 6 + (fill ? 0.5 : 0), paused, onAnimationStart, onAnimationComplete });
  return (
    <div ref={host} role="img" aria-label={label} className={`bk-logo-draw ${className}`.trim()} style={{ ...style, "--time": `${duration}s`, "--wait": `${delay}s`, "--gap": `${stagger}s`, "--ease": curve(easing), "--line": strokeWidth, ...(strokeColor ? { "--color": strokeColor } : null) } as CSSProperties} data-stage={stage} data-fill={fill || undefined} data-paused={paused || undefined}>
      {children}
    </div>
  );
}
