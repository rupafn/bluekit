"use client";

import { useEffect, useRef, type PointerEvent } from "react";
import { clamp, drawFitted, ease, loadImage, paintWords, useActive, useEntrance, useInk, useLatest, useStill, type MotionProps, type TimingProps } from "../../motion-kit";
import { HEAD, NOISE, sheet, toRgb, useSurface } from "../../motion-gl";
import { Water, WATER } from "../../motion-water";
import "./liquid-reveal.css";

type Props = MotionProps & Omit<TimingProps, "easing"> & {
  /** A logo or picture. One with a see-through background works best. */
  src?: string;
  /** Describes the picture. Leave it empty if it's only decoration. */
  alt?: string;
  /** Words to use in place of a picture. They take the font of the page. */
  text?: string;
  /** The words' colour. */
  color?: string;
  /** How much the water bends what's under it, from 0 to 1. */
  intensity?: number;
  /** How high the waves are, from 0 to 1. */
  waveHeight?: number;
  /** The water's colour. */
  water?: string;
  /** Leaves out the water's colour, so your page shows through. */
  transparent?: boolean;
  /** Moving over the water makes ripples. */
  interactive?: boolean;
};

const DRAW = `${HEAD}${NOISE}${WATER}
uniform sampler2D art; uniform vec4 fit; uniform float rise; uniform float bend; uniform vec3 tint; uniform float clear;
vec4 look(vec2 at, float blur) { vec2 p = (at - fit.xy) / fit.zw; vec2 inside = step(vec2(-0.02), p) * step(p, vec2(1.02)); return textureLod(art, p, blur) * inside.x * inside.y; }
float spread(vec2 at, float far) { float sum = 0.0; for (int i = 0; i < 12; i++) { float a = float(i) * 2.4, r = sqrt((float(i) + 0.5) / 12.0) * far; sum += look(at + vec2(cos(a) * size.y / size.x, sin(a)) * r, 2.5).a; } return sum / 12.0; }
void main() {
  vec2 l = lean(uv); vec2 glint = shine(l * 1.25);
  float grain = layers(uv * vec2(size.x / size.y, 1.0) * 5.0);
  // Some places come through before others, so it breaks the surface instead of fading in.
  float up = clamp(rise * 1.7 - 0.35 - grain * 0.55, 0.0, 1.0), deep = 1.0 - clamp(rise * 1.15, 0.0, 1.0);
  vec2 bent = uv + l * (0.05 + 0.16 * deep) * bend * vec2(size.y / size.x, 1.0);
  vec4 under = look(bent, 0.6 + deep * 5.5);
  under *= 1.0 - smoothstep(0.35, 0.9, up);
  vec3 bed = tint * (0.55 + 0.5 * uv.y + 0.35 * grain);
  vec2 bottom = uv * vec2(size.x / size.y, 1.0) + l * 0.09; float caught = net(bottom * 4.2, time * 0.55) * 0.65 + net(bottom * 7.3 + 5.0, time * 0.7) * 0.35;
  bed += (tint * 1.5 + 0.03) * caught * (0.35 + 0.65 * grain);
  float seen = exp(-deep * 2.6);
  vec3 wet = mix(bed, under.rgb / max(under.a, 0.001) * mix(tint * 1.6 + 0.1, vec3(1.0), seen), under.a * seen);
  float wetness = mix(under.a * seen, 1.0, 1.0 - clear);
  wet += (tint * 1.5 + 0.12) * glint.y * 0.34 + vec3(0.96, 1.0, 1.0) * glint.x * 0.85;
  float light = clamp(glint.x * 0.85 + glint.y * 0.12, 0.0, 1.0);
  wetness = max(wetness, light);
  // The part that's out of the water: crisp, wet, with a dark line where the water touches it.
  vec4 dry = look(uv, 0.0); float soft = spread(uv, 0.02), wide = spread(uv + vec2(-0.004, 0.016), 0.05);
  float out1 = smoothstep(0.12, 0.62, up), touching = smoothstep(0.02, 0.6, soft) * (1.0 - dry.a) * out1;
  wet *= 1.0 - (touching * 0.42 + wide * 0.32 * out1) * (1.0 - clear * 0.6);
  wetness = max(wetness, touching * 0.3 * clear);
  float slope = look(uv + vec2(0.001, -0.004), 1.5).a - look(uv - vec2(0.001, -0.004), 1.5).a;
  vec3 body = dry.rgb / max(dry.a, 0.001);
  body += clamp(slope, 0.0, 1.0) * 0.25 - clamp(-slope, 0.0, 1.0) * 0.16;
  float film = (1.0 - smoothstep(0.55, 1.0, up)) * out1;
  body = mix(body, wet, film * 0.5) + glint.x * film;
  float a = dry.a * out1;
  float alpha = mix(wetness, 1.0, a);
  vec3 all = mix(wet, body, a);
  color = vec4(all * alpha, alpha);
}`;

