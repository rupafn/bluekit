"use client";

import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { clamp, useActive, useStill, type MotionProps } from "../../../motion/motion-kit";
import { FlowerHead, Leaf } from "../../bloom-flower";
import { n, unseen, type BloomStyle } from "../../bloom-kit";
import "./tea-timer.css";

export type TeaTimerState = "ready" | "running" | "paused" | "done";
type Props = Omit<MotionProps, "disabled" | "paused"> & {
  /** How long it runs, in seconds. */
  seconds?: number;
  /** What it's for, such as Green tea or Focus. */
  label?: ReactNode;
  /** Shown when it's finished. */
  doneText?: string;
  /** Times to pick from, in seconds. Leave it empty to hide them. */
  choices?: number[];
  /** The colour of the tea. */
  tea?: string;
  /** The pattern on the cup. */
  cup?: "sprig" | "band" | "plain";
  /** Starts at once. */
  autoStart?: boolean;
  /** Runs when the time is up. */
  onDone?: () => void;
  /** Runs when it starts, pauses, resets or finishes. */
  onStateChange?: (state: TeaTimerState) => void;
};
const clock = (s: number) => { const all = Math.max(0, Math.ceil(s - 0.001)), h = Math.floor(all / 3600); return `${h ? `${h}:${String(Math.floor((all % 3600) / 60)).padStart(2, "0")}` : Math.floor(all / 60)}:${String(all % 60).padStart(2, "0")}`; };
const aloud = (s: number) => { const m = Math.floor(s / 60), r = Math.round(s % 60); return [m ? `${m} minute${m === 1 ? "" : "s"}` : "", r ? `${r} second${r === 1 ? "" : "s"}` : ""].filter(Boolean).join(" ") || "0 seconds"; };

