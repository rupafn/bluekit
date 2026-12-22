"use client";

import { useEffect, useMemo, useRef, type ElementType } from "react";
import { letters, readOnly, useActive, useFrame, useLatest, useStill, type MotionProps } from "../../motion-kit";
import "./typewriter-text.css";

type Props = MotionProps & {
  /** One phrase, or several to type one after another. */
  text: string | string[];
  /** The tag to use, such as "h1". */
  as?: ElementType;
  /** Letters typed each second. */
  speed?: number;
  /** Letters deleted each second. */
  deleteSpeed?: number;
  /** Seconds to stay on each finished phrase. */
  hold?: number;
  /** Seconds to wait first. */
  delay?: number;
  /** Starts again after the last phrase. */
  loop?: boolean;
  /** Shows the blinking line. */
  cursor?: boolean;
  onAnimationComplete?: () => void;
};

export function TypewriterText({ text, as: Tag = "span", speed = 17, deleteSpeed = 38, hold = 1.7, delay = 0.2, loop = true, cursor = true, className = "", style, disabled, reducedMotion, paused, onAnimationComplete }: Props) {
  const host = useRef<HTMLElement>(null), shown = useRef<HTMLSpanElement>(null), line = useRef<HTMLElement>(null);
  const still = useStill({ disabled, reducedMotion });
  const joined = Array.isArray(text) ? text.join("\u0000") : text;
  const phrases = useMemo(() => joined.split("\u0000").filter(Boolean), [joined]);
  const active = useActive(host, !still) && !paused;
  const live = useLatest({ speed, deleteSpeed, hold, loop, phrases: phrases.map(letters), complete: onAnimationComplete });
  const at = useRef({ phrase: 0, letter: 0, wait: delay, going: "in" as "in" | "out" | "stop" });
  const first = useRef(delay);
  useEffect(() => { at.current = { phrase: 0, letter: 0, wait: first.current, going: "in" }; if (shown.current) shown.current.textContent = still ? joined.split("\u0000")[0] : ""; }, [joined, still]);
  useFrame((_, step) => {
    const now = live.current, me = at.current, phrase = now.phrases[me.phrase] ?? [];
    line.current?.toggleAttribute("data-busy", me.going !== "stop" && me.letter > 0 && me.letter < phrase.length);
    me.wait -= step;
    while (me.wait <= 0) {
      if (me.going === "in") {
        if (me.letter < phrase.length) {
          const typed = phrase[me.letter++];
          // People slow down after a comma and between words.
          me.wait += (1 / now.speed) * (/[.,!?;:]/.test(typed) ? 4 : typed === " " ? 1.5 : 0.65 + Math.random() * 0.7);
        } else if (me.phrase === now.phrases.length - 1 && !now.loop) { me.going = "stop"; now.complete?.(); return false; }
        else if (now.phrases.length === 1 && !now.loop) return false;
        else { me.going = "out"; me.wait += now.hold; }
      } else if (me.letter > 0) { me.letter--; me.wait += 1 / now.deleteSpeed; }
      else { me.going = "in"; me.phrase = (me.phrase + 1) % now.phrases.length; me.wait += 0.35; break; }
    }
    if (shown.current) shown.current.textContent = (now.phrases[me.phrase] ?? []).slice(0, me.letter).join("");
  }, active);
  return (
    <Tag ref={host} className={`bk-typewriter-text ${className}`.trim()} style={style}>
      <span style={readOnly}>{phrases.join(", ")}</span>
      {/* Every phrase takes up its space from the start, so the page below never jumps. */}
      {phrases.map((phrase) => <span key={phrase} aria-hidden="true" data-space>{phrase}</span>)}
      <span aria-hidden="true" data-shown><span ref={shown} />{cursor && <i ref={line} data-still={still || undefined} />}</span>
    </Tag>
  );
}
