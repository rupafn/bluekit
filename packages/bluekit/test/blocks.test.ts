import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { transform } from "sucrase";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { blockBrief } from "../src/block-brief.ts";
import { blockCategories, blockFiles, blockShared, blocks, findBlock } from "../src/blocks.ts";
import { blockFacts } from "../src/blocks-index.ts";
import { bloom } from "../src/bloom.ts";
import { components, find, kinds } from "../src/catalog.ts";
import { recommendBlocks, searchBlocks } from "../src/intelligence/blocks/index.ts";
import { principleById } from "../src/intelligence/design/index.ts";
import { motion } from "../src/motion.ts";

const root = fileURLToPath(new URL("../../../", import.meta.url)), ids = blocks.map((b) => b.id);
const WANTED = "login-form registration-form forgot-password newsletter-subscription contact-form responsive-navbar footer pricing-comparison faq-section hero-section statistics-overview progress-overview profile-settings notification-preferences product-card cart-summary ai-prompt-input chat-messages daily-task-list bloom-task-garden bloom-developer-intro bloom-link-in-bio bloom-newsletter bloom-daily-checklist bloom-focus-timer bloom-habit-tracker bloom-reading-progress bloom-gratitude-journal bloom-contact-form bloom-invitation bloom-career-timeline bloom-project-showcase".split(" ");