export function TeaTimer({ seconds = 180, label = "Tea timer", doneText = "It's ready", choices = [120, 180, 300], tea, cup = "sprig", autoStart = false, onDone, onStateChange, className = "", style, reducedMotion }: Props) {
  const id = useId().replace(/[^\w-]/g, ""), host = useRef<HTMLDivElement>(null), still = useStill({ reducedMotion }), near = useActive(host, !still);
  const [total, setTotal] = useState(seconds), [state, setState] = useState<TeaTimerState>("ready"), [left, setLeft] = useState(seconds), end = useRef(0), calls = useRef({ onDone, onStateChange }); calls.current = { onDone, onStateChange };
  const change = useCallback((next: TeaTimerState) => { setState(next); calls.current.onStateChange?.(next); }, []);
  const start = useCallback((from: number) => { end.current = Date.now() + from * 1000; change("running"); }, [change]);
  const reset = (to = total) => { setTotal(to); setLeft(to); change("ready"); };
  useEffect(() => { setTotal(seconds); setLeft(seconds); setState("ready"); }, [seconds]);
  useEffect(() => { if (autoStart) start(seconds); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // It goes by the real clock, so it's right even if the tab was asleep.
  useEffect(() => {
    if (state !== "running") return;
    const look = () => { const now = (end.current - Date.now()) / 1000; setLeft(Math.max(0, now)); if (now <= 0) { change("done"); calls.current.onDone?.(); } };
    const timer = setInterval(look, 250); document.addEventListener("visibilitychange", look); look();
    return () => { clearInterval(timer); document.removeEventListener("visibilitychange", look); };
  }, [state, change]);
  const part = total ? clamp(1 - left / total) : 0, pouring = state === "running" && part < 1, full = 78 * part, top = 134 - full, half = (y: number) => 61 - 27 * ((clamp((y - 56) / 78)) ** 2.4);
  const steam = !still && near && (state === "done" || (pouring && part > 0.12));
  return (
    <div ref={host} className={`bk-tea-timer ${className}`.trim()} style={{ ...(tea ? { "--tea": tea } : {}), ...style } as BloomStyle} data-state={state} data-still={still || undefined} role="group" aria-labelledby={`${id}l`}>
      <svg viewBox="0 0 220 184" aria-hidden="true">
        <defs>
          <clipPath id={`${id}c`}><path d="M39 56H161C160 104 142 134 100 134S40 104 39 56Z" /></clipPath>
          <linearGradient id={`${id}g`} x1="0" x2="1"><stop offset="0" stopColor="#FFF" stopOpacity="0.5" /><stop offset="0.24" stopColor="#FFF" stopOpacity="0" /><stop offset="0.7" stopColor="#3A2018" stopOpacity="0" /><stop offset="1" stopColor="#3A2018" stopOpacity="0.2" /></linearGradient>
        </defs>
        <ellipse cx="102" cy="165" rx="92" ry="9" fill="#4A3028" fillOpacity="0.13" />
        <path d="M10 154C10 149 50 146 100 146S190 149 190 154C190 163 150 168 100 168S10 163 10 154Z" className="bk-tea-timer-china" /><path d="M10 154C24 160 60 162.6 100 162.6S176 160 190 154" className="bk-tea-timer-line" /><ellipse cx="100" cy="152" rx="44" ry="4.6" fill="#4A3028" fillOpacity="0.13" />
        <path d="M159 68C184 58 200 70 195 90C190 110 166 118 149 114" className="bk-tea-timer-handle" /><path d="M159 68C184 58 200 70 195 90C190 110 166 118 149 114" className="bk-tea-timer-handle-in" />
        {/* The front of the cup is thin china, so the tea shows through it. */}
        <path d="M36 52H164C163 106 146 138 122 143Q121 149 126 151H74Q79 149 78 143C54 138 37 106 36 52Z" className="bk-tea-timer-china" />
        <g clipPath={`url(#${id}c)`}>
          <g style={{ transform: `translateY(${n(top)}px)` }} className="bk-tea-timer-tea"><rect x="30" y="0" width="140" height="90" /></g>
          {part > 0.005 && <ellipse cx="100" cy={n(top)} rx={n(half(top))} ry={n(1.5 + 3 * (1 - (top - 56) / 90))} className="bk-tea-timer-top" />}
        </g>
        {pouring && !still && <path d={`M100 -4V${n(top)}`} className="bk-tea-timer-pour" />}
        <path d="M36 52H164C163 106 146 138 122 143Q121 149 126 151H74Q79 149 78 143C54 138 37 106 36 52Z" fill={`url(#${id}g)`} />
        <ellipse cx="100" cy="52" rx="64" ry="6.4" className="bk-tea-timer-rim" /><path d="M36 52A64 6.4 0 0 0 164 52" className="bk-tea-timer-line" />
        {cup === "band" && <path d="M38.6 74C58 82.6 142 82.6 161.4 74M40.6 82C60 90 140 90 159.4 82" className="bk-tea-timer-line" strokeWidth="1.6" />}
        {cup === "sprig" && <g><path d="M68 112C80 110 92 100 100 84C108 100 120 110 132 112" fill="none" stroke="var(--bloom-stem, #51694F)" strokeWidth="1.2" strokeLinecap="round" />{[[76, 110.6, -62], [85, 106, 24], [91, 99, -58], [124, 110.6, 62], [115, 106, -24], [109, 99, 58]].map(([x, y, a]) => <Leaf key={x} x={x} y={y} turn={a} length={13} line={0.7} />)}<g transform="translate(100 78) scale(0.13)"><FlowerHead duration={0} line={6} /></g></g>}
        <path d="M50 66C52 88 58 106 68 118" fill="none" stroke="#FFF" strokeOpacity="0.72" strokeWidth="3.4" strokeLinecap="round" />
        {steam && [82, 101, 119].map((x, i) => <path key={x} d={`M${x} 42C${x - 9} 32 ${x + 8} 24 ${x} 12S${x + 6} -8 ${x - 1} -18`} className="bk-tea-timer-steam" style={{ animationDelay: `${i * -1.3}s` }} />)}
      </svg>
      <p id={`${id}l`} className="bk-tea-timer-label">{label}</p>
      <p className="bk-tea-timer-time" role="timer" aria-live="off">{state === "done" ? doneText : clock(left)}</p>
      <div className="bk-tea-timer-do">
        <button type="button" onClick={() => { if (state === "running") { setLeft(Math.max(0, (end.current - Date.now()) / 1000)); change("paused"); } else if (state === "done") { setLeft(total); start(total); } else start(left); }}>{{ ready: "Start", running: "Pause", paused: "Resume", done: "Start again" }[state]}</button>
        <button type="button" aria-disabled={state === "ready" || undefined} onClick={() => { if (state !== "ready") reset(); }}>Reset</button>
      </div>
      {choices.length > 0 && <div className="bk-tea-timer-choices" role="group" aria-label="How long">{choices.map((s) => <button key={s} type="button" aria-label={s % 60 ? aloud(s) : undefined} aria-pressed={s === total} aria-disabled={state === "running" || undefined} onClick={() => { if (state !== "running") reset(s); }}>{s % 60 ? clock(s) : `${s / 60} min`}</button>)}</div>}
      <span role="status" style={unseen}>{state === "done" ? doneText : state === "paused" ? `Paused with ${aloud(Math.ceil(left))} left` : state === "running" ? "Started" : ""}</span>
    </div>
  );
}
