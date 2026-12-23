// Turns registry/motion and registry/motion.ts into packages/bluekit/src/motion.json, and registry/bloom and registry/bloom.ts into bloom.json.
// Both collections go through the same steps, so installing, docs and the MCP server work the same way for each.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import type { MotionItem, MotionLibrary, MotionProp } from "../packages/bluekit/src/types.ts";
import { motionCode, motionImport } from "../packages/bluekit/src/motion-code.ts";
import type { BloomFacts } from "../registry/bloom.ts";
import type { MotionFacts } from "../registry/motion.ts";

const KIT = "registry/motion/motion-kit.tsx";
/** Where a collection is, and what it's called. */
export type Collection = { root: string; facts: string; out: "motion" | "bloom" };
export const MOTION: Collection = { root: "registry/motion", facts: "registry/motion.ts", out: "motion" }, BLOOM: Collection = { root: "registry/bloom", facts: "registry/bloom.ts", out: "bloom" };
/** On install, everything lands in one folder. */
const flat = (code: string) => code.replace(/(["'])(?:\.\.\/)+(?:motion\/)?((?:motion|bloom)-[a-z]+)\1/g, '"./$2"');
const uses = (code: string) => [...code.matchAll(/from "(?:\.\.?\/)+(?:motion\/)?((?:motion|bloom)-[a-z]+)"/g)].map((m) => m[1]);

/** Reads "/** words *​/ name?: type;" lines out of a type. */
function describe(source: string, start: string) {
  const at = source.indexOf(start);
  if (at < 0) return {};
  const open = source.indexOf("{\n", at), body = source.slice(open + 2, source.indexOf("\n};", open));
  return Object.fromEntries([...body.matchAll(/^ {2}(?:\/\*\* (.*?) \*\/\n {2})?(\w+)(\?)?: (.*);$/gm)].map(([, about = "", name, optional, type]) => [name, { about, type, required: !optional }]));
}
const value = (code: string): unknown => { try { return new Function(`return (${code})`)(); } catch { return undefined; } };
/** The names and defaults in "function X({ a = 1, b, ...rest }: Props)". */
function signature(source: string, name: string, id: string) {
  const at = source.indexOf(`export function ${name}({`);
  if (at < 0) throw new Error(`${id}: there is no function called ${name}.`);
  const from = source.indexOf("{", at) + 1;
  let depth = 0, end = from, quote = "";
  for (; end < source.length; end++) { const c = source[end]; if (quote) { if (c === quote) quote = ""; continue; } if (`"'\``.includes(c)) { quote = c; continue; } if ("{[(".includes(c)) depth++; if ("}])".includes(c) && depth-- === 0) break; }
  const parts: string[] = []; let part = ""; depth = 0; quote = "";
  for (const c of source.slice(from, end)) { if (quote) { if (c === quote) quote = ""; } else if (`"'\``.includes(c)) quote = c; else if ("{[(".includes(c)) depth++; else if ("}])".includes(c)) depth--; if (c === "," && !depth && !quote) { parts.push(part); part = ""; } else part += c; }
  return [...parts, part].map((p) => p.trim()).filter((p) => p && !p.startsWith("...")).map((p) => { const [key, ...rest] = p.split(" = "); return { name: key.split(":")[0].trim(), code: rest.join(" = ") }; });
}

export async function buildMotion({ root: ROOT, facts: FACTS, out }: Collection, facts: (MotionFacts | BloomFacts)[], categories: MotionLibrary["categories"], toJavaScript: (tsx: string) => Promise<string>, /** Shared files of another collection. */ borrowed: MotionLibrary["shared"] = {}) {
  const kit = readFileSync(KIT, "utf8"), common = { ...describe(kit, "export type MotionProps"), ...describe(kit, "export type TimingProps") };
  const shared: MotionLibrary["shared"] = {};
  for (const file of readdirSync(ROOT).filter((f) => f.endsWith(".tsx"))) { const tsx = readFileSync(`${ROOT}/${file}`, "utf8"); shared[file.replace(".tsx", "")] = { tsx, jsx: await toJavaScript(tsx) }; }
  const every = { ...borrowed, ...shared }, wrong: string[] = [];
  const items: MotionItem[] = await Promise.all(facts.map(async (f) => {
    const source = `${ROOT}/${f.category}/${f.id}/${f.id}`, raw = readFileSync(`${source}.tsx`, "utf8"), name = f.id.replace(/(^|-)(\w)/g, (_, __, c: string) => c.toUpperCase());
    const own = describe(raw, "type Props"), names = signature(raw, name, f.id);
    const props: MotionProp[] = names.map(({ name: prop, code }) => {
      const known = own[prop] ?? common[prop] ?? (prop === "className" ? { about: "Adds your own class.", type: "string", required: false } : prop === "style" ? { about: "Your own styles.", type: "CSSProperties", required: false } : null);
      if (!known) { wrong.push(`${f.id}: ${prop} has no description.`); return { name: prop, type: "", about: "", required: false }; }
      const about = known.about || common[prop]?.about || (prop === "text" ? "The words." : prop === "src" ? "The address of the picture." : prop === "className" ? "Adds your own class." : prop === "style" ? "Your own styles." : prop === "children" ? "What goes inside." : "");
      if (!about) wrong.push(`${f.id}: ${prop} has no description.`);
      return { name: prop, type: known.type, about, required: known.required, ...(code ? { default: value(code) } : {}) };
    });
    // Whatever the playground offers has to be a real prop, or it would write code that does nothing.
    for (const c of f.controls) if (c.prop !== "fontSize" && !props.some((p) => p.name === c.prop)) wrong.push(`${f.id}: there is no prop called ${c.prop}.`);
    for (const key of Object.keys(f.demo)) if (key !== "fontSize" && !props.some((p) => p.name === key)) wrong.push(`${f.id}: the demo sets ${key}, which isn't a prop.`);
    for (const other of f.related) if (!facts.some((x) => x.id === other) || other === f.id) wrong.push(`${f.id}: there is no ${other}.`);
    for (const p of props) if (p.required && p.name !== "children" && !(p.name in f.demo)) wrong.push(`${f.id}: the demo needs ${p.name}.`);
    if (f.tier !== "free") wrong.push(`${f.id}: only free components can be in this repository.`);
    const tsx = flat(raw), needs = new Set(uses(raw));
    for (let size = -1; size !== needs.size;) { size = needs.size; for (const n of [...needs]) uses(every[n].tsx).forEach((x) => needs.add(x)); }
    const title = "title" in f ? f.title : f.id[0].toUpperCase() + f.id.slice(1).replaceAll("-", " ");
    return {
      id: f.id, name, title, type: out, category: f.category, also: f.also, about: f.about, rendering: f.rendering, performance: f.performance, triggers: f.triggers, props, controls: f.controls, demo: f.demo, inside: f.inside,
      usage: `${motionImport(f.id, name)}\n\n${motionCode({ name, props, inside: f.inside }, f.demo)}`, source: `${source}.tsx`, tsx, jsx: await toJavaScript(tsx), css: existsSync(`${source}.css`) ? readFileSync(`${source}.css`, "utf8") : "",
      shared: [...needs].sort(), dependencies: ["react"], reduced: f.reduced, mobile: f.mobile, uses: f.uses, avoid: f.avoid, tips: f.tips, access: f.access, speed: f.speed, related: f.related, tags: f.tags.trim().split(/\s+/), featured: Boolean(f.featured), added: f.added, tier: f.tier, ...("aesthetics" in f ? { aesthetics: f.aesthetics, keyboard: f.keyboard, states: f.states, ask: f.ask } : {}),
    };
  }));
  if (wrong.length) throw new Error(`${FACTS}:\n${wrong.join("\n")}`);
  const folders = Object.keys(categories).flatMap((c) => (existsSync(`${ROOT}/${c}`) ? readdirSync(`${ROOT}/${c}`) : []));
  for (const folder of folders) if (!items.some((i) => i.id === folder)) throw new Error(`${FACTS} has nothing for ${folder}.`);
  const library: MotionLibrary = { categories, shared, items };
  writeFileSync(`packages/bluekit/src/${out}.json`, JSON.stringify(library, null, 1) + "\n");
  writeFileSync(`packages/bluekit/src/${out}-index.json`, JSON.stringify({ categories, items: items.map(({ tsx: _, jsx: __, css: ___, ...fact }) => fact) }) + "\n");
  return library;
}
