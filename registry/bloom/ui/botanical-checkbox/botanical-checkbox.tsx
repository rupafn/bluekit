"use client";

import { useEffect, useId, useRef, type InputHTMLAttributes, type ReactNode } from "react";
import { useStill, type MotionProps } from "../../../motion/motion-kit";
import { FlowerHead, Leaf } from "../../bloom-flower";
import { useOwn, type BloomStyle } from "../../bloom-kit";
import "./botanical-checkbox.css";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "style" | "className" | "onChange" | "size"> & Omit<MotionProps, "disabled" | "paused"> & {
  /** What it's for. Always needed, so everyone can tell. */
  label: ReactNode;
  /** A second line, for anything people should know first. */
  hint?: ReactNode;
  /** Whether it's ticked, if you keep that yourself. */
  checked?: boolean;
  /** Whether it starts ticked. */
  defaultChecked?: boolean;
  /** Runs with true or false when it changes. */
  onChange?: (checked: boolean) => void;
  /** Some of what's under it is ticked. */
  indeterminate?: boolean;
  /** What unfolds. */
  plant?: "sprig" | "flower" | "fern";
  /** The colour of the flower. Leave it out to use --bloom-petal. */
  petals?: string;
  /** The id of the input, if you need your own. */
  id?: string;
  /** Turns it off. */
  disabled?: boolean;
};

export function BotanicalCheckbox({ label, hint, checked, defaultChecked = false, onChange, indeterminate = false, plant = "sprig", petals, disabled, className = "", style, reducedMotion, id, ...props }: Props) {
  const auto = useId(), field = id ?? auto, box = useRef<HTMLInputElement>(null), still = useStill({ reducedMotion }), [on, setOn] = useOwn(checked, defaultChecked, onChange);
  useEffect(() => { if (box.current) box.current.indeterminate = indeterminate; }, [indeterminate, on]);
  const vars: BloomStyle = { ...(petals ? { "--bloom-petal": petals, "--bloom-petal-deep": `color-mix(in srgb, ${petals} 62%, #3A1230)` } : {}), ...style }, open = on && !indeterminate;
  const leaves: [number, number, number, number, number][] = plant === "fern" ? Array.from({ length: 10 }, (_, i) => [13.6 + Math.floor(i / 2) * 1.5, 26 - Math.floor(i / 2) * 4.2, i % 2 ? 74 - i * 3 : -46 + i * 3, 9.6 - i * 0.62, 2.1]) : [[12.6, 27, -46, 12, 4.2], [14.8, 21, 66, 12.6, 4.4], [16.8, 15.4, -34, 11, 3.8], ...(plant === "sprig" ? ([[19.4, 11, 72, 10, 3.5], [21, 8, 20, 11, 3.8]] as [number, number, number, number, number][]) : [])];
  return (
    <div className={`bk-botanical-checkbox ${className}`.trim()} style={vars} data-on={open || undefined} data-some={indeterminate || undefined} data-off={disabled || undefined} data-still={still || undefined}>
      <span className="bk-botanical-checkbox-box">
        <input {...props} ref={box} id={field} type="checkbox" checked={on} disabled={disabled} aria-describedby={hint ? `${field}h` : undefined} onChange={(e) => setOn(e.target.checked)} />
        <svg viewBox="0 0 34 34" aria-hidden="true">
          <path d="M7.4 5.2C13 4.5 21 4.6 27 5.1C28.6 5.3 29.2 6 29.3 7.4C29.8 13.6 29.7 20.8 29.2 26.8C29 28.4 28.3 29 26.8 29.1C20.4 29.6 13.2 29.5 7.2 29.1C5.6 28.9 5 28.2 4.9 26.8C4.4 20.6 4.5 13.4 5 7.4C5.1 6 5.9 5.3 7.4 5.2Z" className="bk-botanical-checkbox-frame" />
          <path d="M10 17.4C14 16.4 20 16.6 24.4 17" pathLength={1} className="bk-botanical-checkbox-dash" />
          <path d="M10.6 29.4C13 23 16 16 22.4 6.6" pathLength={1} className="bk-botanical-checkbox-stem" />
          {leaves.map(([x, y, turn, length, width], i) => <g key={i} transform={`translate(${x} ${y})`}><g className="bk-botanical-checkbox-leaf" style={{ transitionDelay: open ? `${110 + i * 46}ms` : `${(leaves.length - i) * 14}ms` }}><Leaf length={length} width={width * 1.3} turn={turn} line={0.8} /></g></g>)}
          {plant === "flower" && <g transform="translate(22.8 7)"><g className="bk-botanical-checkbox-leaf" style={{ transitionDelay: open ? "240ms" : "0ms" }}><g transform="scale(0.105)"><FlowerHead kind="blossom" seed={2} line={8} open={open ? 1 : 0.2} duration={still ? 0 : 0.5} stagger={0.03} /></g></g></g>}
        </svg>
      </span>
      <label htmlFor={field}>{label}{hint && <span id={`${field}h`}>{hint}</span>}</label>
    </div>
  );
}
