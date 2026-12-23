"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { clamp, curve, useStill, type Easing, type MotionProps } from "../../../motion/motion-kit";
import type { BloomStyle } from "../../bloom-kit";
import "./embroidery-progress.css";

type Props = Omit<MotionProps, "disabled" | "paused"> & {
  /** How far along it is. */
  value: number;
  /** The value that means finished. */
  max?: number;
  /** What's making progress, such as Uploading photos. Screen readers hear it too. */
  label: ReactNode;
  /** Shows the number at the end of the label. */
  showValue?: boolean;
  /** Turns the value into words, such as 3 of 8 rows. */
  format?: (value: number, max: number) => string;
  /** The stitch. */
  stitch?: "running" | "back" | "cross" | "chain" | "feather" | "satin";
  /** The colour of the thread. Leave it out to use --bloom-petal-deep. */
  thread?: string;
  /** The colour of the cloth. Leave it out to use --bloom-surface. */
  cloth?: string;
  /** Shows the needle at the end of the thread. */
  needle?: boolean;
  /** Seconds the thread takes to reach a new value. */
  duration?: number;
  /** How it speeds up and slows down. */
  easing?: Easing;
};

/** One repeat of each stitch: how wide it is, the threads in it, and the holes they go through. */
const STITCHES: Record<NonNullable<Props["stitch"]>, { wide: number; threads: string[]; holes: [number, number][] }> = {
  running: { wide: 19, threads: ["M4 14.4Q9.5 13.2 15 14.2"], holes: [[3, 14.5], [16, 14.2]] },
  back: { wide: 14, threads: ["M1.4 14.4Q7 13 12.6 14.2"], holes: [[0, 14.4], [14, 14.4]] },
  cross: { wide: 16, threads: ["M3 19.6Q8.4 13.4 13 8.4", "M3.2 8.2Q8 14.6 13.2 19.8"], holes: [[2.4, 20.2], [13.6, 7.8], [2.6, 7.6], [13.8, 20.4]] },
  chain: { wide: 15, threads: ["M1 14C5 7.6 12 8.2 15.4 13.2", "M1 14C5 20.4 12 19.8 15.4 14.8"], holes: [[0.6, 14], [15.6, 14]] },
  feather: { wide: 26, threads: ["M1 14Q5 13.4 9 9.6", "M-3 6.4Q2 14.4 13 14", "M12 14Q18 14.4 22 18.6", "M9.6 21.8Q15 14.4 27 14"], holes: [[9.6, 9], [22.6, 19.2]] },
  satin: { wide: 9, threads: ["M0.6 20.4Q2.4 14 4 7.6", "M5.1 20.6Q7 14 8.5 7.4"], holes: [[0.4, 21], [4.2, 7]] },
};

export function EmbroideryProgress({ value, max = 100, label, showValue = true, format, stitch = "back", thread, cloth, needle = true, duration = 0.9, easing = "smooth", className = "", style, reducedMotion }: Props) {
  const id = useId().replace(/[^\w-]/g, ""), still = useStill({ reducedMotion }), part = max > 0 ? clamp(value / max) : 0, { wide, threads, holes } = STITCHES[stitch];
  const said = format ? format(value, max) : `${Math.round(part * 100)}%`, thick = stitch === "satin" ? 3.9 : 3.1;
  // The needle dips while thread is being pulled, and rests when nothing changes.
  const [sewing, setSewing] = useState(false), before = useRef(part);
  useEffect(() => {
    if (before.current === part) return;
    before.current = part;
    if (still) return;
    setSewing(true);
    const timer = setTimeout(() => setSewing(false), duration * 1000);
    return () => clearTimeout(timer);
  }, [part, still, duration]);
  const vars: BloomStyle = { ...(thread ? { "--thread": thread } : {}), ...(cloth ? { "--cloth": cloth } : {}), "--part": part, "--time": `${still ? 0 : duration}s`, "--ease": curve(easing), ...style };
  return (
    <div className={`bk-embroidery-progress ${className}`.trim()} style={vars} data-sewing={sewing || undefined} data-done={part >= 1 || undefined}>
      <p className="bk-embroidery-progress-label"><span id={`${id}l`}>{label}</span>{showValue && <span aria-hidden="true">{said}</span>}</p>
      <div className="bk-embroidery-progress-cloth" role="progressbar" aria-labelledby={`${id}l`} aria-valuemin={0} aria-valuemax={max} aria-valuenow={clamp(value, 0, max)} aria-valuetext={said}>
        <svg width="100%" height="28" aria-hidden="true">
          <defs>
            <pattern id={`${id}w`} width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 0.5H4M0 2.5H4" stroke="#6A5248" strokeOpacity="0.1" strokeWidth="0.9" /><path d="M0.5 0V2M2.5 2V4" stroke="#6A5248" strokeOpacity="0.13" strokeWidth="1" /><path d="M1.5 1.5H2.5M3.5 3.5H4" stroke="#FFF" strokeOpacity="0.7" strokeWidth="0.8" /></pattern>
            <pattern id={`${id}g`} width={wide} height="28" patternUnits="userSpaceOnUse">{holes.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="0.95" className="bk-embroidery-progress-hole" />)}</pattern>
            <pattern id={`${id}s`} width={wide} height="28" patternUnits="userSpaceOnUse" overflow="visible">
              {threads.map((d, i) => <path key={i} d={d} stroke="#3A2228" strokeOpacity="0.24" strokeWidth={thick} transform="translate(0.7 1.5)" className="bk-embroidery-progress-line" />)}
              {threads.map((d, i) => <g key={i} className="bk-embroidery-progress-line"><path d={d} className="bk-embroidery-progress-dark" strokeWidth={thick} /><path d={d} className="bk-embroidery-progress-mid" strokeWidth={thick * 0.68} /><path d={d} className="bk-embroidery-progress-light" strokeWidth={thick * 0.5} strokeDasharray="1.3 1.9" transform="translate(-0.2 -0.5)" /></g>)}
            </pattern>
          </defs>
          <rect width="100%" height="28" fill={`url(#${id}w)`} /><rect x="0" width="100%" height="28" fill={`url(#${id}g)`} />
        </svg>
        <div className="bk-embroidery-progress-sewn" aria-hidden="true"><svg width="100%" height="28"><rect width="100%" height="28" fill={`url(#${id}s)`} /></svg></div>
        {needle && <div className="bk-embroidery-progress-at" aria-hidden="true">
          <svg viewBox="0 0 64 44" width="64" height="44">
            <defs><linearGradient id={`${id}n`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F7F4F2" /><stop offset="0.45" stopColor="#B9B3B4" /><stop offset="1" stopColor="#7E777B" /></linearGradient></defs>
            <path d="M1 30C10 35 17 31 24 24S38 12 45 15.4" className="bk-embroidery-progress-dark bk-embroidery-progress-tail" strokeWidth="2" /><path d="M1 29.6C10 34.6 17 30.6 24 23.6S38 11.6 45 15" className="bk-embroidery-progress-light bk-embroidery-progress-tail" strokeWidth="0.7" strokeDasharray="1.3 1.9" />
            <g transform="rotate(-27 45 16)"><path d="M14 17.6L41 14.2C46 13.2 52 13.6 52.6 15.6C52.8 17.6 47 18.6 41 18.4Z" fill={`url(#${id}n)`} stroke="#6E676B" strokeWidth="0.4" /><ellipse cx="47" cy="16" rx="2.6" ry="0.85" fill="#4A4246" transform="rotate(-2 47 16)" /></g>
          </svg>
        </div>}
      </div>
    </div>
  );
}