/** Compiles the files people install, in one folder, the way they'd be in a project. */
const folder = mkdtempSync(join(root, "node_modules/.cache-blocks-")), require = createRequire(import.meta.url);
process.on("exit", () => rmSync(folder, { recursive: true, force: true }));
writeFileSync(join(folder, "package.json"), `{"type":"commonjs"}`);
for (const b of blocks) for (const f of blockFiles(b)) if (f.path.endsWith(".tsx")) writeFileSync(join(folder, f.path.split("/").pop()!.replace("tsx", "js")), transform(f.content.replace(/import "[^"]+\.css";/g, ""), { transforms: ["typescript", "jsx", "imports"], jsxRuntime: "automatic", production: true }).code);
const load = (id: string) => require(join(folder, `${id}.js`));
const nothing = () => {}, callbacks = (b: (typeof blocks)[number]) => Object.fromEntries(b.props.filter((p) => /^on[A-Z]/.test(p.name)).map((p) => [p.name, nothing]));
const html = (b: (typeof blocks)[number], more: object = {}) => renderToString(createElement(load(b.id)[b.name], { ...b.demo, ...callbacks(b), ...more }, b.inside ? createElement("p", null, "What's inside") : undefined));

test("blocks: all thirty-two, free, with everything filled in", () => {
  assert.deepEqual([...ids].sort(), [...WANTED].sort());
  for (const b of blocks) {
    assert.equal(b.type, "block"); assert.equal(b.tier, "free"); assert.match(b.version!, /^\d+\.\d+\.\d+$/); assert.ok(blockCategories[b.category], b.id);
    for (const list of [b.props, b.controls, b.uses, b.avoid, b.tips, b.access, b.keyboard!, b.states!, b.related, b.tags, b.needs!, b.principles!, b.mistakes!, b.alternatives!, b.situations!]) assert.ok(list.length, b.id);
    for (const line of [b.about, b.hierarchy!, b.load!, b.mobile, b.speed, b.reduced, b.ask!, b.usage]) assert.ok(line.length > 8, b.id);
    for (const p of b.principles!) assert.ok(principleById(p.id), `${b.id}: ${p.id}`);
    for (const r of [...b.related, ...b.alternatives!.map((a) => a.id)]) assert.ok(r !== b.id && (ids.includes(r) || r in kinds || find(r) || bloom.some((x) => x.id === r)), `${b.id} → ${r}`);
    assert.ok(![...components, ...motion, ...bloom].some((c) => c.id === b.id), `${b.id} is also something else`);
    for (const p of b.props.filter((p) => p.required && /^on[A-Z]/.test(p.name))) assert.ok(b.wire!.some((w) => w.startsWith(`${p.name}=`)), `${b.id} doesn't show how to connect ${p.name}`);
  }
  assert.ok(!("tsx" in blockFacts[0]));
});
test("blocks: the files stand on their own, in both languages", () => {
  for (const b of blocks) {
    assert.deepEqual(b.dependencies, ["react"], b.id);
    const ts = blockFiles(b), js = blockFiles(b, "js"), names = new Set(ts.map((f) => f.path.split("/").pop()));
    assert.deepEqual(js.map((f) => f.path.replace(".jsx", ".tsx")), ts.map((f) => f.path)); assert.equal(names.size, ts.length, b.id);
    for (const f of ts) for (const [, from] of f.content.matchAll(/(?:from|import) "([^"]+)"/g)) assert.ok(from === "react" || (from.startsWith("./") && (names.has(from.slice(2)) || names.has(`${from.slice(2)}.tsx`))), `${b.id}: ${f.path} imports ${from}`);
    for (const f of ts) assert.ok(existsSync(join(root, f.from)) || f.what === "component", f.from);
    assert.doesNotThrow(() => transform(b.usage, { transforms: ["jsx", "typescript"] }), b.id);
    for (const [path] of JSON.stringify(b.demo).matchAll(/\/examples\/[\w/-]+\.webp/g)) assert.ok(existsSync(join(root, "public", path)), path);
  }
});
test("blocks: each renders on a server, the same way twice, in every situation", () => {
  for (const b of blocks) for (const s of b.situations!) {
    const one = html(b, s.values); assert.ok(one.includes(`bk-${b.id}`), b.id); assert.equal(one, html(b, s.values), `${b.id} isn't the same each time`);
    for (const [, value] of one.matchAll(/ (?:aria-labelledby|aria-describedby)="([^"]+)"/g)) for (const id of value.split(" ")) assert.ok(one.includes(`id="${id}"`), `${b.id}, ${s.name}: nothing has the id ${id}`);
    assert.doesNotMatch(one, /undefined|NaN|\[object/, `${b.id}, ${s.name}`);
  }
});
test("blocks: styles stay inside, and nothing is hardcoded", () => {
  for (const b of blocks) {
    const own = b.css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/@keyframes[^{]+\{(?:[^{}]*\{[^{}]*\})*\s*\}/g, "");
    for (const [, selector] of own.matchAll(/(?:^|[{}])\s*([^{}@]+?)\s*\{/g)) for (const part of selector.split(/,(?![^(]*\))/)) assert.match(part.trim(), new RegExp(`\\.bk-${b.id}`), `${b.id}: ${part}`);
    assert.doesNotMatch(b.css, /text-transform: *uppercase|border-left: *[2-9]|\bInter\b|backdrop-filter|@font-face/, b.id);
    for (const [name] of b.css.matchAll(/@keyframes ([\w-]+)/g)) assert.match(name, /bk-/, b.id);
    assert.doesNotMatch(b.tsx, /https?:\/\/(?!example\.com)|localStorage|\bfetch\(|dangerouslySetInnerHTML|process\.env|\beval\(/, b.id);
    // Letting go of a file that was just downloaded is the one thing that may wait without being stopped.
    if (/setInterval|setTimeout(?!\(\(\) => URL)|addEventListener|Observer\(/.test(b.tsx)) assert.match(b.tsx, /clearInterval|clearTimeout|removeEventListener|disconnect/, `${b.id} doesn't clean up`);
  }
});
test("blocks: sums are right to the cent", () => {
  const { cartTotals } = load("cart-summary"), item = (price: number, quantity: number) => ({ id: "a", name: "A", price, quantity });
  const t = cartTotals([item(10, 1), item(20, 1)]); assert.equal(t.total, 30); // 0.1 + 0.2
  const all = cartTotals([item(2800, 2), item(6450, 1)], { discount: { name: "Sale", percent: 10 }, shipping: 650, freeShippingFrom: 12000 }); assert.deepEqual([all.subtotal, all.off ?? all.discount, all.shipping, all.total], [12050, 1205, 650, 11495]);
  const { money } = load("block-kit"); assert.equal(money(6450, "USD"), "$64.50"); assert.equal(money(2800, "USD"), "$28"); assert.match(money(2800, "JPY"), /2,800/);
});
test("blocks: a chat never lets a model put code or bad links on the page", () => {
  const b = findBlock("chat-messages")!, out = html(b, { messages: [{ id: "1", from: "assistant", text: "<img src=x onerror=alert(1)> [here](javascript:alert(1)) [ok](https://example.com) [data](data:text/html,x)" }] });
  assert.doesNotMatch(out, /<img/); assert.doesNotMatch(out, /href="(javascript|data)/); assert.match(out, /href="https:\/\/example\.com"/);
});
test("blocks: optional marketing is off to begin with, and terms aren't ticked", () => {
  const groups = findBlock("notification-preferences")!.demo.groups as { items: { id: string; email?: boolean }[] }[]; assert.equal(groups.flatMap((g) => g.items).find((i) => i.id === "offers")!.email, false);
  assert.doesNotMatch(html(findBlock("registration-form")!), /checked/);
});
test("blocks: answers the five requests from the brief, and knows when none fits", () => {
  for (const [request, id] of [["Add a responsive login form to my application.", "login-form"], ["Create a pricing section using BlueKit blocks.", "pricing-comparison"], ["Add a newsletter subscription matching my brand colours.", "newsletter-subscription"], ["Build a floral signup section using BlueKit Bloom.", "bloom-newsletter"], ["Add a functional shopping cart summary.", "cart-summary"], ["Let people reset their password", "forgot-password"], ["notification settings", "notification-preferences"], ["show our products", "product-card"]]) { const r = recommendBlocks({ request }); assert.deepEqual(r.blocks.map((b) => b.id), [id], request); assert.match(r.blocks[0].install.shadcn, new RegExp(`/r/${id}\\.json`)); assert.ok(r.blocks[0].youProvide!.length); }
  const page = recommendBlocks({ request: "Build a landing page for my invoicing app with pricing", alreadyHas: ["footer"] }); assert.ok(page.blocks.some((b) => b.id === "pricing-comparison") && !page.blocks.some((b) => b.id === "footer"));
  for (const request of ["Build a 3D map", "write me a poem"]) assert.equal(recommendBlocks({ request }).verdict, "no block fits", request);
  assert.ok(!recommendBlocks({ request: "a newsletter for women" }).blocks.some((b) => b.id === "bloom-newsletter"));
  assert.throws(() => recommendBlocks({ request: " " }), /Say what/); assert.throws(() => searchBlocks({ category: "nope" }), /no category/); assert.equal(searchBlocks({}).length, 32);
});
test("blocks: an agent gets one block, its settings, and only the files it's missing", () => {
  const b = findBlock("Login form")!, all = blockBrief(b, { values: { primary: "#1F4D3A", title: "Hello again" } }), less = blockBrief(b, { language: "js", have: ["block-kit", "solid-button.tsx"] });
  assert.match(all, /primary="#1F4D3A"/); assert.match(all, /title="Hello again"/); assert.match(all, /What your code has to do/); assert.match(all, /--- components\/bluekit\/block-kit\.css/);
  assert.doesNotMatch(less, /--- components\/bluekit\/(block-kit|solid-button)\./); assert.match(less, /--- components\/bluekit\/login-form\.jsx/); assert.ok(less.length < all.length);
  assert.throws(() => blockBrief(b, { values: { colour: "red" } }), /no option called colour/);
  assert.ok(Object.keys(blockShared).includes("block-kit")); assert.ok(readFileSync(join(root, "registry/blocks.ts"), "utf8").length);
});
