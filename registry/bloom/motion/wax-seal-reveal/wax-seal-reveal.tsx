"use client";

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useStill, type MotionProps } from "../../../motion/motion-kit";
import { FlowerHead, type FlowerKind } from "../../bloom-flower";
import { n, seeded, useOwn, type BloomStyle } from "../../bloom-kit";
import "./wax-seal-reveal.css";

type Props = Omit<MotionProps, "disabled" | "paused"> & {
  /** The letter inside. Anything can go here, links and forms too. */
  children: ReactNode;
  /** One to three letters pressed into the wax. */
  initials?: string;
  /** The colour of the wax. Leave it out to use --bloom-accent. */
  wax?: string;
  /** The colour of the envelope. Leave it out to use --bloom-wash. */
  paper?: string;
  /** What the seal does, for screen readers. */
  label?: string;
  /** Written on the envelope, such as For Mei. */
  to?: ReactNode;
  /** Whether it's open, if you keep that yourself. */
  open?: boolean;
  /** Whether it starts open. */
  defaultOpen?: boolean;
  /** Runs when it opens. */
  onOpenChange?: (open: boolean) => void;
  /** Seconds from breaking the seal to reading the letter. */
  duration?: number;
};

/** Wax spreads a little further in some places than in others. */
function blob(seed: number, size: number, rough: number) {
  const rand = seeded(seed), count = 13, points = Array.from({ length: count }, (_, i) => { const a = (i / count) * Math.PI * 2, r = size * (1 + rand(-rough, rough)); return [Math.cos(a) * r, Math.sin(a) * r]; });
  const mid = (i: number) => { const a = points[i % count], b = points[(i + 1) % count]; return `${n((a[0] + b[0]) / 2)} ${n((a[1] + b[1]) / 2)}`; };
  return `M${mid(count - 1)}${points.map((p, i) => `Q${n(p[0])} ${n(p[1])} ${mid(i)}`).join("")}Z`;
}
/** The flap comes away along this line. What's above it stays on the flap, and what's below stays on the envelope. */
const CRACK = "M-74 -9L-58 -5L-47 -11L-37 1L-25 -3L-14 10L-3 6L7 15L17 5L29 8L38 -4L49 0L59 -9L74 -5";
/** Smaller cracks that run off from it first. */
const SPLITS = ["M-37 1L-41 14L-35 25L-39 38", "M-14 10L-9 23L-14 33", "M17 5L15 -9L22 -21L18 -34", "M38 -4L44 -16L40 -27", "M7 15L15 28L12 41L19 52"];
/** Chips that jump out: where from, how far, how high and how they turn. */
const CHIPS = [[-44, -4, -46, 26, 210, "l7 -2l3 5l-6 4z"], [-20, 4, -21, 40, -160, "l5 -4l6 3l-3 6l-6 0z"], [3, 10, 9, 34, 250, "l6 0l2 5l-7 3z"], [24, 6, 30, 46, -230, "l7 -3l3 4l-5 5z"], [44, -3, 54, 22, 180, "l5 -1l1 5l-5 1z"], [12, 12, 17, 18, -120, "l3 -2l3 3l-4 2z"]] as const;
/** The print on the lining. */
const PRINT: [x: number, y: number, size: number, turn: number, kind: FlowerKind][] = [[52, 14, 0.13, 12, "blossom"], [104, 30, 0.1, 70, "violet"], [150, 16, 0.14, 140, "cosmos"], [204, 34, 0.11, 30, "blossom"], [252, 14, 0.12, 200, "daisy"], [304, 20, 0.12, 80, "cosmos"], [132, 66, 0.12, 250, "daisy"], [182, 80, 0.13, 20, "blossom"], [232, 62, 0.12, 110, "violet"], [160, 108, 0.1, 60, "violet"], [200, 112, 0.11, 160, "cosmos"]];

