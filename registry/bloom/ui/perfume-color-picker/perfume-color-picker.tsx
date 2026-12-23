"use client";

import { useEffect, useId, useRef, useState } from "react";
import { clamp, useStill, type MotionProps } from "../../../motion/motion-kit";
import { n, unseen, useOwn, type BloomStyle } from "../../bloom-kit";
import "./perfume-color-picker.css";

type Props = Omit<MotionProps, "disabled" | "paused"> & {
  /** The name of the field, such as Label colour. */
  label: string;
  /** The colour, like #BE7889, if you keep it yourself. */
  value?: string;
  /** The colour at the start. */
  defaultValue?: string;
  /** Runs with the new colour, always like #BE7889. */
  onChange?: (hex: string) => void;
  /** Colours to pick with one press. */
  swatches?: string[];
  /** The shape of the bottle. */
  bottle?: "round" | "square" | "tall";
  /** The way the colour is written at the start. */
  defaultFormat?: "hex" | "rgb" | "hsl";
  /** Sends the colour with a form under this name. */
  name?: string;
};
type Hsl = { h: number; s: number; l: number };
const two = (v: number) => Math.round(v).toString(16).padStart(2, "0").toUpperCase();
export function toRgb({ h, s, l }: Hsl) { const a = (s / 100) * Math.min(l / 100, 1 - l / 100), f = (k: number) => { const q = (k + h / 30) % 12; return (l / 100 - a * Math.max(-1, Math.min(q - 3, 9 - q, 1))) * 255; }; return [f(0), f(8), f(4)]; }
export const toHex = (c: Hsl) => `#${toRgb(c).map(two).join("")}`;
export function fromRgb([r, g, b]: number[]): Hsl { const [x, y, z] = [r / 255, g / 255, b / 255], high = Math.max(x, y, z), low = Math.min(x, y, z), d = high - low, l = (high + low) / 2, h = !d ? 0 : high === x ? ((y - z) / d + 6) % 6 : high === y ? (z - x) / d + 2 : (x - y) / d + 4; return { h: h * 60, s: d ? (d / (1 - Math.abs(2 * l - 1))) * 100 : 0, l: l * 100 }; }
/** Reads #abc, #aabbcc, rgb(1, 2, 3), hsl(1 2% 3%), or three plain numbers in the chosen format. */
export function read(text: string, format: "hex" | "rgb" | "hsl"): Hsl | null {
  const t = text.trim().toLowerCase(), hex = /^#?([\da-f]{3}|[\da-f]{6})$/.exec(t)?.[1];
  if (hex && (format === "hex" || t.startsWith("#"))) { const full = hex.length === 3 ? [...hex].map((c) => c + c).join("") : hex; return fromRgb([0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16))); }
  const kind = t.startsWith("rgb") ? "rgb" : t.startsWith("hsl") ? "hsl" : format, v = t.match(/-?\d+(\.\d+)?/g)?.map(Number);
  if (v?.length !== 3 || kind === "hex") return null;
  if (kind === "rgb") return v.every((x) => x >= 0 && x <= 255) ? fromRgb(v) : null;
  return v[1] >= 0 && v[1] <= 100 && v[2] >= 0 && v[2] <= 100 ? { h: ((v[0] % 360) + 360) % 360, s: v[1], l: v[2] } : null;
}
export const write = (c: Hsl, format: "hex" | "rgb" | "hsl") => (format === "hex" ? toHex(c) : format === "rgb" ? `rgb(${toRgb(c).map(Math.round).join(" ")})` : `hsl(${Math.round(c.h)} ${Math.round(c.s)}% ${Math.round(c.l)}%)`);

