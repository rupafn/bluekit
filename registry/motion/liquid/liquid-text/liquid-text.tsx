"use client";

import { useRef, type ElementType, type PointerEvent } from "react";
import { clamp, paintWords, pull, spring, useActive, useInk, useLatest, useStill, type MotionProps } from "../../motion-kit";
import { HEAD, NOISE, sheet, useSurface } from "../../motion-gl";
import "./liquid-text.css";

type Props = MotionProps & {
  text: string;
  /** The tag to use, such as "h1". */
  as?: ElementType;
  /** How much the water bends the letters, from 0 to 1. It's kept low enough to read. */
  intensity?: number;
  /** How fast the water moves. */
  speed?: number;
  /** The size of the waves, from 0 to 1. */
  waveSize?: number;
  /** Bends more around the pointer. */
  interactive?: boolean;
};

const DRAW = `${HEAD}${NOISE}
uniform sampler2D art; uniform float bend; uniform float big; uniform vec3 at; uniform vec2 px;
vec2 flow(vec2 p, float t) { float e = 0.08; float a = noise(p + vec2(t * 0.5, t)) + 0.45 * noise(p * 2.3 - vec2(t * 0.9, -t * 0.3)); float b = noise(p + vec2(e, 0) + vec2(t * 0.5, t)) + 0.45 * noise((p + vec2(e, 0)) * 2.3 - vec2(t * 0.9, -t * 0.3)); float c = noise(p + vec2(0, e) + vec2(t * 0.5, t)) + 0.45 * noise((p + vec2(0, e)) * 2.3 - vec2(t * 0.9, -t * 0.3)); return vec2(b - a, c - a) / e; }
void main() {
  // Measured in letter heights, so big and small text look the same.
  vec2 p = uv * px; float around = at.z * exp(-dot(p - at.xy, p - at.xy) / 1.1);
  vec2 lean = flow(p * mix(3.4, 0.9, big), time * 0.45);
  vec2 off = lean * bend * (0.034 + 0.04 * around) / px;
  float r = texture(art, uv + off * 1.12).a; vec4 c = texture(art, uv + off); float b = texture(art, uv + off * 0.88).a;
  float a = max(max(r, c.a), b); vec3 ink = c.rgb / max(c.a, 0.001);
  ink = c.a > 0.01 ? ink : textureLod(art, uv + off, 3.0).rgb / max(textureLod(art, uv + off, 3.0).a, 0.001);
  // Light catches the slopes of the water inside the letters.
  float light = smoothstep(0.55, 1.5, dot(lean, normalize(vec2(-0.5, 0.86))));
  ink = mix(ink, vec3(1.0), light * 0.3 * min(1.0, bend * 1.5));
  color = vec4(ink * a, a);
}`;

export function LiquidText({ text, as: Tag = "span", intensity = 0.45, speed = 1, waveSize = 0.5, interactive = true, className = "", style, disabled, reducedMotion, paused }: Props) {
  const host = useRef<HTMLElement>(null), words = useRef<HTMLSpanElement>(null);
  const still = useStill({ disabled, reducedMotion });
  const active = useActive(host, !still) && !paused;
  const live = useLatest({ intensity: clamp(intensity), speed, waveSize: clamp(waveSize) });
  const goal = useRef({ x: 0, y: 0, on: 0 }), x = useRef(spring()), y = useRef(spring()), on = useRef(spring()), clock = useRef(0), em = useRef(16);
  const ink = useInk(words, !still);
  const { state } = useSurface(host, (surface, size) => {
    const draw = surface.shader(DRAW);
    const print = (width: number, height: number) => surface.picture(sheet(width, height, 2, (c) => {
      const a = words.current!.getBoundingClientRect(), b = host.current!.getBoundingClientRect(), k = b.width / width || 1;
      em.current = parseFloat(getComputedStyle(words.current!).fontSize);
      c.translate((a.left - b.left) / k, (a.top - b.top) / k); paintWords(c, words.current!);
    }));
    let box = size, art = print(size.width, size.height);
    return {
      resize(width, height) { box = { ...box, width, height }; surface.drop(art); art = print(width, height); },
      draw(_, step) {
        const now = live.current, to = goal.current;
        clock.current += step * now.speed;
        pull(x.current, to.x, 110, 20, step); pull(y.current, to.y, 110, 20, step); pull(on.current, to.on, 50, 14, step);
        draw({ art, time: clock.current, bend: now.intensity, big: now.waveSize, px: [box.width / em.current, box.height / em.current], at: [x.current.value / em.current, y.current.value / em.current, on.current.value] });
      },
    };
  }, { on: !still, active, sharp: 2, key: `${text}|${ink}` });
  const move = (event: PointerEvent<HTMLElement>) => { const box = event.currentTarget.getBoundingClientRect(); goal.current = { x: event.clientX - box.left, y: box.bottom - event.clientY, on: interactive ? 1 : 0 }; };
  const leave = () => { goal.current.on = 0; };
  return (
    <Tag ref={host} className={`bk-liquid-text ${className}`.trim()} style={style} data-state={state} onPointerMove={still ? undefined : move} onPointerDown={still ? undefined : move} onPointerLeave={leave} onPointerCancel={leave}>
      <span ref={words}>{text}</span>
    </Tag>
  );
}