export function LiquidReveal({ src, alt = "", text, color, duration = 3.2, delay = 0.2, intensity = 0.6, waveHeight = 0.5, water = "#0D3F47", transparent = false, interactive = true, trigger = "view", className = "", style, disabled, reducedMotion, paused, onAnimationStart, onAnimationComplete }: Props) {
  const host = useRef<HTMLDivElement>(null), words = useRef<HTMLSpanElement>(null);
  const still = useStill({ disabled, reducedMotion });
  const active = useActive(host, !still) && !paused;
  const taps = useRef<number[][]>([]), last = useRef<number[] | null>(null);
  /** Seconds since it started to rise. */
  const clock = useRef(0);
  const ink = useInk(words, !still && !src && !color);
  const { state } = useSurface(host, async (surface, size) => {
    const picture = src ? await loadImage(src) : null;
    const draw = surface.shader(DRAW);
    /** The picture or the words, where they stand on the page. */
    const paint = (width: number, height: number) => surface.picture(sheet(width, height, Math.min(2, 1600 / width), (c) => {
      const a = words.current?.getBoundingClientRect(), b = host.current!.getBoundingClientRect(), k = b.width / width || 1, pad = Math.min(width, height) * 0.12;
      if (picture) { c.translate(pad, pad); drawFitted(c, picture, width - pad * 2, height - pad * 2, "contain"); }
      else if (a) { c.translate((a.left - b.left) / k, (a.top - b.top) / k); paintWords(c, words.current!, color); }
    }));
    let pool = new Water(surface, size.width, size.height), art = paint(size.width, size.height), splash = 0;
    return {
      resize(width, height) { pool.dispose(); surface.drop(art); pool = new Water(surface, width, height); art = paint(width, height); },
      draw(time, step) {
        const now = live.current, before = clamp((clock.current - now.delay) / now.duration);
        if (now.stage !== "waiting") clock.current += step;
        const rise = now.stage === "idle" ? 1 : clamp((clock.current - now.delay) / now.duration);
        if (rise > before) {
          // The shape pushes the water up as it comes through. Then the water runs off it.
          pool.stamp(art, [0, 0, 1, 1], (ease(rise) - ease(before)) * (rise > 0.72 ? -0.8 : 1.0));
          splash += step;
          if (splash > 0.1 && rise < 0.8) { splash = 0; const x = 0.5 + (Math.random() - 0.5) * 0.7, y = 0.5 + (Math.random() - 0.5) * 0.3; pool.drop(x, y, x, y, 0.03, 0.05); }
        }
        for (const [x, y, fromX, fromY, push] of taps.current.splice(0)) pool.drop(x, y, fromX, fromY, 0.035, push);
        pool.step(step, 0.985);
        draw({ art, water: pool.texture, waterSize: [pool.texture.width, pool.texture.height], fit: [0, 0, 1, 1], time, rise: ease(rise), bend: now.intensity * 1.4, high: 0.4 + now.waveHeight * 1.6, breeze: 0.25 + now.waveHeight * 0.75, tint: toRgb(now.water), clear: now.transparent ? 1 : 0 });
      },
    };
  }, { on: !still, active, key: `${src}|${text}|${color ?? ink}` });
  const stage = useEntrance(host, { trigger, still: still || state === "failed", delay, length: duration, paused: !active || state === "loading", onAnimationStart, onAnimationComplete });
  useEffect(() => { if (stage === "playing") clock.current = 0; }, [stage]);
  const live = useLatest({ stage, delay, duration, intensity, waveHeight, water, transparent });

  const move = (event: PointerEvent) => {
    if (!interactive || state !== "ready") return;
    const box = event.currentTarget.getBoundingClientRect(), x = (event.clientX - box.left) / box.width, y = 1 - (event.clientY - box.top) / box.height;
    if (last.current) taps.current.push([x, y, last.current[0], last.current[1], event.type === "pointerdown" ? 0.16 : 0.022]);
    last.current = [x, y];
  };
  return (
    <div ref={host} className={`bk-liquid-reveal ${className}`.trim()} style={{ ...style, ...(transparent ? null : { backgroundColor: water }) }} data-state={state === "ready" ? "ready" : still || state === "failed" ? "plain" : "loading"} onPointerMove={move} onPointerDown={move} onPointerLeave={() => { last.current = null; }}>
      {src ? <img src={src} alt={alt} /> : <span ref={words} style={{ color }}>{text}</span>}
    </div>
  );
}
