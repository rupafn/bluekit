"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";
import { clamp, pull, spring, useActive, useLatest, useStill, type MotionProps } from "../../motion-kit";
import { HEAD, NOISE, toRgb, useSurface } from "../../motion-gl";
import "./fluid-background.css";

type Props = MotionProps & {
  /** Two to four colours, from the deepest to the lightest. */
  colors?: string[];
  /** How much the paint folds over itself, from 0 to 1. */
  intensity?: number;
  /** How fast it flows. */
  speed?: number;
  /** The size of the folds. Bigger numbers show more of them. */
  scale?: number;
  /** How much light the folds catch, from 0 to 1. */
  shine?: number;
  /** Pushes the paint around the pointer. */
  interactive?: boolean;
  /** Shown on top. */
  children?: ReactNode;
};

const DRAW = `${HEAD}${NOISE}
uniform vec3 one; uniform vec3 two; uniform vec3 three; uniform vec3 four; uniform float fold; uniform float zoom; uniform float shine; uniform vec3 at;
// Paint poured into paint: each layer of noise carries the next one along.
float paint(vec2 p, float t, out vec2 q, out vec2 r) {
  q = vec2(layers(p + t * 0.06), layers(p + vec2(5.2, 1.3) - t * 0.045));
  r = vec2(layers(p + fold * 3.4 * q + vec2(1.7, 9.2) + t * 0.05), layers(p + fold * 3.4 * q + vec2(8.3, 2.8) - t * 0.04));
  return layers(p + fold * 3.4 * r);
}
void main() {
  vec2 p = vec2(uv.x * size.x / size.y, uv.y), to = vec2(at.x * size.x / size.y, at.y), away = p - to;
  p += away * exp(-dot(away, away) * 9.0) * at.z * 0.55; p *= zoom;
  vec2 q, r, q2, r2; float h = paint(p, time, q, r), e = 0.012;
  float hx = paint(p + vec2(e, 0), time, q2, r2), hy = paint(p + vec2(0, e), time, q2, r2);
  vec3 c = mix(one, two, smoothstep(0.25, 0.72, h)); c = mix(c, three, smoothstep(0.42, 0.75, q.y + (h - 0.5) * 0.4)); c = mix(c, four, smoothstep(0.5, 0.82, r.x) * 0.85);
  vec3 n = normalize(vec3((h - hx) / e, (h - hy) / e, 1.6)); vec3 sun = normalize(vec3(-0.5, 0.65, 0.75));
  float lit = dot(n, sun); c *= 0.72 + 0.42 * lit; c += pow(max(dot(n, normalize(sun + vec3(0, 0, 1))), 0.0), 46.0) * shine * 0.5;
  color = vec4(c + (hash(gl_FragCoord.xy) - 0.5) / 160.0, 1.0);
}`;

export function FluidBackground({ colors = ["#0B2B33", "#1F6F78", "#C6DDD6", "#D96C8A"], intensity = 0.55, speed = 1, scale = 1.5, shine = 0.4, interactive = true, children, className = "", style, disabled, reducedMotion, paused }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const still = useStill({ disabled, reducedMotion });
  const active = useActive(host, !still) && !paused;
  const live = useLatest({ colors, intensity: clamp(intensity), speed, scale, shine });
  const goal = useRef({ x: 0.5, y: 0.5, on: 0 }), x = useRef(spring(0.5)), y = useRef(spring(0.5)), on = useRef(spring());
  // Soft shapes don't need every pixel, so it draws fewer and lets the browser smooth them.
  const { state } = useSurface(host, (surface) => {
    const draw = surface.shader(DRAW.replace("float layers(vec2 p) { float sum = 0.0, part = 0.5;", "float layers(vec2 p) { float sum = 0.0, part = 0.58;").replace("i < 5; i++) { sum += part * noise(p)", "i < 3; i++) { sum += part * noise(p)"));
    let clock = 20;
    return { draw(_, step) {
      const now = live.current, to = goal.current, all = now.colors.length ? now.colors : ["#18181B"], pick = (i: number) => toRgb(all[Math.min(i, all.length - 1)]);
      clock += step * now.speed * 1.6;
      pull(x.current, to.x, 24, 9, step); pull(y.current, to.y, 24, 9, step); pull(on.current, to.on, 20, 8, step);
      draw({ time: clock, one: pick(0), two: pick(1), three: pick(2), four: pick(3), fold: now.intensity, zoom: now.scale, shine: now.shine, at: [x.current.value, y.current.value, on.current.value] });
    } };
  }, { on: true, active, sharp: 0.75, key: still ? `still|${colors.join()}|${intensity}|${scale}|${shine}` : "moving" });
  const move = (event: PointerEvent<HTMLElement>) => { const box = event.currentTarget.getBoundingClientRect(); goal.current = { x: (event.clientX - box.left) / box.width, y: 1 - (event.clientY - box.top) / box.height, on: interactive ? 1 : 0 }; };
  return (
    <div ref={host} className={`bk-fluid-background ${className}`.trim()} style={{ backgroundColor: colors[1] ?? colors[0], ...style }} data-state={state} onPointerMove={still ? undefined : move} onPointerLeave={() => { goal.current.on = 0; }}>
      {children && <div>{children}</div>}
    </div>
  );
}
