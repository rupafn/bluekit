"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { useStill, type MotionProps } from "../../../motion/motion-kit";
import { FlowerHead, Leaf, type FlowerKind } from "../../bloom-flower";
import { unseen, type BloomStyle } from "../../bloom-kit";
import "./bloom-button.css";

export type BloomStatus = "idle" | "loading" | "success" | "error";
type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "style" | "className" | "disabled" | "onClick"> & Omit<MotionProps, "disabled" | "paused"> & {
  /** What the button does, such as Save recipe. */
  children: ReactNode;
  /** Runs when it's pressed. Return a promise and the button follows it: loading, then success or error. */
  onAction?: () => unknown;
  /** Sets the state yourself, for example from a form library. Leave it out and the button keeps its own. */
  status?: "idle" | "loading" | "success" | "error";
  /** Shown while it works. */
  loadingText?: string;
  /** Shown once it has worked. */
  successText?: string;
  /** Shown if it fails. People can press again. */
  errorText?: string;
  /** Which flower opens. */
  flower?: "blossom" | "cosmos" | "daisy" | "violet";
  /** The colour of the petals. Leave it out to use --bloom-petal. */
  petals?: string;
  /** The colour of the button. Leave it out to use --bloom-accent. */
  color?: string;
  /** Seconds the flower takes to open. */
  duration?: number;
  /** How big the open flower is, in pixels. */
  size?: number;
  /** Seconds until it goes back to the start. 0 keeps the flower. */
  resetAfter?: number;
  /** Turns the button off. */
  disabled?: boolean;
};

const useAtOnce = typeof window === "undefined" ? useEffect : useLayoutEffect;
const KEYS = ["idle", "loading", "success", "error"] as const;
/** What's really drawn in each state, as parts of size: half its width, and how far to move it so that its middle is the middle. */
const DRAWN = { idle: [0.205, 0.01, -0.019], loading: [0.205, 0.01, -0.019], success: [0.425, -0.005, 0], error: [0.216, -0.062, -0.01] };

export function BloomButton({ children, onAction, status, loadingText = "Saving", successText = "Saved", errorText = "Try again", flower = "blossom", petals, color, duration = 1.1, size = 52, resetAfter = 3.2, disabled, className = "", style, reducedMotion, ...props }: Props) {
  const [own, setOwn] = useState<BloomStatus>("idle"), now = status ?? own, still = useStill({ reducedMotion });
  const timer = useRef(0), alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; clearTimeout(timer.current); }; }, []);
  useEffect(() => {
    clearTimeout(timer.current);
    if (status === undefined && own === "success" && resetAfter > 0) timer.current = window.setTimeout(() => setOwn("idle"), resetAfter * 1000);
  }, [own, status, resetAfter]);
  async function press() {
    if (now === "loading") return;
    if (status !== undefined) return void onAction?.();
    let result: unknown;
    try {
      result = onAction?.();
      if (result instanceof Promise) { setOwn("loading"); await result; }
      if (alive.current) setOwn("success");
    } catch { if (alive.current) setOwn("error"); }
  }
  // The flower and the words are centred together. Each label leaves room for the flower as it looks in that state, and the flower goes to the label that's showing.
  const labels = useRef<HTMLSpanElement>(null), [wide, setWide] = useState<number>(), [first] = useState(now), [moved, setMoved] = useState(false), [half, dx, dy] = DRAWN[now];
  if (!moved && now !== first) setMoved(true);
  useAtOnce(() => {
    const label = labels.current?.querySelector<HTMLElement>("[data-on]"); if (!label) return;
    const look = () => setWide(label.offsetWidth);
    look(); const watcher = new ResizeObserver(look); watcher.observe(label, { box: "border-box" }); return () => watcher.disconnect();
  }, [now]);
  const place = { left: wide === undefined ? 0 : "50%", transform: `translate(${(half + dx) * size - (wide ?? 0) / 2}px, ${dy * size}px)` };
  const words = { idle: children, loading: loadingText, success: successText, error: errorText }, open = now === "success" ? 1 : now === "loading" ? 0.16 : 0.05, each = still ? 0 : duration * 0.62;
  const vars: BloomStyle = { ...(petals ? { "--bloom-petal": petals, "--bloom-petal-deep": `color-mix(in srgb, ${petals} 62%, #4A1030)` } : {}), ...(color ? { "--bloom-accent": color } : {}), "--size": `${size}px`, "--time": `${still ? 0 : duration}s`, ...style };
  return (
    <button type="button" {...props} className={`bk-bloom-button ${className}`.trim()} style={vars} data-status={now} data-still={still || undefined} data-moved={moved || undefined} disabled={disabled} aria-busy={now === "loading" || undefined} aria-disabled={now === "loading" || undefined} onClick={press}>
      {/* Every label keeps its place, so the button never changes width. */}
      <span ref={labels} className="bk-bloom-button-words">
        <span className="bk-bloom-button-flower" style={place} aria-hidden="true">
          <svg viewBox="-110 -110 220 220" aria-hidden="true">
            <g className="bk-bloom-button-leaves">{[[-128, 0], [118, 1], [172, 2]].map(([turn, i]) => <g key={i} style={{ transform: `rotate(${turn}deg)` }}><g className="bk-bloom-button-leaf" style={{ transitionDelay: now === "success" && !still ? `${duration * (0.3 + i * 0.09)}s` : "0s" }}><Leaf length={112} line={3} /></g></g>)}</g>
            <FlowerHead kind={flower} seed={4} open={open} duration={each} line={3.4} stagger={now === "success" ? duration * (flower === "daisy" ? 0.045 : 0.09) : 0.008} />
            <g className="bk-bloom-button-bud"><g transform="translate(-13 47) rotate(-17)"><Leaf length={92} line={3} /></g><g transform="translate(13 47) rotate(17) scale(-1 1)"><Leaf length={92} line={3} /></g><g transform="translate(0 52)"><Leaf length={104} width={34} line={3} /></g></g>
          </svg>
        </span>
        {KEYS.map((key) => <span key={key} className="bk-bloom-button-label" data-on={key === now || undefined} aria-hidden={key !== now || undefined} style={{ paddingInlineStart: DRAWN[key][0] * 2 * size + 11 }}>{words[key]}</span>)}
      </span>
      <span role="status" style={unseen}>{now === "idle" ? "" : words[now]}</span>
    </button>
  );
}
