"use client";

import { useEffect, useId, useRef, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { clamp, pull, spring, useFrame, useStill, type MotionProps } from "../../../motion/motion-kit";
import { n, useOwn, type BloomStyle } from "../../bloom-kit";
import "./ribbon-toggle.css";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "style" | "className" | "onChange" | "size" | "role"> & Omit<MotionProps, "disabled" | "paused"> & {
  /** What it turns on. */
  label: ReactNode;
  /** A second line, for anything people should know first. */
  hint?: ReactNode;
  /** Whether it's on, if you keep that yourself. */
  checked?: boolean;
  /** Whether it starts on. */
  defaultChecked?: boolean;
  /** Runs with true or false when it changes. */
  onChange?: (checked: boolean) => void;
  /** The colour of the ribbon. Leave it out to use --bloom-petal-deep. */
  color?: string;
  /** Puts the words before the ribbon or after it. */
  side?: "before" | "after";
  /** The id of the input, if you need your own. */
  id?: string;
  /** Turns it off for good, so people can't change it. */
  disabled?: boolean;
};

export function RibbonToggle({ label, hint, checked, defaultChecked = false, onChange, color, side = "before", disabled, className = "", style, reducedMotion, id, ...props }: Props) {
  const auto = useId(), key = auto.replace(/[^\w-]/g, ""), field = id ?? auto, still = useStill({ reducedMotion }), [on, setOn] = useOwn(checked, defaultChecked, onChange), s = useRef(spring(on ? 1 : 0)), [at, setAt] = useState(on ? 1 : 0), [moving, setMoving] = useState(false);
  useEffect(() => { if (still) { s.current = spring(on ? 1 : 0); setAt(on ? 1 : 0); } else if (s.current.value !== (on ? 1 : 0)) setMoving(true); }, [on, still]);
  // A weighted end pulls the cloth through the buckle. It arrives a little late, and settles.
  useFrame((_, step) => { const more = pull(s.current, on ? 1 : 0, 260, 21, step); setAt(s.current.value); if (!more) { setMoving(false); return false; } }, moving);
  const t = at, speed = clamp(Math.abs(s.current.speed) / 9), x = 14 + t * 34, wave = moving ? Math.sin(t * 9) * 2.2 * speed : 0, end = x + 14;
  // The ribbon always starts at the left of the slot. Turned on, more of it has been drawn out.
  const y = (px: number) => 15 + wave * Math.sin((px / 60) * Math.PI * 2 + t * 5), shape = `M2 ${n(y(2) - 7)}Q${n(end * 0.33)} ${n(y(end * 0.33) - 7 - wave)} ${n(end * 0.66)} ${n(y(end * 0.66) - 7 + wave)}T${n(end)} ${n(y(end) - 7)}L${n(end - 5.5)} ${n(y(end))}L${n(end)} ${n(y(end) + 7)}Q${n(end * 0.66)} ${n(y(end * 0.66) + 7 + wave)} ${n(end * 0.33)} ${n(y(end * 0.33) + 7 - wave)}T2 ${n(y(2) + 7)}Z`;
  const vars: BloomStyle = { ...(color ? { "--ribbon": color } : {}), ...style };
  return (
    <div className={`bk-ribbon-toggle ${className}`.trim()} style={vars} data-on={on || undefined} data-side={side} data-off={disabled || undefined}>
      <label htmlFor={field}>{label}{hint && <span id={`${field}h`}>{hint}</span>}</label>
      <span className="bk-ribbon-toggle-slot">
        <input {...props} id={field} type="checkbox" role="switch" checked={on} disabled={disabled} aria-describedby={hint ? `${field}h` : undefined} onChange={(e) => setOn(e.target.checked)} />
        <svg viewBox="0 0 64 30" aria-hidden="true">
          <defs><linearGradient id={`${key}g`} gradientUnits="userSpaceOnUse" x1="0" y1="8" x2="0" y2="22"><stop offset="0" className="bk-ribbon-toggle-dark" /><stop offset="0.4" className="bk-ribbon-toggle-light" /><stop offset="0.7" className="bk-ribbon-toggle-mid" /><stop offset="1" className="bk-ribbon-toggle-dark" /></linearGradient><clipPath id={`${key}c`}><rect x="1.5" y="0" width="61" height="30" rx="3" /></clipPath></defs>
          <rect x="1" y="3" width="62" height="24" rx="4" className="bk-ribbon-toggle-cloth" /><path d="M4.5 6.6H59.5M4.5 23.4H59.5" className="bk-ribbon-toggle-seam" />
          <g clipPath={`url(#${key}c)`}><path d={shape} fill="#3A1824" fillOpacity="0.2" transform="translate(0.6 2)" /><path d={shape} fill={`url(#${key}g)`} className="bk-ribbon-toggle-ribbon" /><path d={`M4 ${n(y(4) - 4.8)}Q${n(end * 0.5)} ${n(y(end * 0.5) - 4.8)} ${n(end - 3.4)} ${n(y(end) - 4.8)}M4 ${n(y(4) + 4.8)}Q${n(end * 0.5)} ${n(y(end * 0.5) + 4.8)} ${n(end - 3.4)} ${n(y(end) + 4.8)}`} className="bk-ribbon-toggle-seam" data-light="" /></g>
          {/* A small gold buckle the ribbon runs through. It's what people drag with their eyes. */}
          <g transform={`translate(${n(x - 4)} 15)`}><path d="M-7 -11H7Q9 -11 9 -9V9Q9 11 7 11H-7Q-9 11 -9 9V-9Q-9 -11 -7 -11ZM-5.4 -7.6V7.6H5.4V-7.6Z" fillRule="evenodd" className="bk-ribbon-toggle-gold" /><path d="M-7.4 -9.6H7.4M-7.6 -8.6V8.6" className="bk-ribbon-toggle-shine" />{on && <path d="M-2.8 0.4L-0.8 2.6L3 -2.6" className="bk-ribbon-toggle-tick" />}</g>
        </svg>
      </span>
    </div>
  );
}
