"use client";

// The small amount of WebGL that BlueKit's water and distortion effects share. No library needed.
import { useEffect, useRef, useState, type RefObject } from "react";
import { density, useFrame, useLatest } from "./motion-kit";

const VERTEX = `#version 300 es
in vec2 at; out vec2 uv;
void main() { uv = at * 0.5 + 0.5; gl_Position = vec4(at, 0.0, 1.0); }`;
export const HEAD = `#version 300 es
precision highp float;
in vec2 uv; out vec4 color;
uniform vec2 size; uniform float time;
`;
/** Smooth noise from 0 to 1, and several layers of it. */
export const NOISE = `
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec2 spin(vec2 p) { p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453) * 2.0 - 1.0; }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p), u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return 0.5 + 0.75 * mix(mix(dot(spin(i), f), dot(spin(i + vec2(1, 0)), f - vec2(1, 0)), u.x), mix(dot(spin(i + vec2(0, 1)), f - vec2(0, 1)), dot(spin(i + vec2(1, 1)), f - vec2(1, 1)), u.x), u.y); }
float layers(vec2 p) { float sum = 0.0, part = 0.5; mat2 turn = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 5; i++) { sum += part * noise(p); p = turn * p * 2.03 + 11.7; part *= 0.5; } return sum; }
`;

export type Value = number | number[] | Texture;
export type Texture = { texture: WebGLTexture; width: number; height: number };
export type Target = Texture & { frame: WebGLFramebuffer };

/** A canvas you can draw shaders on. Everything it makes is thrown away by dispose. */
export class Surface {
  gl: WebGL2RenderingContext;
  private programs: { program: WebGLProgram; places: Map<string, WebGLUniformLocation | null> }[] = [];
  private textures = new Set<WebGLTexture>();
  private frames = new Set<WebGLFramebuffer>();
  private corners: WebGLBuffer;
  /** Whether it can store fine numbers, which the water needs. */
  fine: boolean;
  constructor(public canvas: HTMLCanvasElement) {
    const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "low-power" });
    if (!gl) throw new Error("WebGL isn't available.");
    this.gl = gl;
    this.fine = Boolean(gl.getExtension("EXT_color_buffer_float") ?? gl.getExtension("EXT_color_buffer_half_float"));
    gl.getExtension("OES_texture_float_linear");
    this.corners = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.corners);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  }
  /** Compiles a shader and returns a function that draws it. */
  shader(fragment: string) {
    const { gl } = this, program = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source); gl.compileShader(shader); gl.attachShader(program, shader); gl.deleteShader(shader);
    }
    gl.bindAttribLocation(program, 0, "at"); gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getAttachedShaders(program)?.map((s) => gl.getShaderInfoLog(s)).join("\n") || "The shader didn't compile.");
    const entry = { program, places: new Map<string, WebGLUniformLocation | null>() };
    this.programs.push(entry);
    return (values: Record<string, Value>, target?: Target) => {
      gl.useProgram(program);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target?.frame ?? null);
      const width = target?.width ?? gl.drawingBufferWidth, height = target?.height ?? gl.drawingBufferHeight;
      gl.viewport(0, 0, width, height);
      let unit = 0;
      for (const [name, value] of Object.entries<Value>({ size: [width, height], ...values })) {
        if (!entry.places.has(name)) entry.places.set(name, gl.getUniformLocation(program, name));
        const place = entry.places.get(name)!;
        if (!place) continue;
        if (typeof value === "number") gl.uniform1f(place, value);
        else if (Array.isArray(value)) { if (value.length === 2) gl.uniform2fv(place, value); else if (value.length === 3) gl.uniform3fv(place, value); else gl.uniform4fv(place, value); }
        else { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, value.texture); gl.uniform1i(place, unit++); }
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
  }
  /** Puts a picture or canvas on the graphics card. */
  picture(source: TexImageSource & { width: number; height: number }, repeat = false): Texture {
    const { gl } = this, texture = gl.createTexture()!, edge = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.generateMipmap(gl.TEXTURE_2D);
    for (const [key, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, edge], [gl.TEXTURE_WRAP_T, edge]]) gl.texParameteri(gl.TEXTURE_2D, key, value);
    this.textures.add(texture);
    return { texture, width: source.width, height: source.height };
  }
  /** Something to draw into, that keeps numbers above 1 and below 0. */
  target(width: number, height: number): Target {
    const { gl } = this, texture = gl.createTexture()!, frame = gl.createFramebuffer()!;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, width, height, 0, gl.RGBA, gl.HALF_FLOAT, null);
    for (const [key, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, key, value);
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error("This device can't run the effect.");
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    this.textures.add(texture); this.frames.add(frame);
    return { texture, frame, width, height };
  }
  drop(item?: Texture | Target) {
    if (!item) return;
    this.gl.deleteTexture(item.texture); this.textures.delete(item.texture);
    if ("frame" in item) { this.gl.deleteFramebuffer(item.frame); this.frames.delete(item.frame); }
  }
  dispose() {
    const { gl } = this;
    this.programs.forEach(({ program }) => gl.deleteProgram(program));
    this.textures.forEach((t) => gl.deleteTexture(t)); this.frames.forEach((f) => gl.deleteFramebuffer(f));
    gl.deleteBuffer(this.corners);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
}

