"use client";

import { useMemo, useState } from "react";
import type { MotionItem } from "@/packages/bluekit/src/types.ts";
import { motionCode, motionImport } from "@/packages/bluekit/src/motion-code.ts";
import { Code } from "../code";
import { Line, type Control } from "../motion/line";
import { useSite } from "../site-code";
import { BlockPreview } from "./preview";
import { Rows } from "./rows";

export type PlayBlock = Pick<MotionItem, "id" | "name" | "title" | "props" | "controls" | "demo" | "inside" | "wire" | "situations" | "preview">;
type Values = Record<string, unknown>;
const SCREENS = [["Desktop", undefined], ["Tablet", 768], ["Phone", 375]] as const;
/** Colours, corners and space. Every block has these. from is the colour it has until someone picks one. */
const LOOK: { control: Control; from?: [light: string, dark: string]; variable?: string }[] = [
  { control: { prop: "primary", label: "Main colour", kind: "color" }, from: ["#18181B", "#ECEDF0"], variable: "--block-primary" },
  { control: { prop: "accent", label: "Accent", kind: "color" }, from: ["#2E57B8", "#9DBBF5"], variable: "--block-accent" },
  { control: { prop: "paper", label: "Background", kind: "color" }, from: ["#FFFFFF", "#14171C"], variable: "--block-paper" },
  { control: { prop: "ink", label: "Text", kind: "color" }, from: ["#18181B", "#ECEDF0"], variable: "--block-ink" },
  { control: { prop: "corners", label: "Corners", kind: "range", min: 0, max: 20, step: 1, unit: "px" }, variable: "--block-corners" },
  { control: { prop: "density", label: "Space", kind: "choice", options: ["compact", "regular", "roomy"] } },
  { control: { prop: "shadow", label: "Shadow", kind: "choice", options: ["none", "soft", "strong"] } },
  { control: { prop: "motion", label: "Movement", kind: "choice", options: ["user", "none"] } },
];
const GAPS: Record<string, string> = { compact: "0.75", roomy: "1.3" };

export function BlockPlayground({ item }: { item: PlayBlock }) {
  const site = useSite(), { wide, height } = item.preview!, situations = item.situations ?? [];
  const defaults = useMemo(() => Object.fromEntries(item.props.map((p) => [p.name, p.default])) as Values, [item]);
  const first = useMemo<Values>(() => ({ ...Object.fromEntries(item.controls.map((c) => [c.prop, defaults[c.prop]])), density: "regular", shadow: "none", motion: "user", ...item.demo }), [item, defaults]);
  const [values, setValues] = useState(first), [dark, setDark] = useState(false), [screen, setScreen] = useState(0), [at, setAt] = useState(0), [turn, setTurn] = useState(0);
  const now = situations[at], set = (prop: string, value: unknown) => setValues((all) => ({ ...all, [prop]: value }));
  const shown = useMemo(() => Object.fromEntries(Object.entries({ ...values, ...now?.values }).filter(([, v]) => v !== undefined)), [values, now]);
  // An option that only shows a situation, such as busy, belongs in the preview. In real code it comes from the project.
  const real = useMemo(() => ({ ...values, ...(dark ? { theme: "dark" } : {}) }), [values, dark]);
  const code = `${motionImport(item.id, item.name)}\n\n${motionCode(item, real)}`;
  const changed = Object.fromEntries(Object.entries(real).filter(([k, v]) => v !== undefined && JSON.stringify(v) !== JSON.stringify(first[k])));
  const vars = [...LOOK.filter((l) => l.variable && values[l.control.prop] !== undefined).map((l) => `  ${l.variable}: ${values[l.control.prop]}${l.control.prop === "corners" ? "px" : ""};`), ...(GAPS[String(values.density)] ? [`  --block-gap: ${GAPS[String(values.density)]};`] : [])];
  const css = vars.length ? `:root {\n${vars.join("\n")}\n}` : "/* You haven't changed a colour, the corners or the space yet.\n   When you do, the variables are here. Put them on :root, and every BlueKit block follows them. */";
  const ask = `Add BlueKit's ${item.title.toLowerCase()} block to [the page]. Get it from BlueKit with get_block and the id ${item.id}.${Object.keys(changed).length ? ` Use these settings: ${JSON.stringify(changed)}.` : ""} Connect it to the code this project already has, and use my own words and data.`;
  const reset = () => { setValues(first); setDark(false); setScreen(0); setAt(0); setTurn((t) => t + 1); };
  const touched = Object.keys(changed).length > 0 || screen > 0 || at > 0;

  return (
    <div className="blk-lab" data-wide={wide || undefined}>
      <div className="blk-view">
        <h2 className="hidden-words">Preview</h2>
        <div className="mo-bar" role="group" aria-label="Preview">
          {situations.length > 1 && <label className="blk-state"><span>Show it</span><select value={at} onChange={(e) => { setAt(Number(e.target.value)); setTurn((t) => t + 1); }}>{situations.map((s, i) => <option key={s.name} value={i}>{s.name}</option>)}</select></label>}
          <span className="mo-grounds" role="group" aria-label="Screen">{SCREENS.map(([name], i) => <button key={name} type="button" aria-pressed={i === screen} onClick={() => setScreen(i)}>{name}</button>)}</span>
          <span className="blk-pair" role="group" aria-label="Theme"><button type="button" aria-pressed={!dark} onClick={() => setDark(false)}>Light</button><button type="button" aria-pressed={dark} onClick={() => setDark(true)}>Dark</button></span>
          <button type="button" onClick={reset} disabled={!touched}>Reset</button>
        </div>
        <BlockPreview id={item.id} values={shown} answer={now?.answer} wide={wide} height={height} dark={dark} width={SCREENS[screen][1]} turn={turn} label={`${item.title}, live example`} />
        <p className="blk-pretend">This is a live example with made-up data. Nothing you type or press here is sent anywhere.</p>
      </div>
      <div className="mo-tune">
        <h2 id="customise">Customise</h2>
        <div className="mo-lines">
          <div className="blk-group"><h3>Words and options</h3>{item.controls.map((c) => c.kind === "rows"
            ? <Rows key={c.prop} label={c.label} one={String((c as { one?: string }).one)} list={(values[c.prop] ?? []) as Values[]} onChange={(v) => set(c.prop, v)} />
            : <Line key={c.prop} control={c} value={values[c.prop]} follows={c.kind === "color" ? "#D58CA0" : undefined} onChange={(v) => set(c.prop, v)} onFile={() => {}} />)}</div>
          <div className="blk-group"><h3>Look</h3>{LOOK.map(({ control, from }) => <Line key={control.prop} control={control} value={control.prop === "corners" ? (values.corners ?? 6) : values[control.prop]} follows={from?.[dark ? 1 : 0]} onChange={(v) => set(control.prop, v)} onFile={() => {}} />)}</div>
        </div>
      </div>
      <div className="mo-code"><Code tabs={[{ name: "Your version", code }, { name: "Install", code: `npx shadcn@latest add "${site}/r/${item.id}.json"` }, { name: "CSS variables", code: css }, { name: "Settings", code: JSON.stringify({ block: item.id, settings: changed }, null, 2) }, { name: "Ask your agent", code: ask }]} /></div>
    </div>
  );
}
