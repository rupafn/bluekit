"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { MotionItem } from "@/packages/bluekit/src/types.ts";
import { motionCode, motionImport } from "@/packages/bluekit/src/motion-code.ts";
import { Code } from "../code";
import { useSite } from "../site-code";
import { savesData } from "../device";
import { Stage } from "./stage";

export type PlayItem = Pick<MotionItem, "id" | "name" | "title" | "category" | "props" | "controls" | "demo" | "inside" | "triggers">;
/** One Bloom aesthetic, as the playground needs it. */
export type Look = { id: string; name: string; light: Record<string, string>; dark?: Record<string, string>; fonts: string };
/** The colours Bloom's components have when nothing sets them. */
const OWN: Record<string, string> = { accent: "#702D45", petal: "#D58CA0", "petal-deep": "#A34F69", wash: "#F5DFE3", pearl: "#EFDDD3", surface: "#FFFDFA" };
type Values = Record<string, unknown>;
type Control = MotionItem["controls"][number];

const MOST = 5 * 1024 * 1024, KINDS = ["image/png", "image/jpeg", "image/webp", "image/avif", "image/svg+xml"];
const once = (item: PlayItem) => item.triggers.some((t) => t === "view" || t === "mount");
/** Settings that only matter when it starts. Changing one plays it again. */
const START = new Set(["trigger", "delay", "duration", "stagger", "easing", "by", "direction", "from", "shape", "effect", "zoom", "distance", "blur", "spread", "angle", "tilt", "bounce", "scale", "rotate", "text", "characters", "speed", "changes", "strokeWidth", "strokeColor", "fill", "particleCount"]);

