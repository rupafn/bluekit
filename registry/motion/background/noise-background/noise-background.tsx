"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { clamp, useActive, useStill, type MotionProps } from "../../motion-kit";
import "./noise-background.css";

type Props = MotionProps & {
  /** How strong the grain is, from 0 to 1. */
  intensity?: number;
  /** The size of a grain, in pixels. */
  size?: number;
  /** Changes each second. Kept to 16, so it stays a texture and never flickers. */
  speed?: number;
  /** Grey grain, or grain with a little colour in it like film. */
  tint?: "grey" | "film";
  /** Shown under the grain. Give it a colour or a picture. */
  children?: ReactNode;
};

export function NoiseBackground({ intensity = 0.3, size = 1, speed = 10, tint = "grey", children, className = "", style, disabled, reducedMotion, paused }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const still = useStill({ disabled, reducedMotion });
  const active = useActive(host, !still) && !paused;
  const [grain, setGrain] = useState("");
  // One small square of grain is made once, then moved around. That costs almost nothing.
  useEffect(() => {
    const side = 192, canvas = Object.assign(document.createElement("canvas"), { width: side, height: side }), c = canvas.getContext("2d")!, data = c.createImageData(side, side);
    for (let i = 0; i < data.data.length; i += 4) {
      // Adding random numbers gives mostly middle greys with a few strong grains, as film has.
      const g = () => ((Math.random() + Math.random() + Math.random()) / 3 - 0.5) * 2, base = g();
      const each = tint === "film" ? [base * 0.7 + g() * 0.5, base * 0.7 + g() * 0.5, base * 0.7 + g() * 0.5] : [base, base, base];
      each.forEach((v, k) => { data.data[i + k] = v > 0 ? 255 : tint === "film" ? 40 : 0; });
      data.data[i + 3] = Math.min(255, Math.abs(base) * 255);
    }
    c.putImageData(data, 0, 0);
    setGrain(`url(${canvas.toDataURL()})`);
  }, [tint]);
  return (
    <div ref={host} className={`bk-noise-background ${className}`.trim()} style={style} data-paused={!active || undefined}>
      {children}
      <i aria-hidden="true" style={{ backgroundImage: grain, backgroundSize: 192 * Math.max(0.5, size), opacity: clamp(intensity) * 0.6, "--time": `${8 / Math.min(16, Math.max(1, speed))}s` } as CSSProperties} />
    </div>
  );
}
