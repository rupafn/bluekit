"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useStill, type MotionProps } from "../../../motion/motion-kit";
import { FlowerHead, Leaf, type FlowerKind } from "../../bloom-flower";
import type { BloomStyle } from "../../bloom-kit";
import "./postage-notification.css";

type Tone = "info" | "success" | "warning" | "error";
type Props = Omit<MotionProps, "disabled" | "paused"> & {
  /** What happened, in a few words. */
  title: ReactNode;
  /** What it means, or what to do next. */
  children?: ReactNode;
  /** What kind of news it is. The stamp, the word on the postmark and the edge all change. */
  tone?: "info" | "success" | "warning" | "error";
  /** One thing people can do, such as { label: "Undo", onClick }. */
  action?: { label: string; onClick: () => void };
  /** Runs when it's closed. Leave it out for a notice that stays. */
  onClose?: () => void;
  /** Seconds before it closes by itself. It waits while someone is reading it. 0 keeps it open. Errors always stay. */
  closeAfter?: number;
  /** The word on the postmark. Leave it out for one that fits the tone. */
  postmark?: string;
  /** The price on the stamp. It's only decoration. */
  value?: string;
  /** Shows it without a landing. */
  flat?: boolean;
};
const MARK: Record<Tone, string> = { info: "NOTICE", success: "ARRIVED", warning: "TAKE CARE", error: "RETURNED" };