/** With looks, it also offers BlueKit Bloom's aesthetics, type, screen sizes and reduced motion. */
export function Playground({ item, looks, tall }: { item: PlayItem; looks?: Look[]; tall?: number }) {
  const site = useSite(), [lookId, setLook] = useState(""), [typeId, setType] = useState(""), [night, setNight] = useState(false), [paper, setPaper] = useState(""), [phone, setPhone] = useState(false), [calm, setCalm] = useState(false);
  const chosen = looks?.find((l) => l.id === lookId), type = looks?.find((l) => l.id === typeId);
  const look = useMemo(() => {
    if (!looks) return undefined;
    const base: Record<string, string> = { ...(chosen ? (night && chosen.dark) || chosen.light : {}) };
    if (type) for (const key of ["--bloom-display", "--bloom-body", "--bloom-hand"]) if (type.light[key]) base[key] = type.light[key];
    if (paper) base["--bloom-paper"] = paper;
    return base;
  }, [looks, chosen, type, night, paper]);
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
  const reset = () => { setLook(""); setType(""); setNight(false); setPaper(""); setPhone(false); setCalm(false); setValues(first); setFiles({}); setProblem(null); setPaused(false); setTurn((t) => t + 1); };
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
  const changed = JSON.stringify(values) !== JSON.stringify(first) || Boolean(lookId || typeId || paper || phone || calm);
  const vars = look && (Object.entries(look).length ? `:root {\n${Object.entries(look).map(([k, v]) => `  ${k}: ${v};`).join("\n")}\n}` : "/* Bloom's own colours are built into each component, so there's nothing to add.\n   Choose an aesthetic, a type pairing or a background to get variables here. */");
  const settings = Object.entries(forCode).filter(([k, v]) => v !== undefined && JSON.stringify(v) !== JSON.stringify(first[k])).map(([k, v]) => `${k} ${JSON.stringify(v)}`);
  const ask = `Add BlueKit Bloom's ${item.title} to [the page]. Get it from BlueKit with get_motion_component and the id ${item.id}.${settings.length ? ` Use these settings: ${settings.join(", ")}.` : ""}${chosen ? ` Use the ${chosen.name} aesthetic${night && chosen.dark ? ", in its dark version" : ""}. Get its variables with get_bloom_aesthetic.` : ""}${type && type !== chosen ? ` For type, use ${type.fonts}.` : ""}${paper ? ` Set --bloom-paper to ${paper}.` : ""} Use my own words and data, and keep reduced motion working.`;
  const canPause = !looks || item.props.some((p) => p.name === "paused");
  const shownValues = useMemo(() => (calm ? { ...values, reducedMotion: "always" } : values), [values, calm]);

  return (
    <div className="mo-lab">
      <div className="mo-view" data-phone={phone || undefined}>
        <Stage id={item.id} category={item.category} values={shownValues} look={look} tall={tall} paused={paused} turn={turn} ground={ground} label={`${item.title}, live example`} live={live} still={live === false && !looks ? `/motion/stills/${item.id}.webp` : undefined} />
        <div className="mo-bar" role="group" aria-label="Preview">
          <button type="button" onClick={replay}>Replay</button>
          {live === false && looks && <button type="button" onClick={() => setLive(undefined)}>Start the preview</button>}
          {canPause && <button type="button" aria-pressed={paused} onClick={() => setPaused(!paused)}>{paused ? "Play" : "Pause"}</button>}
          <button type="button" onClick={reset} disabled={!changed && !paused}>Reset</button>
          {looks && <span className="mo-grounds" role="group" aria-label="Screen">
            <button type="button" aria-pressed={!phone} onClick={() => setPhone(false)}>Desktop</button><button type="button" aria-pressed={phone} onClick={() => setPhone(true)}>Phone</button>
            <button type="button" aria-pressed={calm} onClick={() => { setCalm(!calm); setTurn((t) => t + 1); }}>Reduced motion</button>
          </span>}
          {!looks && <span className="mo-grounds" role="group" aria-label="Background">
            <button type="button" aria-pressed={ground === "light"} onClick={() => setGround("light")}>Light</button>
            <button type="button" aria-pressed={ground === "dark"} onClick={() => setGround("dark")}>Dark</button>
            <label><span className="hidden-words">Your own background colour</span><input type="color" value={/^#/.test(ground) ? ground : ground === "dark" ? "#15181E" : "#F3F4F6"} onChange={(e) => setGround(e.target.value)} /></label>
          </span>}
        </div>
      </div>
      <div className="mo-tune">
        <h2 id="customise">Customise</h2>
        <div className="mo-lines">{looks && <>
          <div className="mo-line"><label htmlFor="mo-look">Aesthetic</label><select id="mo-look" value={lookId} onChange={(e) => { setLook(e.target.value); setNight(false); setPaper(""); }}><option value="">Bloom</option>{looks.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</select></div>
          {chosen?.dark && <div className="mo-line"><label htmlFor="mo-night">Dark version</label><input id="mo-night" type="checkbox" checked={night} onChange={(e) => setNight(e.target.checked)} /></div>}
          <div className="mo-line"><label htmlFor="mo-type">Type</label><select id="mo-type" value={typeId} onChange={(e) => setType(e.target.value)}><option value="">From the aesthetic</option>{looks.map((l) => <option key={l.id} value={l.id}>{l.fonts}</option>)}</select></div>
          <div className="mo-line"><label htmlFor="mo-paper">Background</label><input id="mo-paper" type="color" value={look?.["--bloom-paper"] ?? "#FBF8F4"} onChange={(e) => setPaper(e.target.value.toUpperCase())} /></div>
        </>}{item.controls.map((c) => <Line key={c.prop} control={c} value={values[c.prop]} follows={c.kind === "color" && c.from ? (/^#/.test(String(c.from)) ? String(c.from) : (look?.[`--bloom-${c.from}`] ?? OWN[String(c.from)])) : undefined} name={files[c.prop]} onChange={(v) => { if (c.kind === "image") setFiles(({ [c.prop]: _, ...all }) => all); set(c.prop, v); }} onFile={(file) => void add(c.prop, file)} />)}</div>
        {problem && <p className="bad" role="alert">{problem}</p>}
      </div>
      <div className="mo-code"><Code tabs={[{ name: "Your version", code }, ...(looks ? [{ name: "Install", code: `npx shadcn@latest add "${site}/r/${item.id}.json"` }, { name: "CSS variables", code: vars! }, { name: "Ask your agent", code: ask }] : [])]} />{Object.keys(files).length > 0 && <p className="soft">Your picture stays on this device. Put {Object.values(files).join(" and ")} in your public folder to use this code.</p>}</div>
    </div>
  );
}

function Line({ control: c, value, follows, name, onChange, onFile }: { control: Control; value: unknown; /** The colour it has until someone picks one. */ follows?: string; name?: string; onChange: (value: unknown) => void; onFile: (file?: File) => void }) {
  const id = `mo-${c.prop}`, file = useRef<HTMLInputElement>(null);
  if (c.kind === "range") {
    const { min, max, step, unit = "" } = c as Control & { min: number; max: number; step: number; unit?: string }, now = Number(value ?? min);
    return <div className="mo-line"><label htmlFor={id}>{c.label}</label><input id={id} type="range" min={min} max={max} step={step} value={now} onChange={(e) => onChange(Number(e.target.value))} /><output htmlFor={id}>{value === undefined ? "Not set" : `${+now.toFixed(2)}${unit}`}</output></div>;
  }
  if (c.kind === "choice") {
    const { options } = c as Control & { options: string[] };
    return <div className="mo-line"><label htmlFor={id}>{c.label}</label><select id={id} value={String(value ?? options[0])} onChange={(e) => onChange(e.target.value)}>{options.map((o) => <option key={o}>{o}</option>)}</select></div>;
  }
  if (c.kind === "switch") return <div className="mo-line"><label htmlFor={id}>{c.label}</label><input id={id} type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} /></div>;
  if (c.kind === "color") return <div className="mo-line"><label htmlFor={id}>{c.label}</label><input id={id} type="color" value={/^#[\da-f]{6}/i.test(String(value)) ? String(value).slice(0, 7) : (follows ?? "#18181B")} onChange={(e) => onChange(e.target.value)} />{value !== undefined && <output htmlFor={id}>{String(value)}</output>}</div>;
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
