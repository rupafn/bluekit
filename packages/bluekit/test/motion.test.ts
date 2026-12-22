import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { mkdtempSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { transform } from "sucrase";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { components } from "../src/catalog.ts";
import { getDesignDirection, motionContexts, recommendMotion, searchMotion } from "../src/intelligence/design/index.ts";
import { motionBrief } from "../src/motion-brief.ts";
import { motionCode } from "../src/motion-code.ts";
import { findMotion, motion, motionCategories, motionFiles, motionShared } from "../src/motion.ts";

const root = fileURLToPath(new URL("../../../", import.meta.url));
const ids = motion.map((m) => m.id);

/** Compiles the files people install, and gives back what they export. */
const folder = mkdtempSync(join(root, "node_modules/.cache-motion-"));
process.on("exit", () => require("node:fs").rmSync(folder, { recursive: true, force: true }));
const require = createRequire(import.meta.url);
const compiled = (code: string) => transform(code.replace(/import "[^"]+\.css";/g, ""), { transforms: ["typescript", "jsx", "imports"], jsxRuntime: "automatic", production: true }).code;
writeFileSync(join(folder, "package.json"), `{"type":"commonjs"}`);
for (const [name, { tsx }] of Object.entries(motionShared)) writeFileSync(join(folder, `${name}.js`), compiled(tsx));
const load = (id: string) => { const file = join(folder, `${id}.js`); writeFileSync(file, compiled(findMotion(id)!.tsx)); return require(file); };

test("motion: 40 animations with everything filled in", () => {
  assert.equal(motion.length, 40); assert.equal(new Set(ids).size, 40);
  for (const m of motion) {
    assert.equal(m.type, "motion", m.id); assert.equal(m.tier, "free", m.id); assert.ok(motionCategories[m.category], m.id);
    for (const list of [m.triggers, m.props, m.controls, m.uses, m.avoid, m.tips, m.access, m.related, m.tags, m.dependencies]) assert.ok(list.length, m.id);
    for (const words of [m.about, m.reduced, m.mobile, m.speed, m.usage]) assert.ok(words.length > 8, m.id);
    for (const p of m.props) assert.ok(p.about.length > 4, `${m.id}.${p.name}`);
    assert.ok(m.props.some((p) => p.name === "reducedMotion") && m.props.some((p) => p.name === "disabled") && m.props.some((p) => p.name === "className"), m.id);
    for (const r of m.related) assert.ok(ids.includes(r) && r !== m.id, `${m.id} → ${r}`);
    assert.ok(!components.some((c) => c.id === m.id), `${m.id} is also a component`);
  }
});
test("motion: nothing needs a library, and the code stands on its own", () => {
  for (const m of motion) {
    assert.deepEqual(m.dependencies, ["react"], m.id);
    for (const [, from] of m.tsx.matchAll(/from "([^"]+)"/g)) assert.ok(from === "react" || m.shared.includes(from.replace("./", "")), `${m.id} imports ${from}`);
    assert.doesNotMatch(m.css, /border-left:|\bInter\b/, m.id);
    assert.deepEqual(motionFiles(m, "js").map((f) => f.path.replace("jsx", "tsx")), motionFiles(m).map((f) => f.path));
    assert.doesNotMatch(m.jsx, /: MotionProps|\btype Props\b/, m.id);
  }
});
test("motion: every animation renders on a server, with its content in the page", () => {
  for (const m of motion) {
    const html = renderToString(createElement(load(m.id)[m.name], m.demo, m.demo.text ? undefined : createElement("svg", { viewBox: "0 0 10 10" }, createElement("path", { d: "M0 0h10" }))));
    assert.match(html, new RegExp(`bk-${m.id}`), m.id);
    // Words are readable before any script runs, and by a screen reader.
    if (typeof m.demo.text === "string") { const plain = html.replace(/<[^>]+>/g, "").replace(/\s+/g, " "); assert.ok(plain.includes(m.demo.text.replace(/\s+/g, " ")) || html.includes(`aria-label="${m.demo.text.replace(/\s+/g, " ")}`), m.id); }
  }
});
test("motion: pictures in the examples exist", () => {
  for (const m of motion) for (const [path] of JSON.stringify(m.demo).matchAll(/\/(?:motion|examples)\/[\w-]+\.webp/g)) assert.ok(existsSync(join(root, "public", path)), `${m.id}: ${path}`);
});
test("motion: made code leaves out defaults and is valid", () => {
  const ripple = findMotion("water-ripple")!, same = ripple.props.find((p) => p.name === "intensity")!.default;
  assert.doesNotMatch(motionCode(ripple, { intensity: same }), /intensity/);
  assert.match(motionCode(ripple, { intensity: 0.111 }), /intensity=\{0\.111\}/);
  const tricky = motionCode(findMotion("wave-text")!, { text: 'Say "hi" {now}\n<b>' });
  assert.doesNotThrow(() => transform(`const x = (${tricky});`, { transforms: ["jsx"] }));
  // The example works as it is. It names nothing you'd have to make first.
  for (const m of motion) for (const [, tag] of m.usage.matchAll(/<([A-Z]\w+)/g)) assert.equal(tag, m.name, m.id);
  for (const m of motion) assert.doesNotMatch(m.usage, /\.map\(/, m.id);
  for (const m of motion) assert.doesNotThrow(() => transform(m.usage, { transforms: ["jsx", "typescript"] }), m.id);
});
test("motion: the portrait looks the right way, and shapes can be matched", () => {
  const { lookTowards } = load("cursor-portrait"), { compare } = load("morphing-logo");
  const at = (x: number, y: number, now = "center") => lookTowards(x, y, 100, now);
  assert.deepEqual([at(500, 0), at(-500, 0), at(0, -500), at(0, 500), at(20, 10), at(400, -400)], ["right", "left", "top", "bottom", "center", "topRight"]);
  // Just past the line between two pictures, it keeps the one it has, so it never flickers.
  const line = Math.PI / 8 + 0.05, x = 500 * Math.cos(line), y = 500 * Math.sin(line);
  assert.equal(at(x, y, "right"), "right"); assert.equal(at(x, y, "bottomRight"), "bottomRight");
  assert.equal(compare("M0 0L10 0L10 10Z", "M5 5L9 0L1 10Z"), "points"); assert.equal(compare("M0 0L10 0L10 10Z", "M0 0C1 1 2 2 3 3Z"), "outline"); assert.equal(compare("M0 0h9v9zM3 3h3v3z", "M0 0h9z"), "fade");
});
test("motion: finds what people ask for in their own words", () => {
  const first = (request: string) => recommendMotion({ request }).recommended[0].id;
  assert.equal(first("Add a subtle water ripple effect to my homepage logo."), "water-ripple");
  assert.equal(first("Create an interactive portrait that follows my cursor."), "cursor-portrait");
  assert.equal(first("Make my product image emerge from water."), "liquid-reveal");
  assert.equal(first("Add a sophisticated text reveal to my landing page."), "masked-text-reveal");
  assert.equal(first("Create a particle animation using my company logo."), "particle-logo");
  assert.deepEqual(recommendMotion({ request: "Recommend subtle animations for my SaaS dashboard." }).recommended.map((r) => r.id), ["scroll-reveal", "pop-reveal"]);
  assert.equal(searchMotion({ query: "zzzz" }).length, 0);
  assert.equal(searchMotion({}).length, 40);
});
test("motion: holds back where people need calm", () => {
  const quiet = (productType: string, pageType = "") => recommendMotion({ request: "Recommend some animation", productType, pageType });
  for (const r of [quiet("Bank account"), quiet("Hospital patient portal"), quiet("Internal admin dashboard"), quiet("Clothes shop", "Checkout")]) {
    assert.equal(r.verdict, "restrained");
    for (const m of r.recommended) assert.ok(findMotion(m.id)!.performance === "low", m.id);
  }
  assert.ok(recommendMotion({ request: "Add an aurora background", productType: "Hospital" }).cautions.some((c) => /all the time/.test(c)));
  assert.ok(recommendMotion({ request: "Recommend animation", productType: "Perfume", performanceBudget: "low" }).recommended.every((m) => m.performance.level !== "high"));
  assert.equal(quiet("Photographer portfolio").verdict, "one showpiece");
  assert.throws(() => recommendMotion({ request: " " }), /Say what/);
  for (const c of motionContexts) for (const [id] of c.picks) assert.ok(findMotion(id), id);
  assert.equal(getDesignDirection({ productType: "Bank account" }).motion.amount, "restrained");
});
test("motion: an agent gets the files once, and hears about wrong options", () => {
  const item = findMotion("liquid-reveal")!, all = motionBrief(item), less = motionBrief(item, { have: ["motion-kit", "motion-gl.tsx"], values: { intensity: 0.2 }, language: "js" });
  assert.match(all, /--- components\/bluekit\/motion-kit\.tsx/); assert.doesNotMatch(less, /--- components\/bluekit\/motion-(kit|gl)/); assert.match(less, /--- components\/bluekit\/liquid-reveal\.jsx/); assert.match(less, /intensity=\{0\.2\}/);
  for (const part of ["Install:", "Options:", "Good for:", "Not for:", "Accessibility:", "On phones:", "Speed:"]) assert.ok(all.includes(part), part);
  assert.throws(() => motionBrief(item, { values: { sparkle: 1 } }), /no option called sparkle/);
});
test("motion: lists and pictures are light", () => {
  const read = (path: string) => readFileSync(join(root, path), "utf8");
  for (const path of ["packages/bluekit/src/motion-index.json", "packages/bluekit/src/library-index.json", "registry/names.json"]) assert.doesNotMatch(read(path), /export function|useEffect\(/, path);
  // A picture for every animation in the gallery. Make them with scripts/stills.mjs.
  for (const m of motion) { const path = join(root, `public/motion/stills/${m.id}.webp`); assert.ok(existsSync(path), `${m.id} has no still picture.`); assert.ok(statSync(path).size < 40_000, `${m.id}'s still picture is too big.`); }
  for (const m of motion) for (const [, folder, name] of JSON.stringify(m.demo).matchAll(/\/(motion|examples)\/([\w-]+\.webp)/g)) assert.ok(existsSync(join(root, "public", folder, "small", name)), `${folder}/small/${name}`);
});
test("motion: browser code never loads the source files", () => {
  const seen = new Set<string>();
  const walk = (file: string) => {
    if (seen.has(file)) return;
    seen.add(file);
    assert.doesNotMatch(file, /(library|motion)\.json$|src\/(catalog|motion)\.ts$|registry\/(index|general|kinds)\.tsx?$/, `${file} would send every component's source or text to the browser.`);
    if (!/\.tsx?$/.test(file)) return;
    for (const [, from] of readFileSync(file, "utf8").matchAll(/^(?:import|export) (?!type )[^;]*?from "([^"]+)"/gm)) {
      const base = from.startsWith("@/") ? join(root, from.slice(2)) : from.startsWith(".") ? join(file, "..", from) : null;
      const found = base && [base, `${base}.ts`, `${base}.tsx`].find((p) => existsSync(p) && statSync(p).isFile());
      if (found) walk(found);
    }
  };
  const all = (folder: string): string[] => readdirSync(join(root, folder), { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? all(`${folder}/${f.name}`) : [join(root, folder, f.name)]));
  for (const file of all("components")) if (/^"use client"/.test(readFileSync(file, "utf8"))) walk(file);
});
