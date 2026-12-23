"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useStill, type MotionProps } from "../../../motion/motion-kit";
import { n, seeded, type BloomStyle } from "../../bloom-kit";
import "./scrapbook-gallery.css";

export type ScrapbookPhoto = {
  src: string;
  /** Describes the picture for people who can't see it. */
  alt: string;
  /** A short handwritten note. */
  note?: string;
  /** Its shape. */
  shape?: "square" | "tall" | "wide";
  /** A larger file for when it's opened. */
  large?: string;
};
type Props = Omit<MotionProps, "disabled" | "paused"> & {
  /** The photos, in order. */
  photos: ScrapbookPhoto[];
  /** What the album is, such as Summer at the lake. */
  label: string;
  /** What holds the photos on the page. */
  hold?: "tape" | "corners" | "pin" | "mixed";
  /** The colours of the tape. They take turns. */
  tapes?: string[];
  /** The most any photo leans, in degrees. */
  tilt?: number;
  /** The narrowest a photo gets, in pixels. */
  size?: number;
  /** Changes how things are laid down. */
  seed?: number;
  /** Runs when a photo is opened, with its place in the list. */
  onOpen?: (index: number) => void;
};
/** Torn washi tape. Both ends are ragged. */
function tape(seed: number) { const rand = seeded(seed), side = (x: number, out: number) => Array.from({ length: 6 }, (_, i) => `${n(x + out * (i % 2 ? rand(1.4, 3.4) : rand(0, 1)))} ${n(i * 4.4)}`); return `M${side(3, -1).join("L")}L${side(77, 1).reverse().join("L")}Z`; }

export function ScrapbookGallery({ photos, label, hold = "mixed", tapes = ["#E8C9CF", "#C9D3BC", "#CBDAEA", "#F1E2B0"], tilt = 2.6, size = 210, seed = 1, onOpen, className = "", style, reducedMotion }: Props) {
  const still = useStill({ reducedMotion }), dialog = useRef<HTMLDialogElement>(null), [at, setAt] = useState<number | null>(null), now = at === null ? null : photos[at], from = useRef<HTMLButtonElement | null>(null);
  const laid = useMemo(() => { const rand = seeded(seed * 19 + 4); return photos.map((_, i) => ({ turn: n(rand(-tilt, tilt)), hold: hold === "mixed" ? (["tape", "corners", "tape", "pin"] as const)[(i + seed) % 4] : hold, lean: n(rand(-7, 7)), place: n(rand(30, 62)), down: n(rand(0, 14)), tape: tapes[i % tapes.length], seed: Math.floor(rand(1, 900)) })); }, [photos.length, hold, tilt, seed, tapes.join()]); // eslint-disable-line react-hooks/exhaustive-deps
  const open = (i: number, button: HTMLButtonElement) => { from.current = button; setAt(i); onOpen?.(i); };
  useEffect(() => { if (at !== null && !dialog.current?.open) dialog.current?.showModal(); }, [at]);
  const go = (by: number) => setAt((i) => (i === null ? i : (i + by + photos.length) % photos.length));
  return (
    <section className={`bk-scrapbook-gallery ${className}`.trim()} style={{ "--size": `${size}px`, ...style } as BloomStyle} aria-label={label} data-still={still || undefined}>
      <ul>
        {photos.map(({ src, alt, note, shape = "square" }, i) => { const l = laid[i]; return (
          <li key={`${src}${i}`} data-shape={shape} style={{ "--turn": `${l.turn}deg`, "--down": `${l.down}px` } as BloomStyle}>
            <button type="button" onClick={(e) => open(i, e.currentTarget)} aria-label={`Open photo: ${alt}${note ? `. ${note}` : ""}`} aria-haspopup="dialog">
              <span className="bk-scrapbook-gallery-print"><img src={src} alt="" loading="lazy" decoding="async" draggable={false} />{note && <span className="bk-scrapbook-gallery-note">{note}</span>}</span>
              {l.hold === "tape" && <svg className="bk-scrapbook-gallery-tape" viewBox="0 0 80 22" style={{ left: `${l.place}%`, transform: `translateX(-50%) rotate(${l.lean}deg)`, color: l.tape }} aria-hidden="true"><path d={tape(l.seed)} fill="currentColor" fillOpacity="0.86" /><path d="M2 5H78M2 11H78M2 17H78" stroke="#FFF" strokeOpacity="0.36" strokeWidth="1.8" /><path d={`M${18 + (l.seed % 20)} 0L${14 + (l.seed % 20)} 22M${52 + (l.seed % 11)} 0L${55 + (l.seed % 11)} 22`} stroke="#5A3A30" strokeOpacity="0.1" strokeWidth="1.2" /></svg>}
              {l.hold === "corners" && ["tl", "tr", "bl", "br"].map((corner) => <svg key={corner} className="bk-scrapbook-gallery-corner" data-corner={corner} viewBox="0 0 26 26" aria-hidden="true"><path d="M0 0H26L0 26Z" fill="#3B3032" /><path d="M2.6 2.6H19.6L2.6 19.6Z" fill="none" stroke="#FFF" strokeOpacity="0.18" /></svg>)}
              {l.hold === "pin" && <svg className="bk-scrapbook-gallery-pin" viewBox="0 0 30 34" aria-hidden="true"><path d="M14 17L18 32" stroke="#8D878A" strokeWidth="1.6" strokeLinecap="round" /><ellipse cx="17" cy="21" rx="8" ry="3" fill="#3A2228" fillOpacity="0.2" /><circle cx="13" cy="11" r="8.6" fill="#A03B52" /><circle cx="13" cy="11" r="8.6" fill="#3A0818" fillOpacity="0.2" /><circle cx="11.8" cy="9.6" r="7.2" fill="#C4566E" /><ellipse cx="9.4" cy="6.8" rx="2.8" ry="1.8" fill="#FFF" fillOpacity="0.7" transform="rotate(-32 9.4 6.8)" /></svg>}
            </button>
          </li>
        ); })}
      </ul>
      <dialog ref={dialog} aria-label={now?.alt ?? label} onClose={() => { setAt(null); from.current?.focus(); }} onClick={(e) => { if (e.target === dialog.current) dialog.current?.close(); }} onKeyDown={(e) => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); go(e.key === "ArrowRight" ? 1 : -1); } }}>
        {now && <figure key={at}><img src={now.large ?? now.src} alt={now.alt} /><figcaption>{now.note ?? now.alt}</figcaption></figure>}
        <div><button type="button" onClick={() => go(-1)}>Back</button><span aria-live="polite">{(at ?? 0) + 1} of {photos.length}</span><button type="button" onClick={() => go(1)}>Next</button><button type="button" onClick={() => dialog.current?.close()}>Close</button></div>
      </dialog>
    </section>
  );
}