export type Effect = {
  /** Draws one frame. Return false when nothing is moving, to rest until wake is called. */
  draw: (time: number, step: number) => void | false;
  resize?: (width: number, height: number) => void;
};
/** Runs an effect on a canvas that it adds inside host. "failed" means: show the normal picture or text. */
export function useSurface(host: RefObject<HTMLElement | null>, make: (surface: Surface, size: { width: number; height: number; dpr: number }) => Effect | Promise<Effect>, { on, active, sharp = 1.5, key }: { /** False for reduced motion. */ on: boolean; active: boolean; /** The most pixels for each CSS pixel. */ sharp?: number; /** Starts again when this changes. */ key: string }) {
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const [awake, setAwake] = useState(true);
  const effect = useRef<Effect | null>(null), latest = useLatest(make);
  // Draws fewer pixels if the device can't keep up.
  const slow = useRef({ frames: 0, since: 0, last: 0, scale: 1, redo: () => {}, giveUp: () => {} });
  useEffect(() => {
    const node = host.current;
    if (!node || !on) return;
    let gone = false, surface: Surface | undefined, watcher: ResizeObserver | undefined;
    // A new canvas each time, because a lost one can't be used again.
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none";
    const fail = () => { if (!gone) { canvas.remove(); effect.current = null; setState("failed"); } };
    const lost = (event: Event) => { event.preventDefault(); fail(); };
    canvas.addEventListener("webglcontextlost", lost);
    slow.current.giveUp = fail;
    const start = async () => {
      try {
        surface = new Surface(canvas);
        const fitTo = () => {
          const dpr = density(sharp) * slow.current.scale, width = Math.max(1, node.offsetWidth), height = Math.max(1, node.offsetHeight);
          canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
          return { width, height, dpr };
        };
        await document.fonts?.ready;
        if (gone) return;
        const made = await latest.current(surface, fitTo());
        if (gone) return;
        effect.current = made; made.draw(0, 1 / 60);
        node.append(canvas); setState("ready");
        let before = `${node.offsetWidth}x${node.offsetHeight}`;
        slow.current.redo = () => { const { width, height } = fitTo(); made.resize?.(width, height); made.draw(0, 0); };
        watcher = new ResizeObserver(() => {
          const now = `${node.offsetWidth}x${node.offsetHeight}`;
          if (now === before || !node.offsetWidth) return;
          before = now; slow.current.redo();
        });
        watcher.observe(node);
      } catch (error) {
        console.debug(`BlueKit: showing the simple version. ${(error as Error).message}`);
        fail();
      }
    };
    void start();
    return () => {
      gone = true; watcher?.disconnect(); canvas.removeEventListener("webglcontextlost", lost); canvas.remove(); effect.current = null; surface?.dispose(); setState("loading");
    };
  }, [host, on, sharp, key, latest]);
  useFrame((time, step) => {
    const s = slow.current;
    const now = performance.now();
    if (now - s.last > 1500) { s.frames = 0; s.since = now; }
    s.last = now; s.frames++;
    // Judged after 45 frames, or after a second and a half when they come slowly.
    if (s.frames > 45 || (s.frames > 2 && now - s.since > 1500)) {
      const each = (now - s.since) / (s.frames - 1), crawls = each > 90;
      s.frames = 0; s.since = now;
      if (crawls && s.scale <= 0.3) { s.giveUp(); return false; }
      if (crawls) { s.scale = Math.max(0.3, s.scale * 0.45); s.redo(); } else if (each > 1000 / 38 && s.scale > 0.5) { s.scale *= 0.75; s.redo(); }
    }
    if (effect.current?.draw(time, step) === false) { setAwake(false); return false; }
  }, on && active && awake && state === "ready");
  /** Starts drawing again after a rest. */
  const wake = useRef(() => setAwake(true)).current;
  return { state: on ? state : ("off" as const), wake };
}

/** "#0F7A5C" to three numbers from 0 to 1. Any CSS colour works. */
const known = new Map<string, number[]>();
export function toRgb(colour: string): number[] {
  const before = known.get(colour);
  if (before) return before;
  const context = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true })!;
  context.fillStyle = colour; context.fillRect(0, 0, 1, 1);
  const rgb = [...context.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => v / 255);
  known.set(colour, rgb);
  return rgb;
}
/** A canvas the size of the element, ready to become a texture. */
export function sheet(width: number, height: number, scale: number, paint: (context: CanvasRenderingContext2D) => void) {
  const canvas = Object.assign(document.createElement("canvas"), { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) });
  const context = canvas.getContext("2d")!;
  context.scale(scale, scale); paint(context);
  return canvas;
}
