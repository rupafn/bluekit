"use client";

import { useRef, type CSSProperties } from "react";
import { clamp, loadImage, paintWords, useActive, useInk, useLatest, useStill, type MotionProps } from "../../motion-kit";
import { HEAD, NOISE, sheet, useSurface } from "../../motion-gl";
import "./water-reflection.css";

type Props = MotionProps & {
  /** The picture to reflect. */
  src?: string;
  /** Describes the picture. Leave it empty if it's only decoration. */
  alt?: string;
  /** Words to reflect in place of a picture. They take the font of the page. */
  text?: string;
  /** How much of the picture is reflected, from 0 to 1. */
  depth?: number;
  /** How strong the reflection is at the top, from 0 to 1. */
  opacity?: number;
  /** How choppy the water is, from 0 to 1. */
  waves?: number;
  /** How fast the water moves. */
  speed?: number;
  /** Pixels between the picture and the water. */
  gap?: number;
};

const DRAW = `${HEAD}${NOISE}
uniform sampler2D art; uniform float deep; uniform float strong; uniform float rough; uniform float shape;
void main() {
  float t = 1.0 - uv.y;
  // Water is seen at a low angle, so waves look thin and close together near the top and wider towards you.
  float row = 5.5 / (t + 0.16), wide = mix(7.0, 2.6, t) * shape;
  float a = noise(vec2(uv.x * wide + time * 0.25, row * 3.1 + time * 1.1)) - 0.5, b = noise(vec2(uv.x * wide * 2.2 - time * 0.4, row * 6.3 + time * 1.7)) - 0.5;
  float wave = (a + b * 0.5) * rough;
  vec2 at = vec2(uv.x + wave * (0.012 + 0.075 * t), (t + wave * 0.05 * (0.3 + t)) * deep);
  vec4 c = vec4(0); float blur = t * (1.2 + rough * 2.2);
  for (int i = -2; i <= 2; i++) c += textureLod(art, vec2(at.x + float(i) * 0.0035 * t, at.y), blur) * (i == 0 ? 0.4 : 0.15);
  float fade = pow(1.0 - t, 1.35) * strong * step(0.0, at.x) * step(at.x, 1.0);
  float glint = smoothstep(0.2, 0.42, a + b * 0.6) * rough * c.a * 0.22;
  color = (c + glint * vec4(1.0, 1.0, 1.0, 0.4)) * fade;
}`;

export function WaterReflection({ src, alt = "", text, depth = 0.6, opacity = 0.55, waves = 0.45, speed = 1, gap = 4, className = "", style, disabled, reducedMotion, paused }: Props) {
  const top = useRef<HTMLDivElement>(null), pool = useRef<HTMLDivElement>(null);
  const still = useStill({ disabled, reducedMotion });
  const active = useActive(pool, !still) && !paused;
  const live = useLatest({ depth: clamp(depth, 0.05), opacity, waves, speed });
  const ink = useInk(top, !still && !src);
  const { state } = useSurface(pool, async (surface) => {
    const picture = src ? await loadImage(src) : null, draw = surface.shader(DRAW);
    const print = () => { const w = top.current!.offsetWidth, h = top.current!.offsetHeight; return { w, h, art: surface.picture(sheet(w, h, 2, (c) => { if (picture) c.drawImage(picture, 0, 0, w, h); else { const words = top.current!.firstElementChild!, a = words.getBoundingClientRect(), b = top.current!.getBoundingClientRect(), k = b.width / w || 1; c.translate((a.left - b.left) / k, (a.top - b.top) / k); paintWords(c, words); } })) }; };
    let it = print(), clock = 0;
    return {
      resize() { surface.drop(it.art); it = print(); },
      draw(_, step) { const now = live.current; clock += step * now.speed; draw({ art: it.art, time: clock, deep: now.depth, strong: now.opacity, rough: now.waves, shape: it.w / it.h }); },
    };
  }, { on: !still, active, key: `${src}|${text}|${ink}` });
  const show = src ? <img src={src} alt="" draggable={false} /> : <span>{text}</span>;
  return (
    <div className={`bk-water-reflection ${className}`.trim()} style={{ ...style, "--strong": opacity, "--gap": `${gap}px` } as CSSProperties} data-state={state}>
      <div ref={top}>{src ? <img src={src} alt={alt} draggable={false} /> : <span>{text}</span>}</div>
      <div ref={pool} aria-hidden="true" style={{ gridTemplateRows: `minmax(0, ${clamp(depth, 0.05)}fr)` }}>
        {/* A plain reflection, for when nothing should move or the effect can't run. */}
        <span><span data-flip>{show}</span></span>
      </div>
    </div>
  );
}
