"use client";

import { useRef, type ReactNode } from "react";
import { clamp, useActive, useLatest, useStill, type MotionProps } from "../../motion-kit";
import { HEAD, NOISE, toRgb, useSurface } from "../../motion-gl";
import "./aurora-background.css";

type Props = MotionProps & {
  /** The colours of the light, from the bottom edge upwards. */
  colors?: string[];
  /** The colour of the sky. */
  sky?: string;
  /** How bright the light is, from 0 to 1. */
  intensity?: number;
  /** How fast it moves. */
  speed?: number;
  /** How high the light reaches, from 0 to 1. */
  height?: number;
  /** Shows faint stars. */
  stars?: boolean;
  /** Shown on top. */
  children?: ReactNode;
};

const DRAW = `${HEAD}${NOISE}
uniform vec3 low; uniform vec3 mid; uniform vec3 top; uniform vec3 sky; uniform float bright; uniform float tall; uniform float stars;
// A curtain of light hanging in the sky: a clear lower edge that wanders, and thin rays rising out of it.
vec3 curtain(vec2 p, float seed, float t) {
  float bend = (layers(vec2(p.x * 0.55 + seed, t * 0.09 + seed)) - 0.5) * 1.1 + (noise(vec2(p.x * 1.7 - t * 0.07, seed * 3.0)) - 0.5) * 0.22;
  float up = p.y - 0.36 - bend * 0.62, fold = p.x * 5.0 + bend * 9.0;
  float rays = 0.42 + 0.58 * noise(vec2(fold * 1.9 + t * 0.32, seed + t * 0.12)) * (0.55 + 0.9 * noise(vec2(fold * 6.0 - t * 0.5, seed)));
  float reach = (0.16 + 0.5 * tall) * (0.5 + 1.0 * noise(vec2(p.x * 1.1 + t * 0.05, seed * 7.0)));
  float light = smoothstep(-0.035, 0.03, up) * exp(-max(up, 0.0) / reach) * rays;
  light *= smoothstep(0.25, 0.65, noise(vec2(p.x * 0.8 - t * 0.06, seed + 4.0)) + 0.12);
  float part = clamp(up / (reach * 2.2), 0.0, 1.0);
  return mix(mix(low, mid, smoothstep(0.0, 0.35, part)), top, smoothstep(0.35, 1.0, part)) * light;
}
void main() {
  vec2 p = vec2(uv.x * size.x / size.y, uv.y); float t = time;
  vec3 c = sky * (0.75 + 0.6 * (1.0 - uv.y));
  vec3 light = curtain(p, 1.3, t) + curtain(p * vec2(0.8, 1.0) + vec2(2.0, -0.1), 6.1, t * 0.8) * 0.65 + curtain(p * vec2(1.3, 1.0) + vec2(5.0, 0.09), 11.7, t * 1.15) * 0.35;
  vec2 cell = floor(gl_FragCoord.xy / 3.0); float star = step(0.9985, hash(cell)) * hash(cell + 7.0) * stars * smoothstep(0.15, 0.6, uv.y);
  c += star * 0.7 * (1.0 - clamp(dot(light, vec3(1.0)), 0.0, 1.0)); c += light * bright * 1.7; c = 1.0 - exp(-c * 1.35);
  color = vec4(c + (hash(gl_FragCoord.xy + 3.0) - 0.5) / 128.0, 1.0);
}`;

export function AuroraBackground({ colors = ["#5FE3A1", "#2FA7A0", "#B0567F"], sky = "#0A1822", intensity = 0.6, speed = 1, height = 0.5, stars = true, children, className = "", style, disabled, reducedMotion, paused }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const still = useStill({ disabled, reducedMotion });
  const active = useActive(host, !still) && !paused;
  const live = useLatest({ colors, sky, intensity, speed, height: clamp(height), stars });
  const { state } = useSurface(host, (surface) => {
    const draw = surface.shader(DRAW);
    let clock = 40;
    return { draw(_, step) {
      const now = live.current, all = now.colors.length ? now.colors : ["#5FE3A1"], pick = (i: number) => toRgb(all[Math.min(i, all.length - 1)]);
      clock += step * now.speed;
      draw({ time: clock, low: pick(0), mid: pick(1), top: pick(2), sky: toRgb(now.sky), bright: now.intensity, tall: now.height, stars: now.stars ? 1 : 0 });
    } };
  }, { on: true, active, sharp: 0.8, key: still ? `still|${colors.join()}|${sky}|${intensity}|${height}|${stars}` : "moving" });
  return (
    <div ref={host} className={`bk-aurora-background ${className}`.trim()} style={{ backgroundColor: sky, ...style }} data-state={state}>
      {children && <div>{children}</div>}
    </div>
  );
}
