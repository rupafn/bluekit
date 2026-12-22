"use client";

import { useRef, type PointerEvent } from "react";
import { drawFitted, loadImage, useActive, useLatest, useStill, type MotionProps } from "../../motion-kit";
import { HEAD, sheet, useSurface } from "../../motion-gl";
import "./liquid-distortion.css";

type Props = MotionProps & {
  src: string;
  /** Describes the picture. Leave it empty if it's only decoration. */
  alt: string;
  /** How far the picture is dragged, from 0 to 1. */
  intensity?: number;
  /** How wide the pointer's push is, from 0 to 1. */
  radius?: number;
  /** Seconds until the picture is itself again. */
  restore?: number;
  /** Splits the colours a little where it moves, from 0 to 1. */
  fringe?: number;
};

/** Every point remembers how it was pushed, drifts along with the push, and forgets it slowly. */
const FLOW = `${HEAD}
uniform sampler2D now; uniform vec4 at; uniform vec2 push; uniform float reach; uniform float keep;
void main() {
  float shape = size.x / size.y; vec2 d = 1.0 / size, here = texture(now, uv - texture(now, uv).xy * 0.012).xy;
  here = mix(here, (texture(now, uv + vec2(d.x, 0)).xy + texture(now, uv - vec2(d.x, 0)).xy + texture(now, uv + vec2(0, d.y)).xy + texture(now, uv - vec2(0, d.y)).xy) * 0.25, 0.18) * keep;
  vec2 a = vec2(at.x * shape, at.y), b = vec2(at.z * shape, at.w), p = vec2(uv.x * shape, uv.y), line = b - a;
  float along = clamp(dot(p - a, line) / max(dot(line, line), 1e-6), 0.0, 1.0), far = length(p - a - line * along);
  here += push * exp(-far * far / (reach * reach));
  color = vec4(clamp(here, -1.0, 1.0), 0.0, 1.0);
}`;
const DRAW = `${HEAD}
uniform sampler2D art; uniform sampler2D flow; uniform float amount; uniform float fringe;
void main() {
  vec2 f = texture(flow, uv).xy, d = 2.0 / vec2(textureSize(flow, 0)); f *= smoothstep(0.0, 0.08, length(f)) ;
  vec2 off = f * amount * 0.2; vec2 edge = smoothstep(vec2(0), vec2(0.03), uv) * smoothstep(vec2(0), vec2(0.03), 1.0 - uv); off *= edge.x * edge.y;
  vec3 c = vec3(texture(art, uv - off * (1.0 + fringe * 0.12)).r, texture(art, uv - off).g, texture(art, uv - off * (1.0 - fringe * 0.12)).b);
  float slope = length(texture(flow, uv + vec2(0, d.y)).xy) - length(texture(flow, uv - vec2(0, d.y)).xy);
  color = vec4(c + slope * 0.16 * amount, 1.0);
}`;

export function LiquidDistortion({ src, alt, intensity = 0.6, radius = 0.4, restore = 1.4, fringe = 0.3, className = "", style, disabled, reducedMotion, paused }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const still = useStill({ disabled, reducedMotion });
  const active = useActive(host, !still) && !paused;
  const live = useLatest({ intensity, radius, restore, fringe });
  const strokes = useRef<number[][]>([]), last = useRef<{ x: number; y: number } | null>(null);
  const { state, wake } = useSurface(host, async (surface, size) => {
    if (!surface.fine) throw new Error("This device can't store fine movement.");
    const picture = await loadImage(src), flow = surface.shader(FLOW), draw = surface.shader(DRAW);
    const paint = (width: number, height: number) => surface.picture(sheet(width, height, Math.min(2, 1800 / width), (c) => drawFitted(c, picture, width, height)));
    const field = (width: number, height: number) => { const k = 180 / Math.max(width, height); return surface.target(Math.max(8, Math.round(width * k)), Math.max(8, Math.round(height * k))); };
    let art = paint(size.width, size.height), a = field(size.width, size.height), b = field(size.width, size.height), quiet = 0;
    return {
      resize(width, height) { [art, a, b].forEach((t) => surface.drop(t)); art = paint(width, height); a = field(width, height); b = field(width, height); },
      draw(_, step) {
        const now = live.current, keep = Math.exp((-step * 4.6) / Math.max(0.1, now.restore));
        const list = strokes.current.splice(0);
        quiet = list.length ? 0 : quiet + step;
        (list.length ? list : [[0, 0, 0, 0, 0, 0]]).forEach(([x, y, fx, fy, px, py], i) => { flow({ now: a, at: [x, y, fx, fy], push: [px, py], reach: 0.04 + now.radius * 0.26, keep: i ? 1 : keep }, b); [a, b] = [b, a]; });
        draw({ art, flow: a, amount: now.intensity, fringe: now.fringe });
        if (quiet > now.restore * 1.8 + 0.3) return false;
      },
    };
  }, { on: !still, active, key: src });
  const move = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect(), x = (event.clientX - box.left) / box.width, y = 1 - (event.clientY - box.top) / box.height, before = last.current;
    last.current = { x, y };
    if (!before) return;
    // Quick movements push harder, up to a limit.
    const dx = x - before.x, dy = y - before.y, far = Math.hypot(dx, dy) || 1, push = Math.min(0.34, far * 9);
    strokes.current.push([before.x, before.y, x, y, (dx / far) * push, (dy / far) * push]);
    if (active) wake();
  };
  const leave = () => { last.current = null; };
  return (
    <div ref={host} className={`bk-liquid-distortion ${className}`.trim()} style={style} data-state={state} onPointerMove={still ? undefined : move} onPointerLeave={leave} onPointerCancel={leave} onPointerUp={(e) => { if (e.pointerType !== "mouse") leave(); }}>
      <img src={src} alt={alt} draggable={false} />
    </div>
  );
}
