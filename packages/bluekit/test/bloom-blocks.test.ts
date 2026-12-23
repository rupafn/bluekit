import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { transform } from "sucrase";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { blockBrief, blockSummary } from "../src/block-brief.ts";
import { blockFiles, blocks, findBlock } from "../src/blocks.ts";
import { recommendBlocks, searchBlocks } from "../src/intelligence/blocks/index.ts";
import { findPalette, paletteCss, palettes, paletteTokens } from "../src/intelligence/bloom/palettes.ts";

const root = fileURLToPath(new URL("../../../", import.meta.url)), bloom = blocks.filter((b) => b.collection === "bloom");
const folder = mkdtempSync(join(root, "node_modules/.cache-bloom-blocks-")), require = createRequire(import.meta.url);
process.on("exit", () => rmSync(folder, { recursive: true, force: true }));
writeFileSync(join(folder, "package.json"), `{"type":"commonjs"}`);
for (const b of bloom) for (const f of blockFiles(b)) if (f.path.endsWith(".tsx")) writeFileSync(join(folder, f.path.split("/").pop()!.replace("tsx", "js")), transform(f.content.replace(/import "[^"]+\.css";/g, ""), { transforms: ["typescript", "jsx", "imports"], jsxRuntime: "automatic", production: true }).code);
const load = (id: string) => require(join(folder, `${id}.js`)), nothing = () => {};
const html = (id: string, more: object = {}) => { const b = findBlock(id)!; return renderToString(createElement(load(id)[b.name], { ...b.demo, ...Object.fromEntries(b.props.filter((p) => /^on[A-Z]/.test(p.name) && p.required).map((p) => [p.name, nothing])), ...more })); };

const light = (hex: string) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a: string, b: string) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

test("palettes: eight, with the colours they were asked to begin with, readable in light and dark", () => {
  const WANTED = { rosewater: "CD9FCC FAE8EB 0A014F", matcha: "A8B89A F6F5EB 344E41", lavender: "C4B5FD F5F0FF 493267", buttercream: "F5D880 FFF9E8 694C36", porcelain: "A9C4E8 F5F8FC 243B64", cherry: "E98B99 FFF1F2 861C36", mocha: "BEA18E F5EEE8 51372C", midnight: "B89ACD 191329 F6EAF5" };
  assert.deepEqual(palettes.map((p) => p.id), Object.keys(WANTED));
  for (const p of palettes) {
    const made = p[p.made]; assert.equal([p.brand, made.paper, made.ink].map((c) => c.slice(1)).join(" "), WANTED[p.id as keyof typeof WANTED], p.id);
    for (const mode of ["light", "dark"] as const) { const t = p[mode]; for (const [a, b, least] of [["ink", "paper", 7], ["ink", "surface", 7], ["ink", "wash", 4.5], ["primary", "paper", 4.5], ["primary", "surface", 4.5], ["stem", "paper", 3]] as const) assert.ok(contrast(t[a], t[b]) >= least, `${p.id} ${mode}: ${a} on ${b} is ${contrast(t[a], t[b]).toFixed(2)}`); }
    assert.match(JSON.stringify(paletteTokens(p)), /"\$type":"color"/);
  }
  assert.equal(findPalette("Midnight Bloom")!.id, "midnight"); assert.equal(findPalette("nope"), undefined);
});
test("palettes: the CSS that people install has the same colours", () => {
  const css = readFileSync(join(root, "registry/blocks/bloom-block.css"), "utf8"); for (const p of palettes) assert.ok(css.includes(paletteCss(p)), `${p.id}. Run node scripts/palettes.ts.`);
  const type = readFileSync(join(root, "registry/blocks/bloom-block.tsx"), "utf8"); for (const p of palettes) assert.ok(type.includes(`"${p.id}"`), p.id);
});
test("bloom blocks: thirteen, and each says what's drawn and by whom", () => {
  assert.equal(bloom.length, 13);
  for (const b of bloom) {
    assert.match(b.art!, /drawn by hand by the maker of BlueKit/, b.id); assert.ok(b.props.some((p) => p.name === "palette" && p.type.includes("matcha")) && b.props.filter((p) => p.name === "motion").length === 1, b.id);
    const text = JSON.stringify([b.about, b.uses, b.tips, b.principles, b.load]); assert.doesNotMatch(text, /\b(proven|scientifically|boosts?|reduces? stress|happier|more productive)\b/i, b.id);
    assert.doesNotMatch(b.tsx + b.css, /\p{Extended_Pictographic}/u, `${b.id} has an emoji`);
  }
});
test("bloom blocks: each brings only the drawings it uses", () => {
  for (const b of bloom) { const plants = b.shared.filter((s) => s.startsWith("plant-")); assert.ok(plants.length <= 5, `${b.id} brings ${plants.length}`); assert.ok(!b.shared.includes("bloom-plants"), `${b.id} brings every plant`); for (const s of plants) assert.ok(blockFiles(b).some((f) => f.content.includes(`"./${s}"`)), `${b.id}: nothing uses ${s}`); }
});
test("bloom blocks: all of it still works with no drawings", () => {
  for (const b of bloom) {
    const plain = html(b.id, { decoration: "none" }), drawn = html(b.id); assert.ok(plain.length < drawn.length, b.id); assert.doesNotMatch(plain, /viewBox="-\d+ -500/, b.id);
    const words = (h: string) => h.replace(/<style.*?<\/style>|<svg.*?<\/svg>|<[^>]+>/gs, " ").replace(/\s+/g, " ").trim(); if (b.id !== "bloom-invitation") assert.ok(words(plain).length >= words(drawn).length * 0.92, `${b.id} loses words`);
  }
});
test("garden: a task goes from seed to flower, and what it says never scolds", () => {
  const { growthOf, gardenWords } = load("bloom-task-garden"), t = (state: string, progress = 0) => ({ id: "a", text: "A", state, progress });
  const stages = [t("seed"), t("growing"), t("growing", 50), t("resting", 50), t("growing", 99), t("bloom", 100)].map((x) => growthOf(x) as number); assert.equal(stages[0], 0); assert.equal(stages[1], 0.2); assert.equal(stages[2], stages[3]); assert.ok(stages[4] < 0.75); assert.equal(stages[5], 1);
  const lines: [object[], RegExp][] = [[[], /Plant something/], [[t("seed")], /One small thing/], [[t("growing")], /Your garden is growing/], [[t("growing", 25)], /a little progress/], [[t("bloom"), t("seed")], /One flower bloomed/], [[t("bloom"), t("bloom"), t("bloom"), t("seed")], /Three flowers bloomed/], [[t("bloom")], /Everything is in flower/]];
  for (const [tasks, line] of lines) assert.match(gardenWords(tasks).line, line);
  for (const b of bloom) assert.doesNotMatch(b.tsx.replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, ""), /streak|you missed|overdue|don't give up|wilted|withered/i, b.id);
});
test("timer: shows the time that's really left", () => {
  const { clock } = load("bloom-focus-timer"); for (const [ms, text] of [[1_500_000, "25:00"], [1_499_999, "25:00"], [1_499_000, "24:59"], [1000, "0:01"], [1, "0:01"], [0, "0:00"], [-50, "0:00"], [5_400_000, "1:30:00"]] as const) assert.equal(clock(ms), text, String(ms));
  const code = findBlock("bloom-focus-timer")!.tsx; assert.match(code, /end\.current - Date\.now\(\)/); assert.match(code, /visibilitychange/); assert.match(html("bloom-focus-timer"), /25:00/);
});
test("habits: weeks begin where they should, across a new year", () => {
  const { weekOf } = load("bloom-habit-tracker"); assert.deepEqual(weekOf("2027-01-01", 1), ["2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03"]); assert.equal(weekOf("2027-01-03", 0)[0], "2027-01-03"); assert.equal(weekOf("2027-01-03", 1)[0], "2026-12-28"); assert.equal(weekOf("2027-01-01", 6)[0], "2026-12-26");
});
test("reading: only takes pages that are in the book", () => {
  const { readPage } = load("bloom-reading-progress"); assert.deepEqual(readPage(" 128 ", 209), { page: 128 }); assert.deepEqual(readPage("0", 209), { page: 0 }); assert.deepEqual(readPage("209", 209), { page: 209 });
  for (const bad of ["", "210", "-3", "12.5", "ten", "1e2"]) assert.ok("error" in readPage(bad, 209), bad);
  assert.match(html("bloom-reading-progress", { defaultRecord: { page: 208, status: "reading" } }), />99(<!-- -->)?%/); assert.doesNotMatch(html("bloom-reading-progress", { defaultRecord: { page: 5, status: "reading" }, pages: 0 }), /NaN|Infinity/);
});
test("journal: one question a day, and nothing is kept unless it's asked for", () => {
  const { promptOf } = load("bloom-gratitude-journal"); assert.equal(promptOf(["a", "b"], "2027-01-01"), promptOf(["a", "b"], "2027-01-01")); assert.notEqual(promptOf(["a", "b"], "2027-01-01"), promptOf(["a", "b"], "2027-01-02")); assert.equal(promptOf([], "2027-01-01"), "");
  const kit = readFileSync(join(root, "registry/blocks/bloom-block.tsx"), "utf8"); assert.match(kit, /if \(!saveAs/); assert.equal(findBlock("bloom-gratitude-journal")!.demo.saveAs, undefined); assert.ok(findBlock("bloom-gratitude-journal")!.needs!.some((n) => /anyone who uses it can read/.test(n)));
});
test("invitation: the calendar file is one that calendars accept", () => {
  const { calendarFile } = load("bloom-invitation"), stamp = new Date("2026-12-24T10:00:00.123Z"), file = (e: object) => calendarFile({ name: "Party", date: "2027-05-15", ...e }, stamp) as string;
  const full = file({ name: "Hana, Tomás; and you", time: "15:00", ends: "23:00", place: "Quinta", address: "Rua 8,\nPonte", about: "Dress for grass.\nBring a coat, please, because the evening in the orchard gets colder than anyone expects in May." });
  assert.match(full, /DTSTART:20270515T150000\r\nDTEND:20270515T230000/); assert.match(full, /SUMMARY:Hana\\, Tomás\\; and you/); assert.match(full, /DTSTAMP:20261224T100000Z/); assert.ok(full.endsWith("END:VCALENDAR\r\n")); for (const line of full.split("\r\n")) assert.ok(Buffer.byteLength(line) <= 75, line);
  assert.match(full.replaceAll("\r\n ", ""), /Dress for grass\.\\nBring a coat\\, please/);
  assert.match(file({ time: "22:00", ends: "02:00" }), /DTEND:20270516T020000/); assert.match(file({ time: "23:30" }), /DTEND:20270516T013000/); assert.match(file({}), /DTSTART;VALUE=DATE:20270515\r\nDTEND;VALUE=DATE:20270516/); assert.match(file({ date: "2027-12-31", time: "22:00", ends: "03:00" }), /DTEND:20280101T030000/);
});
test("invitation: everything can be read without opening an envelope", () => {
  assert.match(html("bloom-invitation"), /Read it without the envelope/); const flat = html("bloom-invitation", { envelope: false }); for (const words of ["Hana and Tomás", "Saturday", "May 2027", "Quinta da Ribeira", "Dress for grass"]) assert.ok(flat.includes(words), words);
});
test("bloom blocks: agents get the right one for what people ask", () => {
  const ask = (request: string) => recommendBlocks({ request }), ids = (request: string) => ask(request).blocks.map((b) => b.id);
  assert.deepEqual(ids("Build a feminine developer portfolio using BlueKit Bloom.").slice(0, 2), ["bloom-developer-intro", "bloom-project-showcase"]);
  for (const [request, id] of [["Create a floral personal newsletter subscription.", "bloom-newsletter"], ["Build a daily task tracker where flowers bloom when I complete tasks.", "bloom-task-garden"], ["Create an elegant botanical wedding invitation.", "bloom-invitation"], ["Add a soft editorial project gallery to my portfolio.", "bloom-project-showcase"], ["habit tracker", "bloom-habit-tracker"], ["floral contact form", "bloom-contact-form"], ["Add a contact form", "contact-form"], ["Add a todo list", "daily-task-list"], ["a newsletter for women", "newsletter-subscription"]]) assert.deepEqual(ids(request), [id], request);
  const timer = ask("Add a matcha-themed Pomodoro timer.").blocks[0]; assert.equal(timer.id, "bloom-focus-timer"); assert.deepEqual("settings" in timer && timer.settings, { palette: "matcha" });
  const keep = ask("Use Bloom components but preserve my existing brand colours."); assert.match(keep.verdict, /which section/); assert.match(String(keep.look), /--bloom-paper/); assert.match(ask("Add a Bloom habit tracker but keep our brand colours").blocks.length ? JSON.stringify(ask("Add a Bloom habit tracker but keep our brand colours")) : "", /Leave palette out/);
  assert.equal(searchBlocks({ collection: "bloom" }).length, 13); assert.equal(searchBlocks({ collection: "plain" }).length, 19);
});
test("bloom blocks: an agent gets files, drawings, colours and what to connect", () => {
  const b = findBlock("bloom-focus-timer")!, text = blockBrief(b, { values: { palette: "matcha" } }); for (const part of [/palette="matcha"/, /--- components\/bluekit\/bloom-block\.css/, /--- components\/bluekit\/bloom-flower\.tsx/, /Drawings: .*by hand/, /Colours: palette can be/, /With less motion/, /What your code has to do/]) assert.match(text, part);
  assert.equal((blockSummary(b) as { collection?: string }).collection, "bloom"); assert.throws(() => blockBrief(b, { values: { colour: "x" } }), /no option/);
  assert.equal(findBlock("floral-newsletter")!.id, "bloom-newsletter"); // Its name until version 0.1.2.
});