const BOTTLES = {
  round: { out: "M84 74H116C120 74 121 78 121 82C162 90 184 120 184 158C184 206 148 232 100 232S16 206 16 158C16 120 38 90 79 82C79 78 80 74 84 74Z", inside: "M86 88C48 94 27 124 27 158C27 199 58 221 100 221S173 199 173 158C173 124 152 94 114 88Z", top: 92, low: 221 },
  square: { out: "M84 74H116C120 74 121 77 121 81H165Q179 81 179 95V218Q179 232 165 232H35Q21 232 21 218V95Q21 81 35 81H79C79 77 80 74 84 74Z", inside: "M40 93H160Q167 93 167 100V212Q167 219 160 219H40Q33 219 33 212V100Q33 93 40 93Z", top: 97, low: 219 },
  tall: { out: "M86 74H114C118 74 119 78 119 82C136 88 144 98 146 114L156 216Q157 232 142 232H58Q43 232 44 216L54 114C56 98 64 88 81 82C81 78 82 74 86 74Z", inside: "M86 90C70 96 65 104 64 116L55 213Q54 221 62 221H138Q146 221 145 213L136 116C135 104 130 96 114 90Z", top: 94, low: 221 },
};
export function PerfumeColorPicker({ label, value, defaultValue = "#BE7889", onChange, swatches = ["#BE7889", "#702D45", "#A8B59D", "#344D40", "#CEDDEF", "#F6E9BC"], bottle = "round", defaultFormat = "hex", name, className = "", style, reducedMotion }: Props) {
  const id = useId().replace(/[^\w-]/g, ""), still = useStill({ reducedMotion }), [hex, setHex] = useOwn(value, defaultValue, onChange);
  // Grey has no hue and black has no strength. Keeping the sliders' own numbers stops them from jumping.
  const [hsl, setHsl] = useState<Hsl>(() => read(hex, "hex") ?? { h: 345, s: 35, l: 61 }), [format, setFormat] = useState(defaultFormat), [draft, setDraft] = useState<string | null>(null), [wrong, setWrong] = useState(false), [copied, setCopied] = useState<"" | "Copied" | "Couldn't copy">(""), timer = useRef(0);
  useEffect(() => { if (toHex(hsl).toLowerCase() !== hex.toLowerCase()) { const next = read(hex, "hex"); if (next) setHsl(next); } }, [hex]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => clearTimeout(timer.current), []);
  const set = (next: Hsl) => { setHsl(next); setHex(toHex(next)); setDraft(null); setWrong(false); }, { out, inside, top, low } = BOTTLES[bottle], shown = draft ?? write(hsl, format), css = `hsl(${n(hsl.h)} ${n(hsl.s)}% ${n(hsl.l)}%)`;
  const finish = () => { if (draft === null) return; const next = read(draft, format); if (next) set(next); else setWrong(true); };
  async function copy() { try { await navigator.clipboard.writeText(write(hsl, format)); setCopied("Copied"); } catch { setCopied("Couldn't copy"); } clearTimeout(timer.current); timer.current = window.setTimeout(() => setCopied(""), 1800); }
  /** How light the colour is decides how full the bottle is, so the picture changes with every slider. */
  const level = low - (low - top) * (0.42 + clamp(hsl.l / 100) * 0.46);
  const sliders = [{ key: "h", title: "Hue", max: 359, unit: "°", track: `linear-gradient(90deg, ${[0, 60, 120, 180, 240, 300, 359].map((h) => `hsl(${h} ${Math.max(40, n(hsl.s))}% 60%)`).join(", ")})` }, { key: "s", title: "Strength", max: 100, unit: "%", track: `linear-gradient(90deg, hsl(${n(hsl.h)} 0% ${n(hsl.l)}%), hsl(${n(hsl.h)} 100% ${n(hsl.l)}%))` }, { key: "l", title: "Lightness", max: 100, unit: "%", track: `linear-gradient(90deg, #000, hsl(${n(hsl.h)} ${n(hsl.s)}% 50%), #FFF)` }] as const;
  return (
    <div className={`bk-perfume-color-picker ${className}`.trim()} style={{ "--now": css, ...style } as BloomStyle} role="group" aria-labelledby={`${id}l`} data-still={still || undefined}>
      {name && <input type="hidden" name={name} value={toHex(hsl)} />}
      <svg className="bk-perfume-color-picker-bottle" viewBox="0 0 200 248" aria-hidden="true">
        <defs>
          <clipPath id={`${id}c`}><path d={inside} /></clipPath>
          <linearGradient id={`${id}g`} x1="0" x2="1"><stop offset="0" stopColor="#FFF" stopOpacity="0.85" /><stop offset="0.13" stopColor="#C9D2D6" stopOpacity="0.4" /><stop offset="0.5" stopColor="#FFF" stopOpacity="0.2" /><stop offset="0.86" stopColor="#B7C2C8" stopOpacity="0.5" /><stop offset="1" stopColor="#FFF" stopOpacity="0.8" /></linearGradient>
          <linearGradient id={`${id}d`} x1="0" x2="1"><stop offset="0" stopColor="#000" stopOpacity="0.24" /><stop offset="0.3" stopColor="#FFF" stopOpacity="0.22" /><stop offset="0.62" stopColor="#FFF" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.26" /></linearGradient>
          <linearGradient id={`${id}m`} x1="0" x2="1"><stop offset="0" stopColor="#8E6B3C" /><stop offset="0.28" stopColor="#F3DFAE" /><stop offset="0.5" stopColor="#C79E5D" /><stop offset="0.8" stopColor="#F0DBA8" /><stop offset="1" stopColor="#8A6538" /></linearGradient>
        </defs>
        <ellipse cx="102" cy="235" rx="82" ry="7" fill="#4A3028" fillOpacity="0.15" />
        <path d={out} fill="#F4F3F1" fillOpacity="0.75" /><path d={out} fill={`url(#${id}g)`} />
        <g clipPath={`url(#${id}c)`}>
          <rect x="0" y="80" width="200" height="160" fill="#FFF" fillOpacity="0.55" />
          {/* The liquid leans while it's changing, then settles level. */}
          <g className="bk-perfume-color-picker-liquid" style={{ transform: `translateY(${n(level)}px)` }}><rect x="-20" y="0" width="240" height="180" fill="var(--now)" /><rect x="-20" y="0" width="240" height="180" fill={`url(#${id}d)`} /><ellipse cx="100" cy="0" rx="96" ry="6.5" fill="var(--now)" /><ellipse cx="100" cy="0" rx="96" ry="6.5" fill="#FFF" fillOpacity="0.36" /></g>
          <path d="M100 74V214" stroke="#FFF" strokeOpacity="0.62" strokeWidth="3.4" /><path d="M101.8 74V214" stroke="#5A4A50" strokeOpacity="0.2" strokeWidth="0.8" />
        </g>
        <path d={inside} fill="none" stroke="#FFF" strokeOpacity="0.75" strokeWidth="1.4" /><path d={out} fill="none" stroke="#8C8388" strokeOpacity="0.55" strokeWidth="1" />
        <path d={bottle === "square" ? "M43 108V204" : bottle === "tall" ? "M67 124L62 200" : "M41 132C34 150 35 176 48 194"} fill="none" stroke="#FFF" strokeOpacity="0.8" strokeWidth="6" strokeLinecap="round" /><path d={bottle === "square" ? "M157 112V150" : bottle === "tall" ? "M133 122L136 152" : "M158 128C164 138 167 150 166 162"} fill="none" stroke="#FFF" strokeOpacity="0.5" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M82 60H118V76H82Z" fill={`url(#${id}m)`} /><path d="M82 63.6H118M82 72.4H118" stroke="#6E4E26" strokeOpacity="0.45" strokeWidth="0.9" /><path d="M78 24Q78 14 88 14H112Q122 14 122 24V60H78Z" fill={`url(#${id}m)`} /><path d="M86 18V58M92 17V59M98 17V59M104 17V59M110 17V59M116 18V58" stroke="#6E4E26" strokeOpacity="0.28" strokeWidth="1" /><ellipse cx="100" cy="15.6" rx="16" ry="2.4" fill="#FFF3D2" fillOpacity="0.75" />
        <path d="M80 77C70 80 66 88 74 92C80 90 82 84 81 78M80 78C76 92 70 98 64 108M81 78C82 94 80 102 82 112" fill="none" stroke="var(--now)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /><path d="M78 74H122" stroke="var(--now)" strokeWidth="4" strokeLinecap="round" /><path d="M80 73H120" stroke="#FFF" strokeOpacity="0.4" strokeWidth="1" />
      </svg>
      <div className="bk-perfume-color-picker-set">
        <p id={`${id}l`}>{label}</p>
        {sliders.map(({ key, title, max, unit, track }) => <label key={key}><span>{title}</span><output>{Math.round(hsl[key])}{unit}</output><input type="range" min={0} max={max} value={Math.round(hsl[key])} aria-valuetext={`${Math.round(hsl[key])}${unit}`} style={{ "--track": track } as BloomStyle} onChange={(e) => set({ ...hsl, [key]: Number(e.target.value) })} /></label>)}
        <div className="bk-perfume-color-picker-code">
          <select aria-label="How it's written" value={format} onChange={(e) => { setFormat(e.target.value as typeof format); setDraft(null); setWrong(false); }}><option value="hex">HEX</option><option value="rgb">RGB</option><option value="hsl">HSL</option></select>
          <input type="text" aria-label={`${label}, as ${format.toUpperCase()}`} aria-invalid={wrong || undefined} aria-describedby={wrong ? `${id}w` : undefined} value={shown} spellCheck={false} autoComplete="off" onChange={(e) => { setDraft(e.target.value); setWrong(false); const next = read(e.target.value, format); if (next) { setHsl(next); setHex(toHex(next)); } }} onBlur={() => { finish(); if (draft !== null && read(draft, format)) setDraft(null); }} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); finish(); } }} />
          <button type="button" onClick={copy}>{copied || "Copy"}</button>
        </div>
        {wrong && <p id={`${id}w`} role="alert">{{ hex: "Write it like #BE7889.", rgb: "Write it like rgb(190 120 137), with numbers up to 255.", hsl: "Write it like hsl(345 35% 61%)." }[format]}</p>}
        {swatches.length > 0 && <div className="bk-perfume-color-picker-drops" role="group" aria-label="Ready-made colours">{swatches.map((c) => <button key={c} type="button" aria-label={c} aria-pressed={c.toLowerCase() === toHex(hsl).toLowerCase()} style={{ "--drop": c } as BloomStyle} onClick={() => { const next = read(c, "hex"); if (next) set(next); }} />)}</div>}
        <span role="status" style={unseen}>{copied}</span>
      </div>
    </div>
  );
}