const useAtOnce = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function WaxSealReveal({ children, initials = "B", wax, paper, label = "Break the seal and open the letter", to, open, defaultOpen = false, onOpenChange, duration = 3.4, className = "", style, reducedMotion }: Props) {
  const id = useId().replace(/[^\w-]/g, ""), still = useStill({ reducedMotion }), [now, setNow] = useOwn(open, defaultOpen, onOpenChange), first = useRef(true), letter = useRef<HTMLDivElement>(null);
  // Opening takes a moment. The letter can only be reached once it's out.
  const [out, setOut] = useState(now), [began, setBegan] = useState(now), seal = useMemo(() => [blob(5, 58, 0.06), blob(8, 44, 0.015)], []), mark = initials.trim().slice(0, 3).toUpperCase();
  // Decided while drawing, so the finished state is never painted before the movement starts. A letter that was open from the beginning has nothing to play.
  if (began && !now) setBegan(false);
  const play = now && !began && !still;
  useAtOnce(() => {
    if (first.current) { first.current = false; return; }
    // A letter comes folded in half, so how far it has to rise depends on how tall it is.
    const tall = letter.current?.offsetHeight ?? 0, small = Math.min(0.88, 200 / Math.max(1, tall / 2));
    letter.current?.style.setProperty("--small", `${n(small * 100) / 100}`); letter.current?.style.setProperty("--rise", `${n(-56 - (small * tall) / 2)}px`);
    if (!now) return setOut(false);
    const timer = setTimeout(() => setOut(true), still ? 0 : duration * 900);
    return () => clearTimeout(timer);
  }, [now, still, duration]);
  const pressed = useRef(false);
  useEffect(() => { if (out && pressed.current) { pressed.current = false; letter.current?.focus({ preventScroll: true }); } }, [out]);
  const vars: BloomStyle = { ...(wax ? { "--wax": wax } : {}), ...(paper ? { "--envelope": paper } : {}), "--time": `${still ? 0 : duration}s`, ...style };
  const piece = (side: "top" | "low") => (
    <g clipPath={`url(#${id}${side})`}>
      <path d={seal[0]} fill="#2A1018" fillOpacity="0.3" transform="translate(1.5 4)" />
      <g filter={`url(#${id}wax)`}><path d={seal[0]} style={{ fill: "var(--wax)" }} /></g>
      <g filter={`url(#${id}dip)`}><path d={`${seal[0]}${seal[1]}`} fillRule="evenodd" style={{ fill: "color-mix(in srgb, var(--wax) 94%, #FFF)" }} /></g>
      <circle r="38" fill="none" style={{ stroke: "color-mix(in srgb, var(--wax) 62%, #1A0008)" }} strokeWidth="0.9" strokeDasharray="0.2 3.4" strokeLinecap="round" />
      <g filter={`url(#${id}dip)`}><text textAnchor="middle" y={mark.length > 2 ? 9 : mark.length > 1 ? 11 : 16} style={{ fill: "color-mix(in srgb, var(--wax) 90%, #FFF)" }} fontSize={mark.length > 2 ? 25 : mark.length > 1 ? 33 : 47}>{mark}</text></g>
    </g>
  );
  const cracks = (...which: number[]) => <g className="bk-wax-seal-reveal-cracks" clipPath={`url(#${id}all)`}>{which.map((i) => <g key={i} data-goes={!i || undefined} style={{ "--late": i ? 0.3 + i * 0.09 : 0 } as BloomStyle}><path d={i ? SPLITS[i - 1] : CRACK} pathLength={1} stroke="#FFF" strokeOpacity="0.3" transform="translate(0.9 1.1)" /><path d={i ? SPLITS[i - 1] : CRACK} pathLength={1} stroke="#26060F" strokeOpacity="0.8" /></g>)}</g>;
  return (
    <div className={`bk-wax-seal-reveal ${className}`.trim()} style={vars} data-open={now || undefined} data-play={play || undefined} data-out={out || undefined}>
      <svg className="bk-wax-seal-reveal-back" viewBox="0 0 360 226" preserveAspectRatio="none" aria-hidden="true"><path d="M3 0H357Q360 0 360 3V223Q360 226 357 226H3Q0 226 0 223V3Q0 0 3 0Z" className="bk-wax-seal-reveal-inside" /><path d="M0 0L180 128L360 0" className="bk-wax-seal-reveal-lining" /></svg>
      <div ref={letter} className="bk-wax-seal-reveal-letter" tabIndex={-1} inert={!out || undefined}>{children}{play && !out && <i className="bk-wax-seal-reveal-fold" aria-hidden="true" />}</div>
      <svg className="bk-wax-seal-reveal-front" viewBox="0 0 360 226" preserveAspectRatio="none" aria-hidden="true">
        <defs><filter id={`${id}fibre`} x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.035 0.5" numOctaves="2" seed="4" /><feColorMatrix values="0 0 0 0 0.35 0 0 0 0 0.22 0 0 0 0 0.2 0 0 0 0.22 -0.06" /><feComposite in2="SourceGraphic" operator="in" /></filter></defs>
        <path d="M0 4L166 122Q180 131 194 122L360 4V223Q360 226 357 226H3Q0 226 0 223Z" className="bk-wax-seal-reveal-sides" />
        <path d="M2 225.4L164 106Q180 95 196 106L358 225.4Z" className="bk-wax-seal-reveal-pocket" /><path d="M2 225.4L164 106Q180 95 196 106L358 225.4" fill="none" stroke="#FFF" strokeOpacity="0.55" />
        <path d="M0 4L166 122Q180 131 194 122L360 4V226H0Z" filter={`url(#${id}fibre)`} />
      </svg>
      {to && <p className="bk-wax-seal-reveal-to" aria-hidden={now || undefined}>{to}</p>}
      <svg className="bk-wax-seal-reveal-shadow" viewBox="0 0 360 140" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0H360L198 131Q180 144 162 131Z" /></svg>
      <div className="bk-wax-seal-reveal-flap" aria-hidden="true">
        <svg viewBox="0 0 360 140" preserveAspectRatio="none"><path d="M0 0H360L198 131Q180 144 162 131Z" className="bk-wax-seal-reveal-top" /><path d="M0 0L162 131Q180 144 198 131L360 0" fill="none" stroke="#FFF" strokeOpacity="0.6" strokeWidth="1.4" /></svg>
        <svg viewBox="0 0 360 140" preserveAspectRatio="none">
          <path d="M0 0H360L198 131Q180 144 162 131Z" className="bk-wax-seal-reveal-top" /><path d="M14 0H346L194 123Q180 133 166 123Z" className="bk-wax-seal-reveal-lining" />
          <g className="bk-wax-seal-reveal-print">{PRINT.map(([x, y, size, turn, kind]) => <g key={x} transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`}><FlowerHead kind={kind} line={7} /></g>)}</g>
        </svg>
        <svg className="bk-wax-seal-reveal-stuck" viewBox="-74 -74 148 148">{piece("top")}{cracks(3, 4)}</svg>
      </div>
      <button type="button" className="bk-wax-seal-reveal-seal" aria-label={`${label}. ${initials}${to ? `. ${to}` : ""}`} aria-expanded={now} disabled={now} onClick={() => { pressed.current = true; setNow(true); }}>
        <svg viewBox="-74 -74 148 148" aria-hidden="true">
          <defs>
            <clipPath id={`${id}all`}><path d={seal[0]} /></clipPath><clipPath id={`${id}top`}><path d={`${CRACK}V-90H-74Z`} /></clipPath><clipPath id={`${id}low`}><path d={`${CRACK}V90H-74Z`} /></clipPath>
            {/* Light from the top left, on the wax and on what's pressed into it. */}
            <filter id={`${id}wax`} x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="4.2" result="b" /><feSpecularLighting in="b" surfaceScale="5" specularConstant="0.62" specularExponent="17" lightingColor="#FFF3EC" result="s"><feDistantLight azimuth="235" elevation="46" /></feSpecularLighting><feComposite in="s" in2="SourceAlpha" operator="in" result="s" /><feDiffuseLighting in="b" surfaceScale="4" diffuseConstant="1.18" lightingColor="#FFFFFF" result="d"><feDistantLight azimuth="235" elevation="58" /></feDiffuseLighting><feComposite in="d" in2="SourceGraphic" operator="arithmetic" k1="1" result="m" /><feMerge><feMergeNode in="m" /><feMergeNode in="s" /></feMerge></filter>
            <filter id={`${id}dip`} x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="1.1" result="b" /><feDiffuseLighting in="b" surfaceScale="2.6" diffuseConstant="1.12" lightingColor="#FFFFFF" result="d"><feDistantLight azimuth="235" elevation="56" /></feDiffuseLighting><feComposite in="d" in2="SourceGraphic" operator="arithmetic" k1="1" result="m" /><feSpecularLighting in="b" surfaceScale="2.4" specularConstant="0.5" specularExponent="20" lightingColor="#FFF3EC" result="s"><feDistantLight azimuth="235" elevation="44" /></feSpecularLighting><feComposite in="s" in2="SourceAlpha" operator="in" result="s" /><feMerge><feMergeNode in="m" /><feMergeNode in="s" /></feMerge></filter>
          </defs>
          {piece("low")}
          {cracks(0, 1, 2, 5)}
          {CHIPS.map(([x, y, out, up, turn, d], i) => <g key={i} className="bk-wax-seal-reveal-chip" style={{ "--out": `${out}px`, "--up": `${-up}px`, "--turn": `${turn}deg`, "--late": i * 0.006 } as BloomStyle}><path d={`M${x} ${y}${d}`} /></g>)}
        </svg>
      </button>
    </div>
  );
}
