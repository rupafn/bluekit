"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { FlowerHead, Leaf } from "../../../bloom/bloom-flower";
import { SolidButton } from "../../../components/buttons/solid-button/solid-button";
import { NumberField } from "../../../components/forms/number-field/number-field";
import { BasicInput } from "../../../components/inputs/basic-input/basic-input";
import { unseen } from "../../block-kit";
import { useBloom, useKept, useToday, type BloomProps } from "../../bloom-block";
import "./bloom-focus-timer.css";

export type TimerKind = "focus" | "short" | "long";
export type TimerState = "ready" | "running" | "paused" | "done";
export type TimerTimes = Record<TimerKind, number>;
type Props = BloomProps & {
  /** Minutes of focus. */
  focus?: number;
  /** Minutes in a short break. */
  shortBreak?: number;
  /** Minutes in a long break. */
  longBreak?: number;
  /** How many times to focus before a long break. */
  longAfter?: number;
  /** The heading. */
  title?: string;
  /** Asks what the time is for. */
  askLabel?: boolean;
  /** What it's for, to begin with. */
  defaultLabel?: string;
  /** Minutes that have passed already. It starts paused there. */
  defaultElapsed?: number;
  /** Lets people change the minutes. */
  editable?: boolean;
  /** Runs when the time is up, with what it was, how many minutes, and its label. */
  onFinish?: (session: { kind: TimerKind; minutes: number; label: string }) => void;
  /** Runs when it starts, pauses, resets or finishes. */
  onStateChange?: (state: TimerState, kind: TimerKind) => void;
  /** The address of a short sound of your own, played once when the time is up. Without it, the timer is silent. */
  sound?: string;
  /** Keeps the minutes and today's count in this browser, under this name. */
  saveAs?: string;
};

