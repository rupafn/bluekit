"use client";

// Water that behaves like water: waves spread, cross each other and fade. Used by WaterRipple and LiquidReveal.
import { HEAD, type Surface, type Target, type Texture } from "./motion-gl";

/** Height is in r and speed in g. Each point is pulled towards the average of its neighbours, which is how a wave travels. */
const STEP = `${HEAD}
uniform sampler2D now; uniform float keep;
void main() {
  vec2 d = 1.0 / size; vec4 here = texture(now, uv);
  float around = (texture(now, uv + vec2(d.x, 0)).r + texture(now, uv - vec2(d.x, 0)).r + texture(now, uv + vec2(0, d.y)).r + texture(now, uv - vec2(0, d.y)).r) * 0.25;
  float speed = (here.g + (around - here.r) * 1.9) * keep;
  vec2 edge = smoothstep(vec2(0.0), vec2(0.06), uv) * smoothstep(vec2(0.0), vec2(0.06), 1.0 - uv);
  speed *= mix(0.9, 1.0, edge.x * edge.y);
  color = vec4((here.r + speed) * 0.9995, speed, 0.0, 1.0);
}`;
const DROP = `${HEAD}
uniform sampler2D now; uniform vec4 at; uniform float push;
void main() {
  vec4 here = texture(now, uv); vec2 shape = vec2(size.x / size.y, 1.0);
  vec2 from = at.xy * shape, line = (at.zw - at.xy) * shape, p = uv * shape;
  float along = clamp(dot(p - from, line) / max(dot(line, line), 1e-6), 0.0, 1.0);
  float near = max(0.0, 1.0 - length(p - from - line * along) / RADIUS);
  here.r += (0.5 - cos(near * 3.14159) * 0.5) * push; color = here;
}`;
/** Presses a picture's shape into the water. */
const STAMP = `${HEAD}
uniform sampler2D now; uniform sampler2D art; uniform vec4 fit; uniform float push;
void main() { vec4 here = texture(now, uv); vec2 at = (uv - fit.xy) / fit.zw;
  float a = textureLod(art, at, 3.6).a * step(0.0, at.x) * step(at.x, 1.0) * step(0.0, at.y) * step(at.y, 1.0);
  here.r += a * push; color = here; }`;

export class Water {
  private a: Target; private b: Target; private late = 0;
  private stepIt; private dropIt; private stampIt;
  constructor(private surface: Surface, width: number, height: number, detail = 320) {
    if (!surface.fine) throw new Error("This device can't store fine water heights.");
    const long = Math.max(width, height), w = Math.max(16, Math.round((detail * width) / long)), h = Math.max(16, Math.round((detail * height) / long));
    this.a = surface.target(w, h); this.b = surface.target(w, h);
    this.stepIt = surface.shader(STEP);
    this.dropIt = surface.shader(DROP.replace("uniform float push;", "uniform float push; uniform float radius;").replace("RADIUS", "radius"));
    this.stampIt = surface.shader(STAMP);
  }
  get texture(): Texture { return this.a; }
  private swap() { [this.a, this.b] = [this.b, this.a]; }
  /** Pushes the surface along a line, from 0 to 1 across, with y going up. */
  drop(x: number, y: number, fromX: number, fromY: number, radius: number, push: number) { this.dropIt({ now: this.a, at: [x, y, fromX, fromY], radius, push }, this.b); this.swap(); }
  stamp(art: Texture, fit: number[], push: number) { this.stampIt({ now: this.a, art, fit, push }, this.b); this.swap(); }
  /** Moves the water on. It takes the same steps on every screen, so waves always travel at one speed. */
  step(passed: number, keep: number, speed = 1) {
    this.late = Math.min(this.late + passed * 110 * speed, 6);
    for (; this.late >= 1; this.late--) { this.stepIt({ now: this.a, keep }, this.b); this.swap(); }
  }
  dispose() { this.surface.drop(this.a); this.surface.drop(this.b); }
}

/** Shader parts: which way the surface leans, small waves that never stop, and light on it. */
export const WATER = `
uniform sampler2D water; uniform vec2 waterSize; uniform float high; uniform float breeze;
vec2 lean(vec2 at) {
  vec2 d = 1.0 / waterSize;
  vec2 waves = vec2(texture(water, at + vec2(d.x, 0)).r - texture(water, at - vec2(d.x, 0)).r, texture(water, at + vec2(0, d.y)).r - texture(water, at - vec2(0, d.y)).r) * high * 14.0;
  vec2 p = at * vec2(size.x / size.y, 1.0) * 3.2; float e = 0.05, t = time * 0.22;
  float a = noise(p * 1.3 + vec2(t, t * 0.6)) + 0.5 * noise(p * 2.9 - vec2(t * 1.2, t * 0.5)) + 0.22 * noise(p * 6.1 + vec2(-t, t * 1.7));
  float b = noise((p + vec2(e, 0)) * 1.3 + vec2(t, t * 0.6)) + 0.5 * noise((p + vec2(e, 0)) * 2.9 - vec2(t * 1.2, t * 0.5)) + 0.22 * noise((p + vec2(e, 0)) * 6.1 + vec2(-t, t * 1.7));
  float c = noise((p + vec2(0, e)) * 1.3 + vec2(t, t * 0.6)) + 0.5 * noise((p + vec2(0, e)) * 2.9 - vec2(t * 1.2, t * 0.5)) + 0.22 * noise((p + vec2(0, e)) * 6.1 + vec2(-t, t * 1.7));
  return waves + vec2(b - a, c - a) / e * breeze * 0.16;
}
/** The net of light that water throws on what's below it. */
float net(vec2 p, float t) {
  p += 0.35 * vec2(noise(p * 0.9 + t * 0.4), noise(p * 0.9 - t * 0.3 + 9.0)); vec2 i = floor(p), f = fract(p); float near = 8.0, next = 8.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 o = vec2(x, y), c = o + 0.5 + 0.42 * sin(t + 6.283 * spin(i + o)) - f; float d = length(c); if (d < near) { next = near; near = d; } else next = min(next, d); }
  return exp(-(next - near) * 7.0) * smoothstep(0.1, 0.75, near);
}
/** r is the sharp glint, g the broad sheen. */
vec2 shine(vec2 l) {
  vec3 n = normalize(vec3(-l, 1.0)), sun = normalize(vec3(-0.45, 0.62, 0.9)), halfway = normalize(sun + vec3(0, 0, 1));
  return vec2(pow(max(dot(n, halfway), 0.0), 420.0), smoothstep(0.02, 0.6, dot(n.xy, normalize(vec2(-0.6, 0.8)))));
}
`;
