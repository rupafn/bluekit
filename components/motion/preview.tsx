"use client";

import { useCallback, useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import { isTouch, savesData, wantsStill } from "../device";
import { Stage } from "./stage";
import { takeTurn, type Cost } from "./turns";

/** When a preview runs. "view" is for light ones only. "still" never runs. */
export type Play = "still" | "hover" | "click" | "view";
export type PreviewHandle = { replay: () => void };
type Props = {
  id: string; title: string; category: string; values: Record<string, unknown>;
  play: Play;
  /** Heavy ones share a small number of places, and show a picture until someone asks. */
  cost: Cost;
  /** A picture of it. */
  still: string;
  card?: boolean;
  ref?: Ref<PreviewHandle>;
};
/** Seconds before a preview that's out of sight gives back its memory. Long enough to scroll past and return. */
const KEEP = 8;
/** Seconds a hovered preview goes on after the pointer leaves, so an entrance can finish. */
const LINGER = 5;

/** A small live example that costs nothing until it's seen or asked for. */
export function MotionPreview({ id, title, category, values, play: wanted, cost, still, card = true, ref }: Props) {
  const box = useRef<HTMLDivElement>(null), leave = useRef<(() => void) | null>(null), timer = useRef(0), gone = useRef(0);
  const [on, setOn] = useState(false), [paused, setPaused] = useState(false), [turn, setTurn] = useState(0), [near, setNear] = useState(false);
  // Until the page knows better, it does what most people get.
  const [play, setPlay] = useState(wanted);
  useEffect(() => { if (wanted !== "still" && (wantsStill() || savesData())) setPlay("click"); else if (wanted === "hover" && isTouch()) setPlay("click"); }, [wanted]);

  const stop = useCallback(() => { clearTimeout(timer.current); leave.current?.(); leave.current = null; setOn(false); setPaused(false); }, []);
  const start = useCallback((asked: boolean) => {
    clearTimeout(timer.current); setPaused(false);
    if (!leave.current) leave.current = takeTurn(cost, stop, asked);
    if (leave.current) setOn(true);
    return Boolean(leave.current);
  }, [cost, stop]);
  const replay = useCallback(() => { start(true); setTurn((t) => t + 1); }, [start]);
  useImperativeHandle(ref, () => ({ replay }), [replay]);

  useEffect(() => {
    const watcher = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), { rootMargin: "60px" });
    watcher.observe(box.current!);
    return () => { watcher.disconnect(); stop(); clearTimeout(gone.current); };
  }, [stop]);
  useEffect(() => {
    clearTimeout(gone.current);
    if (!near) { if (play === "view") stop(); else gone.current = window.setTimeout(stop, KEEP * 1000); return; }
    if (play !== "view" || start(false)) return;
    // Every place is taken. It shows its picture, and tries again as others leave.
    const again = window.setInterval(() => { if (start(false)) clearInterval(again); }, 700);
    return () => clearInterval(again);
  }, [near, play, start, stop]);

  const enter = () => { if (play === "hover") { clearTimeout(timer.current); if (on) setPaused(false); else timer.current = window.setTimeout(() => start(true), 90); } };
  const exit = () => { if (play !== "hover") return; clearTimeout(timer.current); if (on) timer.current = window.setTimeout(() => setPaused(true), LINGER * 1000); };
  const asks = play === "hover" || play === "click";
  return (
    <div ref={box} className="mo-preview" onPointerEnter={(e) => { if (e.pointerType === "mouse") enter(); }} onPointerLeave={(e) => { if (e.pointerType === "mouse") exit(); }}>
      <Stage id={id} category={category} values={values} card={card} turn={turn} paused={paused || !near} live={on} ground="light" label={`${title}, ${on ? "live example" : "picture"}`} still={play === "view" && !near ? undefined : still} stillAfter={play === "view" ? 1200 : 0}>
        {asks && !on && <button type="button" className="mo-play" onClick={() => start(true)} aria-label={`Play ${title}`}><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1.6v8.8L10.4 6z" fill="currentColor" /></svg>Play</button>}
      </Stage>
    </div>
  );
}
