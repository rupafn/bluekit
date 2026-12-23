import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { transform } from "sucrase";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { bloom, bloomCategories, findBloom, pieceFiles, sharedFiles } from "../src/bloom.ts";
import { components } from "../src/catalog.ts";
import { aestheticBrief, aestheticCss, aesthetics, aestheticTokens, findAesthetic, recommendBloom, searchBloom } from "../src/intelligence/bloom/index.ts";
import { motionBrief } from "../src/motion-brief.ts";
import { motion } from "../src/motion.ts";

const root = fileURLToPath(new URL("../../../", import.meta.url)), ids = bloom.map((b) => b.id);
const WANTED = "petal-cursor bloom-button butterfly-hover ribbon-reveal pressed-flowers pearl-loading ink-bloom handwritten-underline wax-seal-reveal growing-garden journal-date-picker habit-garden postage-notification scrapbook-gallery bloom-bookmark-tabs embroidery-progress perfume-color-picker tea-timer botanical-checkbox ribbon-toggle".split(" ");

/** Compiles the files people install, and gives back what they export. Nothing from the website is there. */
const folder = mkdtempSync(join(root, "node_modules/.cache-bloom-")), require = createRequire(import.meta.url);
process.on("exit", () => rmSync(folder, { recursive: true, force: true }));
const compiled = (code: string) => transform(code.replace(/import "[^"]+\.css";/g, ""), { transforms: ["typescript", "jsx", "imports"], jsxRuntime: "automatic", production: true }).code;
writeFileSync(join(folder, "package.json"), `{"type":"commonjs"}`);
for (const [name, { tsx }] of Object.entries(sharedFiles)) writeFileSync(join(folder, `${name}.js`), compiled(tsx));
const load = (id: string) => { const file = join(folder, `${id}.js`); writeFileSync(file, compiled(findBloom(id)!.tsx)); return require(file); };

test("bloom: all twenty, with everything filled in", () => {
  assert.deepEqual([...ids].sort(), [...WANTED].sort());
  for (const b of bloom) {
    assert.equal(b.type, "bloom"); assert.equal(b.tier, "free"); assert.ok(bloomCategories[b.category], b.id);
    for (const list of [b.triggers, b.props, b.controls, b.uses, b.avoid, b.tips, b.access, b.related, b.tags, b.aesthetics!]) assert.ok(list.length, b.id);
    for (const words of [b.about, b.reduced, b.mobile, b.speed, b.usage, b.ask!]) assert.ok(words.length > 8, b.id);
    for (const p of b.props) assert.ok(p.about.length > 4, `${b.id}.${p.name}`);
    assert.ok(b.props.some((p) => p.name === "reducedMotion") && b.props.some((p) => p.name === "className"), b.id);
    for (const r of b.related) assert.ok(ids.includes(r) && r !== b.id, `${b.id} → ${r}`);
    assert.ok(![...components, ...motion].some((c) => c.id === b.id), `${b.id} is also something else`);
    if (b.triggers.includes("click") && b.category === "ui") assert.ok(b.keyboard!.length, `${b.id} says nothing about keys.`);
  }
});
test("bloom: the files stand on their own, in both languages", () => {
  for (const b of bloom) {
    assert.deepEqual(b.dependencies, ["react"], b.id);
    for (const [, from] of b.tsx.matchAll(/from "([^"]+)"/g)) assert.ok(from === "react" || b.shared.includes(from.replace("./", "")), `${b.id} imports ${from}`);
    for (const name of b.shared) for (const [, from] of sharedFiles[name].tsx.matchAll(/from "([^"]+)"/g)) assert.ok(from === "react" || b.shared.includes(from.split("/").pop()!), `${name} needs ${from}, and ${b.id} doesn't bring it.`);
    assert.deepEqual(pieceFiles(b, "js").map((f) => f.path.replace("jsx", "tsx")), pieceFiles(b).map((f) => f.path));
    assert.doesNotMatch(b.jsx, /: MotionProps|\btype Props\b/, b.id);
    for (const [, tag] of b.usage.matchAll(/<([A-Z]\w+)/g)) assert.equal(tag, b.name, b.id);
    assert.doesNotThrow(() => transform(b.usage, { transforms: ["jsx", "typescript"] }), b.id);
    for (const [path] of JSON.stringify(b.demo).matchAll(/\/examples\/[\w-]+\.webp/g)) assert.ok(existsSync(join(root, "public", path)), path);
  }
});
test("bloom: every component renders on a server, the same way twice", () => {
  for (const b of bloom) {
    const Piece = load(b.id)[b.name], draw = () => renderToString(createElement(Piece, b.demo, (b.demo.children as string) ?? (b.inside ? createElement("p", null, "What's inside") : undefined)));
    const html = draw();
    assert.match(html, new RegExp(`bk-${b.id}`), b.id); assert.equal(html, draw(), `${b.id} isn't the same each time, so it would break hydration.`);
    if (b.inside) assert.match(html, /What(&#x27;|')s inside/, `${b.id} hides its content from search engines and screen readers until it runs.`);
    // Pictures made of code are decoration, unless they say what they are.
    let hidden = 0; const open: boolean[] = [];
    for (const [tag] of html.matchAll(/<[^>]+>/g)) {
      if (/^<(input|img|br|hr)\b/.test(tag) || tag.endsWith("/>")) continue;
      if (tag.startsWith("</")) { if (open.pop()) hidden--; continue; }
      const off = tag.includes('aria-hidden="true"'); open.push(off); if (off) hidden++;
      if (tag.startsWith("<svg")) assert.ok(hidden || tag.includes('role="img"'), `${b.id}: ${tag.slice(0, 80)}`);
    }
  }
});
test("bloom: colours follow the variables, and movement can be turned off", () => {
  for (const b of bloom) {
    const all = `${b.css}\n${b.tsx}`;
    if (b.id !== "petal-cursor") assert.match(all, /var\(--bloom-/, b.id);
    for (const [use] of b.css.matchAll(/var\(--bloom-[a-z-]+\)/g)) assert.fail(`${b.id}: ${use} has no fallback, so it breaks without an aesthetic.`);
    assert.match(b.tsx, /useStill/, `${b.id} doesn't look at reduced motion.`);
    assert.doesNotMatch(b.css, /backdrop-filter|text-transform: *uppercase|border-left: *[2-9]|\bInter\b/, b.id);
    if (/requestAnimationFrame|setInterval|addEventListener|new IntersectionObserver/.test(b.tsx)) assert.match(b.tsx, /cancelAnimationFrame|clearInterval|removeEventListener|disconnect/, `${b.id} doesn't clean up.`);
  }
});
test("bloom: the tea timer, colours and dates get their sums right", () => {
  const { read, write, toHex } = load("perfume-color-picker");
  for (const hex of ["#BE7889", "#702D45", "#000000", "#FFFFFF", "#808080", "#00FF7F", "#CEDDEF"]) { assert.equal(toHex(read(hex, "hex")), hex); assert.equal(toHex(read(write(read(hex, "hex"), "rgb"), "rgb")), hex); }
  assert.equal(toHex(read("#abc", "hex")), "#AABBCC"); assert.equal(toHex(read("rgb(190, 120, 137)", "hex")), "#BE7889"); assert.equal(toHex(read("190 120 137", "rgb")), "#BE7889"); assert.equal(toHex(read("hsl(0 100% 50%)", "hex")), "#FF0000"); assert.equal(toHex(read("hsl(-120 100% 50%)", "hsl")), "#0000FF");
  for (const bad of ["", "#12", "red-ish", "rgb(300 1 1)", "hsl(1 200% 1%)", "1 2"]) assert.equal(read(bad, "hex"), null, bad);
});

/* ---------- Aesthetics ---------- */
const light = (hex: string) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a: string, b: string) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
test("bloom: eight aesthetics that can be read, and differ in more than colour", () => {
  assert.equal(aesthetics.length, 8);
  for (const a of aesthetics) {
    for (const vars of [a.light, a.dark]) if (vars) for (const [f, b, least] of [["ink", "paper", 7], ["ink", "surface", 7], ["ink", "wash", 4.5], ["soft", "paper", 4.5], ["soft", "surface", 4.5], ["on-accent", "accent", 4.5], ["accent", "paper", 4.5], ["accent", "surface", 4.5], ["bad", "surface", 4.5], ["stem", "paper", 3], ["petal-deep", "paper", 3]] as const) { const r = contrast(vars[`--bloom-${f}`], vars[`--bloom-${b}`]); assert.ok(r >= least, `${a.id}: ${f} on ${b} is ${r.toFixed(2)}`); }
    for (const [id] of a.components) assert.ok(findBloom(id)?.aesthetics!.includes(a.id), `${a.id} lists ${id}, which doesn't list it back.`);
    assert.ok(a.palette.length >= 5 && a.examples.length >= 3 && a.leaveOut.length >= 2, a.id);
    assert.ok(existsSync(join(root, `components/bloom/specimens/${a.id}.tsx`)), a.id);
    const css = aestheticCss(a); assert.equal(css.split("{").length, css.split("}").length); assert.match(css, /--bloom-paper/); if (a.dark) assert.match(css, /prefers-color-scheme: dark/);
    assert.match(JSON.stringify(aestheticTokens(a)), /"\$type":"color"/);
    for (const font of a.type.google) assert.ok(readFileSync(join(root, "app/bloom/fonts.css"), "utf8").includes(`"${font}"`) || font === "Instrument Sans", font);
  }
  for (const key of ["signature", "spacing", "edges", "surfaces", "illustration", "motion"] as const) assert.equal(new Set(aesthetics.map((a) => a[key])).size, 8, key);
  assert.equal(new Set(aesthetics.map((a) => a.light["--bloom-display"])).size, 8); assert.ok(new Set(aesthetics.map((a) => `${a.light["--bloom-radius"]} ${a.light["--bloom-rule"]} ${a.light["--bloom-shadow"]}`)).size === 8);
  assert.equal(findAesthetic("French Pâtisserie")!.id, "french-patisserie"); assert.equal(findAesthetic("nope"), undefined);
});

/* ---------- Advice ---------- */
const plan = (request: string, more: object = {}) => recommendBloom({ request, ...more });
test("bloom: understands the requests on the website", () => {
  assert.equal(plan("Build a personal portfolio using BlueKit Bloom's Vintage Journal aesthetic.").aesthetic.id, "vintage-journal");
  const dashboard = plan("Create a feminine productivity dashboard with a Habit Garden and an Embroidery Progress Bar."); assert.equal(dashboard.verdict, "yes"); assert.deepEqual(dashboard.components.filter((c) => c.asked).map((c) => c.id).sort(), ["embroidery-progress", "habit-garden"]);
  const quiet = plan("Use BlueKit Bloom to design a Quiet Luxury landing page with subtle botanical interactions."); assert.equal(quiet.aesthetic.id, "quiet-luxury"); assert.ok(quiet.components.length <= 3); assert.ok(quiet.cautions.some((c) => /one decorative piece/.test(c)));
  assert.deepEqual(plan("Add a Bloom Button when a user successfully submits this form.").components.map((c) => c.id)[0], "bloom-button");
  assert.equal(plan("Create a Porcelain-inspired website using BlueKit Bloom with blue floral illustrations.").aesthetic.id, "porcelain");
});
test("bloom: never picks a look from someone's gender", () => {
  for (const request of ["Build an expense tracker for women", "Make a landing page for my daughter's girls football team", "A dashboard for female founders"]) { const r = plan(request); assert.equal(r.verdict, "ask first", request); assert.deepEqual(r.components, []); assert.equal(r.css, undefined); }
  assert.equal(plan("Build an expense tracker").verdict, "only if they want it");
  // Asking for the look is a choice, whoever it's for.
  assert.equal(plan("Build a Botanical style site with Bloom for a women's garden club").verdict, "yes");
});
test("bloom: holds back where people need calm", () => {
  for (const request of ["Bloom checkout page", "Restyle our login form with Bloom", "Bloom payment settings"]) { const r = plan(request); assert.equal(r.verdict, "mostly plain", request); assert.ok(r.components.every((c) => !["petal-cursor", "butterfly-hover", "ribbon-reveal"].includes(c.id)), request); }
  assert.ok(plan("Add a Butterfly Hover to the Bloom checkout").cautions.some((c) => /away from the task/.test(c)));
  assert.ok(plan("A Coquette shop with Bloom", { darkMode: true }).cautions.some((c) => /no dark version/.test(c)));
  assert.throws(() => plan(" "), /Say what/); assert.throws(() => plan("x", { aesthetic: "goth" }), /no aesthetic/);
});
test("bloom: search by words, aesthetic and trigger", () => {
  const first = (query: string) => searchBloom({ query })[0]?.item.id;
  for (const [query, id] of [["date", "journal-date-picker"], ["countdown timer", "tea-timer"], ["colour picker", "perfume-color-picker"], ["loading spinner", "pearl-loading"], ["butterfly", "butterfly-hover"], ["switch", "ribbon-toggle"], ["photo gallery", "scrapbook-gallery"], ["cherry blossom cursor", "petal-cursor"], ["toast", "postage-notification"], ["watercolour", "ink-bloom"]]) assert.equal(first(query), id, query);
  assert.equal(searchBloom({}).length, 20); assert.equal(searchBloom({ query: "zzzz" }).length, 0);
  assert.ok(searchBloom({ aesthetic: "porcelain" }).every(({ item }) => item.aesthetics!.includes("porcelain"))); assert.ok(searchBloom({ trigger: "pointer" }).length >= 2);
  assert.throws(() => searchBloom({ aesthetic: "goth" }), /no aesthetic/);
});
test("bloom: an agent gets files, keys, and the way to match colours", () => {
  const item = findBloom("bloom-bookmark-tabs")!, text = motionBrief(item, { language: "js", have: ["motion-kit"] });
  assert.match(text, /--- components\/bluekit\/bloom-bookmark-tabs\.jsx/); assert.doesNotMatch(text, /--- components\/bluekit\/motion-kit/); assert.match(text, /Keys:\n- Arrow keys/); assert.match(text, /get_bloom_aesthetic/);
  assert.ok(aestheticBrief(aesthetics[0]).css.includes("--bloom-accent"));
});