const NAMES: Record<TimerKind, string> = { focus: "Focus", short: "Short break", long: "Long break" };
/** Minutes and seconds, rounded up, so it shows 0:00 only when the time is really up. */
export const clock = (ms: number) => { const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600); return `${h ? `${h}:${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}` : Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
const aloud = (ms: number) => { const m = Math.ceil(ms / 60_000); return `${m} minute${m === 1 ? "" : "s"}`; };
const round = (n: number) => Number(n.toFixed(2)), at = (part: number, r: number) => { const a = part * Math.PI * 2 - Math.PI / 2; return [round(Math.cos(a) * r), round(Math.sin(a) * r)] as const; };
const R = 128;

/** A stem that goes round once in the time there is. Each leaf has its own moment, and unfolds as the stem gets there. */
function Wreath({ part, kind, art, more, less }: { part: number; kind: TimerKind; art: number; more: boolean; less: boolean }) {
  const count = less ? 16 : 32, rest = kind !== "focus", tip = at(part, R);
  const leaves = Array.from({ length: count }, (_, i) => { const due = (i + 0.35) / count, [x, y] = at(due, R); return { due, x, y, side: i % 2 ? 1 : -1, long: (24 + ((i * 7) % 5) * 2) * art }; });
  return (
    <svg viewBox="-170 -170 340 340" aria-hidden="true">
      <circle r={R} className="bk-bloom-focus-timer-way" />
      {/* Where the leaves will be, in the faintest line. */}
      <g className="bk-bloom-focus-timer-later">{leaves.map(({ due, x, y, side, long }, i) => part < due + 1 / count && <g key={i} transform={`translate(${x} ${y}) rotate(${round(due * 360 + 90 + side * 52)})`}><Leaf length={long} width={long * 0.32} line={0.7} /></g>)}</g>
      {part > 0 && <circle r={R} className="bk-bloom-focus-timer-stem" pathLength={1} strokeDasharray={`${part.toFixed(5)} 2`} transform="rotate(-90)" />}
      {leaves.map(({ due, x, y, side, long }, i) => {
        const out = Math.min(1, Math.max(0, (part - due) * count * 0.8)); if (!out) return null;
        const turn = due * 360 + 90 + side * (18 + 34 * out);
        return <g key={i} transform={`translate(${x} ${y}) rotate(${round(turn)}) scale(${round(0.15 + 0.85 * out)})`}><Leaf length={long} width={long * 0.32} line={0.8} /></g>;
      })}
      {(rest ? [0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1] : more ? [0.25, 0.5, 0.75, 1] : [1]).map((due, i) => { const open = Math.min(1, Math.max(0, due === 1 ? (part - 0.985) / 0.015 : (part - due) / 0.05)); if (!open) return null; const [x, y] = at(due, R), size = (due === 1 ? 0.28 : 0.15) * art; return <g key={due} transform={`translate(${x} ${y}) scale(${round(size)})`}><FlowerHead kind={rest ? "violet" : i % 2 ? "blossom" : "cosmos"} seed={i + 2} open={open} duration={0} line={5} /></g>; })}
      {part > 0 && part < 1 && <circle cx={tip[0]} cy={tip[1]} r="3.4" className="bk-bloom-focus-timer-tip" />}
    </svg>
  );
}

export function BloomFocusTimer({ focus = 25, shortBreak = 5, longBreak = 15, longAfter = 4, title = "Time to focus", askLabel = true, defaultLabel = "", defaultElapsed = 0, editable = true, onFinish, onStateChange, sound, saveAs, ...look }: Props) {
  const id = useId(), { outer, drawn, more, less } = useBloom("bloom-focus-timer", look), today = useToday();
  const [kept, setKept] = useKept<{ times?: TimerTimes; day?: string; count?: number }>({ first: {}, saveAs, check: (s) => typeof s === "object" }), times = kept.times ?? { focus, short: shortBreak, long: longBreak }, count = kept.day === today ? (kept.count ?? 0) : 0;
  const [kind, setKind] = useState<TimerKind>("focus"), [state, setState] = useState<TimerState>(defaultElapsed <= 0 ? "ready" : defaultElapsed >= focus ? "done" : "paused"), [left, setLeft] = useState(Math.max(0, times.focus - defaultElapsed) * 60_000), [label, setLabel] = useState(defaultLabel), [said, setSaid] = useState("");
  const total = times[kind] * 60_000, end = useRef(0), latest = useRef({ onFinish, onStateChange, kind, label, minutes: times[kind], today, count });
  latest.current = { onFinish, onStateChange, kind, label, minutes: times[kind], today, count };
  // While it's waiting, it shows the minutes that are set now.
  useEffect(() => { if (state === "ready") setLeft(total); }, [state, total]);
  const go = useCallback((next: TimerState) => { setState(next); latest.current.onStateChange?.(next, latest.current.kind); }, []);
  // It goes by the clock and doesn't count ticks. So it's right even if the tab was asleep, and the ticks only decide when to look.
  useEffect(() => {
    if (state !== "running") return;
    const look = () => {
      const now = end.current - Date.now(); setLeft(Math.max(0, now));
      if (now > 0) return;
      const { kind, label, minutes, today, count } = latest.current;
      if (kind === "focus") setKept((k) => ({ ...k, day: today, count: count + 1 }));
      go("done"); setSaid(kind === "focus" ? "The time is up. Take a break." : "The break is over."); latest.current.onFinish?.({ kind, minutes, label });
      if (sound) void new Audio(sound).play().catch(() => { /* The browser didn't allow it. The words and the drawing say it too. */ });
    };
    look(); const timer = setInterval(look, 250); document.addEventListener("visibilitychange", look);
    return () => { clearInterval(timer); document.removeEventListener("visibilitychange", look); };
  }, [state, go, setKept, sound]);
  function pick(next: TimerKind) { setKind(next); setState("ready"); setLeft(times[next] * 60_000); setSaid(`${NAMES[next]}, ${aloud(times[next] * 60_000)}.`); }
  function press() {
    if (state === "running") { const now = Math.max(0, end.current - Date.now()); setLeft(now); go("paused"); return setSaid(`Paused with ${aloud(now)} left.`); }
    if (state === "done") return pick(kind !== "focus" ? "focus" : count > 0 && count % Math.max(1, longAfter) === 0 ? "long" : "short");
    const from = state === "ready" ? total : left; end.current = Date.now() + from; setLeft(from); go("running"); setSaid(`${NAMES[kind]} has started. ${aloud(from)}.`);
  }
  const part = total ? Math.min(1, Math.max(0, 1 - left / total)) : 0, after = kind !== "focus" ? "Back to focus" : count > 0 && count % Math.max(1, longAfter) === 0 ? "Take a long break" : "Take a break";
  return (
    <section {...outer} aria-labelledby={`${id}-title`} data-state={state} data-kind={kind}>
      <div className="bk-bloom-focus-timer-in">
        <div className="bk-bloom-focus-timer-ring" data-plain={!drawn || undefined}>
          {drawn ? <Wreath part={state === "ready" ? 0 : part} kind={kind} art={look.artSize ?? 1} more={more} less={less} /> : <span className="bk-bloom-focus-timer-bar" aria-hidden="true"><i style={{ width: `${part * 100}%` }} /></span>}
          <div>
            <p role="timer" aria-label={`${NAMES[kind]}, time left`} className="bk-bloom-focus-timer-time">{clock(state === "ready" ? total : left)}</p>
            <p className="bk-bloom-focus-timer-what">{state === "done" ? (kind === "focus" ? "That's done" : "Break's over") : label.trim() && kind === "focus" ? label : NAMES[kind]}</p>
          </div>
        </div>
        <div className="bk-bloom-focus-timer-side">
          <h2 id={`${id}-title`}>{title}</h2>
          <div className="bk-bloom-focus-timer-kinds" role="group" aria-label="What to time">{(["focus", "short", "long"] as const).map((k) => <button key={k} type="button" aria-pressed={kind === k} onClick={() => { if (k !== kind || state !== "ready") pick(k); }}>{NAMES[k]}<span>{times[k]} min</span></button>)}</div>
          {askLabel && <BasicInput label="What are you working on?" value={label} maxLength={60} autoComplete="off" onChange={(e) => setLabel(e.target.value)} />}
          <div className="bk-bloom-focus-timer-do">
            <SolidButton onClick={press}>{{ ready: "Start", running: "Pause", paused: "Resume", done: after }[state]}</SolidButton>
            <button type="button" className="bk-bloom-plain" aria-disabled={state === "ready" || undefined} onClick={() => { if (state === "ready") return; go("ready"); setLeft(total); setSaid("Reset."); }}>Reset</button>
          </div>
          <div className="bk-bloom-focus-timer-count">{drawn && count > 0 && <svg viewBox={`0 0 ${Math.min(count, 8) * 26} 26`} width={Math.min(count, 8) * 26} height="26" aria-hidden="true">{Array.from({ length: Math.min(count, 8) }, (_, i) => <g key={i} transform={`translate(${13 + i * 26} 13) scale(0.115)`}><FlowerHead kind={i % 2 ? "daisy" : "blossom"} seed={i + 2} line={6} /></g>)}</svg>}<p>{count ? `${count} finished today` : `A long break comes after ${longAfter}.`}</p></div>
          {editable && <details><summary>Change the minutes</summary><div>{(["focus", "short", "long"] as const).map((k) => <NumberField key={k} label={NAMES[k]} min={1} max={180} value={times[k]} disabled={state === "running" || state === "paused"} onChange={(e) => { const minutes = Math.min(180, Math.max(1, Math.round(Number(e.target.value)) || 1)); setKept((all) => ({ ...all, times: { ...times, [k]: minutes } })); }} />)}</div>{(state === "running" || state === "paused") && <p>Reset the timer to change these.</p>}</details>}
        </div>
      </div>
      <p role="status" style={unseen}>{said}</p>
    </section>
  );
}
