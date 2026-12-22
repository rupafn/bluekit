"use client";

import { useRef, type CSSProperties } from "react";
import { clamp, useActive, useScroll, useStill, type MotionProps } from "../../motion-kit";
import "./parallax-image.css";

type Props = MotionProps & {
  src: string;
  /** Describes the picture. Leave it empty if it's only decoration. */
  alt: string;
  /** How differently the picture moves from the page. 0 is not at all, and 0.5 is a lot. */
  strength?: number;
  /** Moves slower than the page, as if far away, or faster, as if close. */
  direction?: "slower" | "faster";
  /** The width and height, such as "16 / 9", so the page doesn't move when the picture loads. */
  ratio?: string;
};

export function ParallaxImage({ src, alt, strength = 0.25, direction = "slower", ratio = "16 / 9", className = "", style, disabled, reducedMotion, paused }: Props) {
  const host = useRef<HTMLDivElement>(null), picture = useRef<HTMLImageElement>(null);
  const still = useStill({ disabled, reducedMotion });
  const active = useActive(host, !still, "200px") && !paused;
  const part = clamp(strength, 0, 0.8);
  useScroll(host, ({ top, height, view }) => {
    // -1 when it's about to come in at the bottom, 1 when it has just left at the top.
    const at = clamp(1 - (2 * (top + height)) / (view + height), -1, 1);
    // The picture is taller by exactly the distance it can move, so its edge never shows.
    if (picture.current) picture.current.style.transform = `translate3d(0, ${(((at * (direction === "slower" ? 1 : -1) * part) / 2 / (1 + part)) * 100).toFixed(3)}%, 0)`;
  }, active);
  return (
    <div ref={host} className={`bk-parallax-image ${className}`.trim()} style={{ aspectRatio: ratio, ...style, "--extra": still ? 0 : part } as CSSProperties}>
      <img ref={picture} src={src} alt={alt} draggable={false} />
    </div>
  );
}
