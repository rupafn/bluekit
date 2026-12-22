"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { curve, useEntrance, useStill, type MotionProps, type TimingProps } from "../../motion-kit";
import "./logo-reveal.css";

type Props = MotionProps & TimingProps & {
  /** Your <svg>, or any picture. */
  children: ReactNode;
  /** Describes the logo. */
  label: string;
  /** How it appears. "assemble" brings in each shape of the SVG on its own, and the others uncover the whole logo. */
  effect?: "assemble" | "wipe" | "iris" | "slats";
  /** Seconds between shapes, for "assemble". */
  stagger?: number;
  /** The slant of the edge that uncovers it, in degrees, for "wipe" and "slats". */
  angle?: number;
};

export function LogoReveal({ children, label, effect = "assemble", stagger = 0.09, angle = 18, duration = 1, delay = 0, easing = "smooth", trigger = "view", className = "", style, disabled, reducedMotion, paused, onAnimationStart, onAnimationComplete }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const still = useStill({ disabled, reducedMotion });
  useEffect(() => {
    const svg = host.current?.querySelector("svg");
    if (!svg || effect !== "assemble") return;
    const shapes = [...svg.querySelectorAll<SVGGraphicsElement>(":is(path, line, polyline, polygon, circle, ellipse, rect, text):not(defs *, mask *, clipPath *)")], view = svg.viewBox.baseVal;
    const whole = view?.width ? { x: view.x + view.width / 2, y: view.y + view.height / 2, size: Math.max(view.width, view.height) } : null;
    shapes.forEach((shape, i) => {
      // Each shape comes from its own side of the logo, so they close in on the middle together.
      const box = shape.getBBox(), dx = whole ? (box.x + box.width / 2 - whole.x) / whole.size : 0, dy = whole ? (box.y + box.height / 2 - whole.y) / whole.size : 0;
      shape.setAttribute("data-part", "");
      shape.style.setProperty("--i", String(i)); shape.style.setProperty("--dx", `${(dx * (whole?.size ?? 0) * 0.55).toFixed(2)}px`); shape.style.setProperty("--dy", `${((dy * 0.55 + 0.08) * (whole?.size ?? 0)).toFixed(2)}px`); shape.style.setProperty("--spin", `${(dx * 40).toFixed(1)}deg`);
    });
    return () => shapes.forEach((shape) => { shape.removeAttribute("data-part"); for (const name of ["--i", "--dx", "--dy", "--spin"]) shape.style.removeProperty(name); });
  }, [children, effect]);
  const stage = useEntrance(host, { trigger, still, delay, length: duration + (effect === "assemble" ? stagger * 6 : 0), paused, onAnimationStart, onAnimationComplete });
  return (
    <div ref={host} role="img" aria-label={label} className={`bk-logo-reveal ${className}`.trim()} style={{ ...style, "--time": `${duration}s`, "--wait": `${delay}s`, "--gap": `${stagger}s`, "--ease": curve(easing), "--angle": `${90 + angle}deg` } as CSSProperties} data-stage={stage} data-effect={effect} data-paused={paused || undefined}>
      <div>{children}</div>
    </div>
  );
}
