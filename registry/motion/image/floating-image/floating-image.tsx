"use client";

import { useRef, type CSSProperties } from "react";
import { useActive, useStill, type MotionProps } from "../../motion-kit";
import "./floating-image.css";

type Props = MotionProps & {
  /** Works best with a see-through background. */
  src: string;
  /** Describes the picture. Leave it empty if it's only decoration. */
  alt: string;
  /** How far it rises and falls, in pixels. */
  range?: number;
  /** How far it drifts to the side, in pixels. */
  drift?: number;
  /** The most it leans, in degrees. */
  rotate?: number;
  /** Seconds for one rise and fall. */
  duration?: number;
  /** Shows a soft shadow underneath, which shrinks as the picture rises. */
  shadow?: boolean;
};

export function FloatingImage({ src, alt, range = 14, drift = 5, rotate = 2, duration = 6, shadow = true, className = "", style, disabled, reducedMotion, paused }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const still = useStill({ disabled, reducedMotion });
  const active = useActive(host, !still) && !paused;
  return (
    <div ref={host} className={`bk-floating-image ${className}`.trim()} style={{ ...style, "--range": `${range}px`, "--drift": `${drift}px`, "--rotate": `${rotate}deg`, "--time": `${duration}s` } as CSSProperties} data-still={still || undefined} data-paused={!active || undefined}>
      <span><img src={src} alt={alt} draggable={false} /></span>
      {shadow && <i aria-hidden="true" />}
    </div>
  );
}
