"use client";

import { useRef, useState, type CSSProperties } from "react";
import { curve, useEntrance, useStill, type MotionProps, type TimingProps } from "../../motion-kit";
import "./image-reveal.css";

type Props = MotionProps & TimingProps & {
  src: string;
  /** Describes the picture. Leave it empty if it's only decoration. */
  alt: string;
  /** How it opens. */
  shape?: "right" | "left" | "up" | "down" | "middle" | "circle" | "blinds";
  /** How much bigger the picture starts. It settles to its real size as it opens. */
  zoom?: number;
  /** The width and height, such as "4 / 5", so the page doesn't move when the picture loads. */
  ratio?: string;
};

export function ImageReveal({ src, alt, shape = "right", zoom = 1.18, ratio = "4 / 5", duration = 1.2, delay = 0, easing = "sharp", trigger = "view", className = "", style, disabled, reducedMotion, paused, onAnimationStart, onAnimationComplete }: Props) {
  const host = useRef<HTMLDivElement>(null);
  // Waits for the picture, so it never opens onto nothing. A broken one doesn't hold things up.
  const [loaded, setLoaded] = useState(false);
  const still = useStill({ disabled, reducedMotion });
  const stage = useEntrance(host, { trigger, still, delay, length: duration * (shape === "blinds" ? 1.35 : 1), paused: paused || !loaded, onAnimationStart, onAnimationComplete });
  const check = (node: HTMLImageElement | null) => { if (node?.complete) setLoaded(true); };
  return (
    <div ref={host} className={`bk-image-reveal ${className}`.trim()} style={{ aspectRatio: ratio, ...style, "--time": `${duration}s`, "--wait": `${delay}s`, "--ease": curve(easing), "--zoom": zoom } as CSSProperties} data-stage={stage === "playing" && !loaded ? "waiting" : stage} data-shape={shape} data-paused={paused || undefined}>
      <div><img ref={check} src={src} alt={alt} draggable={false} onLoad={() => setLoaded(true)} onError={() => setLoaded(true)} /></div>
      {shape === "blinds" && stage !== "done" && stage !== "idle" && <span aria-hidden="true">{[0, 1, 2, 3, 4].map((i) => <i key={i} style={{ "--i": i } as CSSProperties}><img src={src} alt="" /></i>)}</span>}
    </div>
  );
}
