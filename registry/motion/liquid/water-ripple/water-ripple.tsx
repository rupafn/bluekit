"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";
import { drawFitted, loadImage, useActive, useLatest, useStill, type MotionProps } from "../../motion-kit";
import { HEAD, NOISE, sheet, toRgb, useSurface } from "../../motion-gl";
import { Water, WATER } from "../../motion-water";
import "./water-ripple.css";

type Props = MotionProps & {
  /** The picture under the water. */
  src?: string;
  /** Describes the picture. Leave it empty if it's only decoration. */
  alt?: string;
  /** The colour of the water when there's no picture. */
  color?: string;
  /** How much the ripples bend the picture, from 0 to 1. */
  intensity?: number;
  /** The size of a drop, from 0 to 1. */
  radius?: number;
  /** How quickly the ripples die away, from 0 to 1. */
  damping?: number;
  /** How fast the ripples travel. */
  speed?: number;
  /** What makes ripples. Touch always works. */
  trigger?: "move" | "click";
  /** Lets a drop fall now and then when nobody is touching it. */
  rain?: boolean;
  /** Shown on top of the water. */
  children?: ReactNode;
};

const DRAW = `${HEAD}${NOISE}${WATER}
uniform sampler2D art; uniform float bend; uniform vec3 tint; uniform float plain;
void main() {
  vec2 l = lean(uv), glint = shine(l * 1.1), at = uv + l * 0.055 * bend * vec2(size.y / size.x, 1.0);
  vec4 h = texture(water, uv); vec2 d = 1.0 / waterSize;
  // Where the surface curves like a lens, light gathers underneath.
  float focus = (h.r * 4.0 - texture(water, uv + vec2(d.x, 0)).r - texture(water, uv - vec2(d.x, 0)).r - texture(water, uv + vec2(0, d.y)).r - texture(water, uv - vec2(0, d.y)).r) * high * 3.0;
  vec3 bed = tint * (0.8 + 0.35 * uv.y + 0.18 * layers(at * vec2(size.x / size.y, 1.0) * 4.0));
  vec3 below = mix(texture(art, at).rgb, bed, plain);
  below *= 1.0 + clamp(focus, -0.35, 0.6) * bend;
  color = vec4(below + vec3(0.94, 0.98, 1.0) * (glint.x * 0.7 + glint.y * 0.2 * bend), 1.0);
}`;

export function WaterRipple({ src, alt = "", color = "#1E6A7A", intensity = 0.6, radius = 0.35, damping = 0.3, speed = 1, trigger = "move", rain = false, children, className = "", style, disabled, reducedMotion, paused }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const still = useStill({ disabled, reducedMotion });
  const active = useActive(host, !still) && !paused;
  const live = useLatest({ intensity, radius, damping, speed, color, rain });
  const drops = useRef<number[][]>([]), last = useRef<number[] | null>(null);
  const { state, wake } = useSurface(host, async (surface, size) => {
    const picture = src ? await loadImage(src) : null, draw = surface.shader(DRAW);
    const paint = (width: number, height: number) => surface.picture(sheet(width, height, Math.min(1.5, 1600 / width), (c) => { if (picture) drawFitted(c, picture, width, height); }));
    let pool = new Water(surface, size.width, size.height), art = paint(size.width, size.height), quiet = 0, next = 0.4;
    return {
      resize(width, height) { pool.dispose(); surface.drop(art); pool = new Water(surface, width, height); art = paint(width, height); quiet = 0; },
      draw(time, step) {
        const now = live.current, size = 0.015 + now.radius * 0.07;
        if (now.rain && (next -= step) < 0) { next = 0.7 + Math.random() * 1.6; const x = 0.12 + Math.random() * 0.76, y = 0.12 + Math.random() * 0.76; drops.current.push([x, y, x, y, 0.3]); }
        quiet = drops.current.length ? 0 : quiet + step;
        for (const [x, y, fromX, fromY, push] of drops.current.splice(0)) pool.drop(x, y, fromX, fromY, size, push);
        pool.step(step, 0.999 - now.damping * 0.035, now.speed);
        draw({ art, plain: picture ? 0 : 1, water: pool.texture, waterSize: [pool.texture.width, pool.texture.height], time: 0, high: 2.4, breeze: 0, bend: 0.3 + now.intensity * 1.7, tint: toRgb(now.color) });
        // The water is flat again, so stop drawing until someone touches it.
        if (!now.rain && quiet > 14) return false;
      },
    };
  }, { on: !still, active, key: src ?? "" });
  const touch = (event: PointerEvent<HTMLElement>) => {
    const down = event.type === "pointerdown", box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width, y = 1 - (event.clientY - box.top) / box.height;
    if (down) drops.current.push([x, y, x, y, 0.42]);
    else if (last.current && trigger === "move") {
      const far = Math.hypot((x - last.current[0]) * box.width, (y - last.current[1]) * box.height);
      if (far < 3) return;
      drops.current.push([x, y, last.current[0], last.current[1], Math.min(0.055, 0.012 + far * 0.0016)]);
    }
    last.current = [x, y];
    if (active) wake();
  };
  return (
    <div ref={host} className={`bk-water-ripple ${className}`.trim()} style={{ backgroundColor: src ? undefined : color, ...style }} data-state={state} onPointerMove={still ? undefined : touch} onPointerDown={still ? undefined : touch} onPointerLeave={() => { last.current = null; }}>
      {src && <img src={src} alt={alt} draggable={false} />}
      {children && <div>{children}</div>}
    </div>
  );
}
