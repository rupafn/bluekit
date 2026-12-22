"use client";

import { useEffect, useRef, type PointerEvent } from "react";
import { drawFitted, loadImage, pull, spring, useActive, useLatest, useStill, type MotionProps } from "../../motion-kit";
import { HEAD, NOISE, sheet, useSurface } from "../../motion-gl";
import "./image-displacement.css";

type Props = MotionProps & {
  src: string;
  /** Describes the picture. Leave it empty if it's only decoration. */
  alt: string;
  /** What the picture is seen through. */
  pattern?: "ribs" | "waves" | "facets";
  /** Your own displacement map in place of a pattern. Red moves sideways and green moves up and down. */
  map?: string;
  /** How far the picture is pushed, from 0 to 1. */
  intensity?: number;
  /** How many ribs, waves or facets fit across. */
  scale?: number;
  /** How wide the area around the pointer is, from 0 to 1. */
  radius?: number;
  /** How much of the effect stays when the pointer is away, from 0 to 1. */
  resting?: number;
};

const DRAW = `${HEAD}${NOISE}
uniform sampler2D art; uniform sampler2D map; uniform float kind; uniform float push; uniform float count; uniform float reach; uniform float rest; uniform vec3 at;
vec3 facet(vec2 p) { vec2 i = floor(p), f = fract(p), c = vec2(0); float near = 9.0, next = 9.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 o = vec2(x, y), q = o + 0.5 + 0.45 * spin(i + o) - f; float d = dot(q, q); if (d < near) { next = near; near = d; c = i + o; } else next = min(next, d); }
  return vec3(spin(c + 3.7), smoothstep(0.0, 0.05, sqrt(next) - sqrt(near))); }
void main() {
  float shape = size.x / size.y; vec2 p = vec2(uv.x * shape, uv.y), to = vec2(at.x * shape, at.y);
  float close = kind < 0.5 ? abs(p.x - to.x) : length(p - to);
  float amount = max(rest, at.z * (1.0 - smoothstep(reach * 0.35, reach, close)));
  vec2 move = vec2(0); float light = 0.0;
  if (kind > 2.5) { vec4 m = texture(map, uv); move = (m.rg - 0.5) * 0.3; }
  else if (kind < 0.5) { float r = fract(uv.x * count) - 0.5; move.x = -r * (0.8 + 0.6 * r * r) * 0.22 * 10.0 / count * 1.6; light = pow(abs(r) * 2.0, 9.0) * -0.35 + pow(max(0.0, 1.0 - abs(r + 0.24) * 5.0), 3.0) * 0.13; }
  else if (kind < 1.5) { vec2 q = p * count * 0.55; float a = layers(q + time * 0.08), b = layers(q + 7.3 - time * 0.06); move = (vec2(a, b) - 0.5) * 0.36; light = (a - b) * 0.25; }
  else { vec3 f = facet(p * count * 0.6); move = f.xy * 0.1; light = f.x * 0.09 - (1.0 - f.z) * 0.12; }
  vec2 off = move * push * amount * vec2(1.0 / shape, 1.0);
  vec3 c = vec3(texture(art, uv + off * 1.03).r, texture(art, uv + off).g, texture(art, uv + off * 0.97).b);
  color = vec4(c + light * amount * min(1.0, push * 1.6), 1.0);
}`;
const KINDS = { ribs: 0, waves: 1, facets: 2 };

export function ImageDisplacement({ src, alt, pattern = "ribs", map, intensity = 0.6, scale = 14, radius = 0.45, resting = 0, className = "", style, disabled, reducedMotion, paused }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const still = useStill({ disabled, reducedMotion });
  const active = useActive(host, !still) && !paused;
  const live = useLatest({ pattern, intensity, scale, radius, resting });
  const goal = useRef({ x: 0.5, y: 0.5, on: 0 }), x = useRef(spring(0.5)), y = useRef(spring(0.5)), on = useRef(spring());
  const { state, wake } = useSurface(host, async (surface, size) => {
    const [picture, custom] = await Promise.all([loadImage(src), map ? loadImage(map) : null]), draw = surface.shader(DRAW);
    const paint = (width: number, height: number) => surface.picture(sheet(width, height, Math.min(2, 1800 / width), (c) => drawFitted(c, picture, width, height)));
    let art = paint(size.width, size.height);
    const chart = surface.picture(custom ? sheet(512, 512, 1, (c) => drawFitted(c, custom, 512, 512)) : sheet(1, 1, 1, () => {}));
    return {
      resize(width, height) { surface.drop(art); art = paint(width, height); },
      draw(time, step) {
        const now = live.current, to = goal.current;
        // Appears where the pointer is, instead of sliding in from where it last was.
        if (to.on && on.current.value < 0.02) { x.current = spring(to.x); y.current = spring(to.y); }
        const busy = [pull(x.current, to.x, 90, 19, step), pull(y.current, to.y, 90, 19, step), pull(on.current, to.on, 60, 15, step)].some(Boolean);
        draw({ art, map: chart, kind: custom ? 3 : KINDS[now.pattern], push: now.intensity, count: Math.max(1, now.scale), reach: 0.15 + now.radius, rest: now.resting, at: [x.current.value, y.current.value, on.current.value], time });
        if (!busy && !to.on && !(now.resting && now.pattern === "waves")) return false;
      },
    };
  }, { on: !still, active, key: `${src}|${map}` });
  // Draws again when a setting changes while it's resting.
  useEffect(() => wake(), [wake, pattern, intensity, scale, radius, resting]);
  const move = (event: PointerEvent<HTMLElement>) => { const box = event.currentTarget.getBoundingClientRect(); goal.current = { x: (event.clientX - box.left) / box.width, y: 1 - (event.clientY - box.top) / box.height, on: 1 }; if (active) wake(); };
  const leave = () => { goal.current.on = 0; };
  return (
    <div ref={host} className={`bk-image-displacement ${className}`.trim()} style={style} data-state={state} onPointerMove={still ? undefined : move} onPointerDown={still ? undefined : move} onPointerLeave={leave} onPointerCancel={leave}>
      <img src={src} alt={alt} draggable={false} />
    </div>
  );
}
