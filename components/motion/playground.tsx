"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { MotionItem } from "@/packages/bluekit/src/types.ts";
import { motionCode, motionImport } from "@/packages/bluekit/src/motion-code.ts";
import { Code } from "../code";
import { savesData } from "../device";
import { Stage } from "./stage";

export type PlayItem = Pick<MotionItem, "id" | "name" | "title" | "category" | "props" | "controls" | "demo" | "inside" | "triggers">;
type Values = Record<string, unknown>;
type Control = MotionItem["controls"][number];

const MOST = 5 * 1024 * 1024, KINDS = ["image/png", "image/jpeg", "image/webp", "image/avif", "image/svg+xml"];
const once = (item: PlayItem) => item.triggers.some((t) => t === "view" || t === "mount");
/** Settings that only matter when it starts. Changing one plays it again. */
const START = new Set(["trigger", "delay", "duration", "stagger", "easing", "by", "direction", "from", "shape", "effect", "zoom", "distance", "blur", "spread", "angle", "tilt", "bounce", "scale", "rotate", "text", "characters", "speed", "changes", "strokeWidth", "strokeColor", "fill", "particleCount"]);

export function Playground({ item }: { item: PlayItem }) {
  const defaults = useMemo(() => Object.fromEntries(item.props.map((p) => [p.name, p.default])) as Values, [item]);
  const first = useMemo<Values>(() => ({ ...Object.fromEntries(item.controls.map((c) => [c.prop, defaults[c.prop]])), ...item.demo }), [item, defaults]);
  const [values, setValues] = useState(first), [turn, setTurn] = useState(0), [paused, setPaused] = useState(false), [ground, setGround] = useState<string>("light");
  const [files, setFiles] = useState<Record<string, string>>({}), [problem, setProblem] = useState<string | null>(null);
  // Someone saving data gets a picture first, and decides.
  const [live, setLive] = useState<boolean | undefined>(undefined);
  useEffect(() => { if (savesData()) setLive(false); }, []);
  const urls = useRef<string[]>([]), soon = useRef(0);
  // Pictures you add stay in this tab. They're let go when you leave.
  useEffect(() => () => { urls.current.forEach((url) => URL.revokeObjectURL(url)); clearTimeout(soon.current); }, []);

  const replay = () => { setLive(undefined); setPaused(false); setTurn((t) => t + 1); };
  const set = (prop: string, value: unknown) => {
    setValues((all) => ({ ...all, [prop]: value }));
    if (once(item) && START.has(prop)) { clearTimeout(soon.current); soon.current = window.setTimeout(replay, 260); }
  };
  const reset = () => { setValues(first); setFiles({}); setProblem(null); setPaused(false); setTurn((t) => t + 1); };
  async function add(prop: string, file: File | undefined) {
    if (!file) return;
    if (!KINDS.includes(file.type)) return setProblem("Use a PNG, JPEG, WebP, AVIF or SVG file.");
    if (file.size > MOST) return setProblem(`That file is ${(file.size / 1024 / 1024).toFixed(1)} MB. The most is 5 MB.`);
    const url = URL.createObjectURL(file);
    // Makes sure it really is a picture, whatever its name says.
    const real = await new Promise<boolean>((done) => { const image = new Image(); image.onload = () => done(true); image.onerror = () => done(false); image.src = url; });
    if (!real) { URL.revokeObjectURL(url); return setProblem("That file isn't a picture the browser can show."); }
    urls.current.push(url); setProblem(null);
    setFiles((all) => ({ ...all, [prop]: file.name.replace(/[^\w.-]+/g, "-") }));
    setValues((all) => ({ ...all, [prop]: url })); setTurn((t) => t + 1);
  }
  const forCode = useMemo(() => Object.fromEntries(Object.entries(values).map(([k, v]) => [k, files[k] ? `/${files[k]}` : v]).filter(([k, v]) => !(k === "text" && files.src) && v !== "")), [values, files]);
  const code = `${motionImport(item.id, item.name)}\n\n${motionCode(item, forCode)}`;
  const changed = JSON.stringify(values) !== JSON.stringify(first);

  return (
    <div className="mo-lab">
      <div className="mo-view">
        <Stage id={item.id} category={item.category} values={values} paused={paused} turn={turn} ground={ground} label={`${item.title}, live example`} live={live} still={live === false ? `/motion/stills/${item.id}.webp` : undefined} />
        <div className="mo-bar" role="group" aria-label="Preview">
          <button type="button" onClick={replay}>Replay</button>
          <button type="button" aria-pressed={paused} onClick={() => setPaused(!paused)}>{paused ? "Play" : "Pause"}</button>
          <button type="button" onClick={reset} disabled={!changed && !paused}>Reset</button>
          <span className="mo-grounds" role="group" aria-label="Background">
            <button type="button" aria-pressed={ground === "light"} onClick={() => setGround("light")}>Light</button>
            <button type="button" aria-pressed={ground === "dark"} onClick={() => setGround("dark")}>Dark</button>
            <label><span className="hidden-words">Your own background colour</span><input type="color" value={/^#/.test(ground) ? ground : ground === "dark" ? "#15181E" : "#F3F4F6"} onChange={(e) => setGround(e.target.value)} /></label>
          </span>
        </div>
      </div>
      <div className="mo-tune">
        <h2 id="customise">Customise</h2>
        <div className="mo-lines">{item.controls.map((c) => <Line key={c.prop} control={c} value={values[c.prop]} name={files[c.prop]} onChange={(v) => { if (c.kind === "image") setFiles(({ [c.prop]: _, ...all }) => all); set(c.prop, v); }} onFile={(file) => void add(c.prop, file)} />)}</div>
        {problem && <p className="bad" role="alert">{problem}</p>}
      </div>
      <div className="mo-code"><Code tabs={[{ name: "Your version", code }]} />{Object.keys(files).length > 0 && <p className="soft">Your picture stays on this device. Put {Object.values(files).join(" and ")} in your public folder to use this code.</p>}</div>
    </div>
  );
}

function Line({ control: c, value, name, onChange, onFile }: { control: Control; value: unknown; name?: string; onChange: (value: unknown) => void; onFile: (file?: File) => void }) {
  const id = `mo-${c.prop}`, file = useRef<HTMLInputElement>(null);
  if (c.kind === "range") {
    const { min, max, step, unit = "" } = c as Control & { min: number; max: number; step: number; unit?: string }, now = Number(value ?? min);
    return <div className="mo-line"><label htmlFor={id}>{c.label}</label><input id={id} type="range" min={min} max={max} step={step} value={now} onChange={(e) => onChange(Number(e.target.value))} /><output htmlFor={id}>{+now.toFixed(2)}{unit}</output></div>;
  }
  if (c.kind === "choice") {
    const { options } = c as Control & { options: string[] };
    return <div className="mo-line"><label htmlFor={id}>{c.label}</label><select id={id} value={String(value ?? options[0])} onChange={(e) => onChange(e.target.value)}>{options.map((o) => <option key={o}>{o}</option>)}</select></div>;
  }
  if (c.kind === "switch") return <div className="mo-line"><label htmlFor={id}>{c.label}</label><input id={id} type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} /></div>;
  if (c.kind === "color") return <div className="mo-line"><label htmlFor={id}>{c.label}</label><input id={id} type="color" value={/^#[\da-f]{6}/i.test(String(value)) ? String(value).slice(0, 7) : "#18181B"} onChange={(e) => onChange(e.target.value)} />{value !== undefined && <output htmlFor={id}>{String(value)}</output>}</div>;
  if (c.kind === "colors") { const list = value as string[]; return <fieldset className="mo-line"><legend>{c.label}</legend>{list.map((v, i) => <input key={i} type="color" aria-label={`${c.label} ${i + 1}`} value={v} onChange={(e) => onChange(list.map((old, k) => (k === i ? e.target.value : old)))} />)}</fieldset>; }
  if (c.kind === "image") return (
    <div className="mo-line mo-file"><label htmlFor={id}>{c.label}</label>
      <button type="button" onClick={() => file.current?.click()}>{name ?? "Use your own"}</button>{value && (name || c.prop !== "src") ? <button type="button" aria-label={`Remove ${c.label.toLowerCase()}`} onClick={() => onChange(undefined)}>Remove</button> : null}
      <input ref={file} id={id} type="file" tabIndex={-1} className="hidden-words" accept={KINDS.join(",")} onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }} /></div>
  );
  const list = Array.isArray(value), shown = list ? (value as string[]).join("\n") : String(value ?? "");
  const long = list || shown.length > 26 || shown.includes("\n");
  return <div className="mo-line mo-words"><label htmlFor={id}>{c.label}{list && <small>One on each line</small>}</label>{long || c.prop === "text" ? <textarea id={id} rows={Math.min(5, Math.max(2, shown.split("\n").length + (shown.length > 60 ? 1 : 0)))} value={shown} maxLength={400} onChange={(e) => onChange(list ? e.target.value.split("\n") : e.target.value)} /> : <input id={id} type="text" value={shown} maxLength={200} onChange={(e) => onChange(e.target.value)} />}</div>;
}