/** The flower on each stamp. Something that didn't arrive gets one that hasn't opened. */
const ART: Record<Tone, { kind: FlowerKind; seed: number; colours?: Record<string, string> }> = { info: { kind: "violet", seed: 1, colours: { "--bloom-petal": "#8FAAD0", "--bloom-petal-deep": "#44688F" } }, success: { kind: "blossom", seed: 2 }, warning: { kind: "daisy", seed: 3, colours: { "--bloom-petal": "#F0DDA8", "--bloom-petal-deep": "#96681A" } }, error: { kind: "cosmos", seed: 4, colours: { "--bloom-petal": "#D9909A", "--bloom-petal-deep": "#8E3040" } } };
/** Each tone has its own stamp, so it isn't told by colour alone. */
function Stamp({ tone, value, id }: { tone: Tone; value: string; id: string }) {
  const art = ART[tone];
  const teeth = (w: number, h: number, r = 2.6, gap = 6.4) => { const nx = Math.round(w / gap), ny = Math.round(h / gap), sx = w / nx, sy = h / ny; let d = "M0 0"; for (let i = 0; i < nx; i++) d += `h${(sx / 2 - r).toFixed(2)}a${r} ${r} 0 0 0 ${2 * r} 0h${(sx / 2 - r).toFixed(2)}`; for (let i = 0; i < ny; i++) d += `v${(sy / 2 - r).toFixed(2)}a${r} ${r} 0 0 0 0 ${2 * r}v${(sy / 2 - r).toFixed(2)}`; for (let i = 0; i < nx; i++) d += `h${-(sx / 2 - r).toFixed(2)}a${r} ${r} 0 0 0 ${-2 * r} 0h${-(sx / 2 - r).toFixed(2)}`; for (let i = 0; i < ny; i++) d += `v${-(sy / 2 - r).toFixed(2)}a${r} ${r} 0 0 0 0 ${-2 * r}v${-(sy / 2 - r).toFixed(2)}`; return `${d}Z`; };
  return (
    <svg viewBox="-3 -3 70 84" aria-hidden="true">
      <path d={teeth(64, 78)} className="bk-postage-notification-paper" />
      <clipPath id={id}><rect x="6" y="6" width="52" height="66" /></clipPath>
      <g clipPath={`url(#${id})`}>
        <rect x="6" y="6" width="52" height="66" className="bk-postage-notification-ground" />
        <g transform={`translate(32 ${tone === "error" ? 40 : 35}) scale(0.23)`} style={art.colours as BloomStyle}>
          <path d={tone === "error" ? "M0 0C26 34 10 84 -8 150" : "M0 0C10 50 4 96 -8 150"} fill="none" stroke="var(--bloom-stem, #51694F)" strokeWidth="5" strokeLinecap="round" />
          <Leaf x={6} y={104} length={86} turn={56} line={3.4} /><Leaf x={2} y={124} length={78} turn={-58} line={3.4} />
          <FlowerHead kind={art.kind} seed={art.seed} open={tone === "error" ? 0.56 : 1} duration={0} line={4} />
        </g>
      </g>
      <rect x="6" y="6" width="52" height="66" className="bk-postage-notification-frame" /><text x="10" y="17">{value}</text>
    </svg>
  );
}
export function PostageNotification({ title, children, tone = "info", action, onClose, closeAfter = 0, postmark, value = "2p", flat = false, className = "", style, reducedMotion }: Props) {
  const id = useId().replace(/[^\w-]/g, ""), still = useStill({ reducedMotion }), [held, setHeld] = useState(false), [gone, setGone] = useState(false), left = useRef(closeAfter * 1000), close = useRef(onClose), node = useRef<HTMLDivElement>(null);
  close.current = onClose;
  const leave = () => { if (still || flat) return close.current?.(); setGone(true); };
  useEffect(() => { left.current = closeAfter * 1000; }, [closeAfter]);
  // Time only runs while nobody is pointing at it or using it, and the tab is open.
  useEffect(() => {
    if (!closeAfter || !onClose || held || gone || tone === "error") return;
    const start = Date.now(), timer = setTimeout(() => leave(), left.current);
    return () => { clearTimeout(timer); left.current = Math.max(800, left.current - (Date.now() - start)); };
  }, [closeAfter, held, gone, tone, Boolean(onClose)]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const hide = () => setHeld(document.hidden); document.addEventListener("visibilitychange", hide); return () => document.removeEventListener("visibilitychange", hide); }, []);
  const words = postmark ?? MARK[tone];
  return (
    <div ref={node} className={`bk-postage-notification ${className}`.trim()} style={style as BloomStyle} data-tone={tone} data-flat={flat || still || undefined} data-gone={gone || undefined} role={tone === "error" || tone === "warning" ? "alert" : "status"}
      onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={(e) => { if (!node.current?.contains(e.relatedTarget)) setHeld(false); }} onAnimationEnd={(e) => { if (gone && e.target === node.current) close.current?.(); }}>
      <div className="bk-postage-notification-letter">
        <div className="bk-postage-notification-words"><p><strong>{title}</strong></p>{children && <div>{children}</div>}{(action || onClose) && <p className="bk-postage-notification-do">{action && <button type="button" onClick={action.onClick}>{action.label}</button>}{onClose && <button type="button" onClick={leave}>Dismiss</button>}</p>}</div>
        <div className="bk-postage-notification-post" aria-hidden="true">
          <Stamp tone={tone} value={value} id={`${id}s`} />
          <svg className="bk-postage-notification-mark" viewBox="0 0 118 62"><defs><path id={`${id}c`} d="M31 53.5A22.5 22.5 0 1 1 31.1 53.5" /><filter id={`${id}w`} x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.11 0.14" numOctaves="2" seed="6" /><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -3.4 2.55" result="m" /><feComposite in="SourceGraphic" in2="m" operator="in" /></filter></defs>
            <g filter={`url(#${id}w)`}><circle cx="31" cy="31" r="28" /><circle cx="31" cy="31" r="17" /><text textLength="112" lengthAdjust="spacing"><textPath href={`#${id}c`} startOffset="8%">{words}</textPath></text><path d="M20 31h22M24 26.5h14M24 35.5h14M62 16q6 -5 12 0t12 0t12 0t12 0M64 26q6 -5 12 0t12 0t12 0t12 0M64 36q6 -5 12 0t12 0t12 0t12 0M62 46q6 -5 12 0t12 0t12 0t12 0" /></g></svg>
        </div>
      </div>
    </div>
  );
}
