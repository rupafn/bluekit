import { test } from "node:test";
import assert from "node:assert/strict";
import { auditUi, principleById, RULES, suggestImprovements } from "../src/intelligence/design/index.ts";
import { kinds } from "../src/catalog.ts";

const page = (jsx: string, before = "") => `${before}\nexport function Page({ items, open, ...props }) {\n  return (<main>${jsx}</main>);\n}`;
const run = (source: string, extra: { path?: string; css?: string; tokens?: Record<string, string> } = {}) =>
  auditUi({ files: [{ path: extra.path ?? "Page.tsx", content: source }, ...(extra.css ? [{ path: "app.css", content: extra.css }] : [])], tokens: extra.tokens });
const icon = `import { Trash } from "lucide-react";`;

/** [what it shows, the code, the rule and category it should give, or null for nothing at all] */
const CASES: [string, string, [rule: string, category: string] | null, { css?: string; tokens?: Record<string, string> }?][] = [
  ["a button with only an icon has no name", page(`<button type="button"><Trash /></button>`, icon), ["button-name", "confirmed"]],
  ["a button with an icon and an aria-label is fine", page(`<button type="button" aria-label="Delete photo"><Trash /></button>`, icon), null],
  ["a button with text we can't see yet is left alone", page(`<button type="button">{props.label}</button>`), null],
  ["a component inside a button may add text, so it's left alone", page(`<button type="button"><Label /></button>`), null],
  ["a button with visually hidden text is fine", page(`<button type="button"><svg aria-hidden="true" /><span className="sr-only">Close</span></button>`), null],
  ["{...props} may hold a name, so it's left alone", page(`<button type="button" {...props}><Trash /></button>`, icon), null],
  ["a link with only a picture and no alt has no name", page(`<a href="/"><svg /></a>`), ["link-name", "confirmed"]],
  ["a link whose picture has alt text is fine", page(`<a href="/"><img src="/l.png" alt="Home" /></a>`), null],
  ["a field with no label", page(`<input name="city" />`), ["form-label", "confirmed"]],
  ["a field with only a placeholder", page(`<input name="city" placeholder="City" />`), ["placeholder-only-label", "confirmed"]],
  ["a label that points to the field", page(`<label htmlFor="c">City</label><input id="c" placeholder="Singapore" />`), null],
  ["a label around the field", page(`<label>City <input /></label>`), null],
  ["a label made from useId", page(`<label htmlFor={id}>City</label><input id={id} />`), null],
  ["a hidden field needs no label", page(`<input type="hidden" name="token" value="x" />`), null],
  ["a field with an id and no label in this file is for a person to check", page(`<input id="city" />`), ["form-label", "manual"]],
  ["an image with no alt", page(`<img src="/a.png" />`), ["image-alt", "confirmed"]],
  ["an empty alt is right for decoration", page(`<img src="/a.png" alt="" />`), null],
  ["a positive tabIndex", page(`<a href="/x" tabIndex={3}>Skip</a>`), ["positive-tabindex", "confirmed"]],
  ["tabIndex 0 and -1 are fine", page(`<div tabIndex={-1}>A</div><section tabIndex={0} aria-label="Orders">B</section>`), null],
  ["a clickable div", page(`<div onClick={() => open()}>Open</div>`), ["click-without-keyboard", "confirmed"]],
  ["a clickable div with a role, focus and keys is fine", page(`<div role="button" tabIndex={0} onClick={go} onKeyDown={keys}>Open</div>`), null],
  ["stopping a click isn't an action", page(`<div onClick={(e) => e.stopPropagation()}>Text</div>`), null],
  ["options in a list box get their keys from the field", page(`<ul role="listbox" aria-label="Cities"><li role="option" aria-selected={false} onClick={pick}>Bedok</li></ul>`), null],
  ["a clickable card with a link inside is only a concern", page(`<div onClick={go}><a href="/x">Pottery</a></div>`), ["click-without-keyboard", "usability"]],
  ["headings that skip a level", page(`<h1>Orders</h1><h3>Recent</h3>`), ["heading-order", "usability"]],
  ["headings in order", page(`<h1>Orders</h1><h2>Recent</h2><h3>May</h3><h2>Older</h2>`), null],
  ["headings in two branches never meet", page(`{open ? <h1>Orders</h1> : <h3>Closed</h3>}`), null],
  ["an empty heading", page(`<h2></h2>`), ["empty-heading", "confirmed"]],
  ["a button in a form that also has a click action", page(`<form><button onClick={clear}>Clear</button></form>`), ["button-type-in-form", "usability"]],
  ["the one button that sends the form is fine without a type", page(`<form><button>Send</button></form>`), null],
  ["a button inside a link", page(`<a href="/x"><button type="button">Open</button></a>`), ["nested-interactive", "confirmed"]],
  ["a link that says it's a button", page(`<a href="/x" role="button">Open</a>`), ["conflicting-semantics", "confirmed"]],
  ["hidden from screen readers but still reachable", page(`<button type="button" aria-hidden="true">Open</button>`), ["conflicting-semantics", "confirmed"]],
  ["the same id twice", page(`<p id="note">A</p><p id="note">B</p>`), ["duplicate-id", "confirmed"]],
  ["the same id in two branches", page(`{open ? <p id="note">A</p> : <p id="note">B</p>}`), null],
  ["one id for every item in a list", page(`{items.map((i) => <p key={i} id="row">{i}</p>)}`), ["duplicate-id", "confirmed"]],
  ["a very small button is for a person to check", page(`<button type="button" aria-label="Close" className="w-4 h-4">x</button>`), ["target-size", "manual"]],
  ["padding makes the target larger, so we don't guess", page(`<button type="button" aria-label="Close" className="w-4 h-4 p-3">x</button>`), null],
  ["grey text on a known white background", page(`<div style={{ backgroundColor: "#ffffff" }}><p style={{ color: "#aaaaaa" }}>Total</p></div>`), ["text-contrast", "confirmed"]],
  ["dark text on white is fine", page(`<div className="bg-white"><p className="text-gray-700">Total</p></div>`), null],
  ["contrast from CSS variables", page(`<div className="box"><p className="muted">Total</p></div>`), ["text-contrast", "confirmed"], { css: `:root { --paper: #fff; --soft: #bbb; } .box { background-color: var(--paper); } .muted { color: var(--soft); }` }],
  ["a variable we don't know isn't guessed", page(`<div className="bg-white"><p style={{ color: "var(--nope)" }}>Total</p></div>`), null],
  ["classes chosen while running aren't guessed", page(`<div className={cn("p-4", open ? "bg-black" : "bg-white")}><p className="text-white">Total</p></div>`), null],
  ["text over a gradient isn't guessed", page(`<div className="bg-gradient-to-r from-black to-white"><p className="text-gray-400">Total</p></div>`), null],
  ["pale grey with no known background is for a person to check", page(`<p className="text-gray-400">Total</p>`), ["text-contrast", "manual"]],
  ["large text needs less contrast", page(`<div style={{ background: "#fff" }}><p style={{ color: "#888888", fontSize: 32 }}>Total</p></div>`), null],
  ["two main buttons side by side", page(`<div><button type="button" className="bg-blue-600 text-white">Save</button><button type="button" className="bg-blue-600 text-white">Cancel</button></div>`), ["competing-primary-actions", "usability"]],
  ["one main button and one quiet one", page(`<div><button type="button" className="bg-blue-600 text-white">Save</button><button type="button" className="border">Cancel</button></div>`), null],
  ["main buttons in different branches never meet", page(`<div>{open ? <button type="button" className="bg-blue-600 text-white">Save</button> : <button type="button" className="bg-blue-600 text-white">Edit</button>}</div>`), null],
  ["a colour that already has a token", page(`<p style={{ color: "#5b5b66" }}>Saved</p>`), ["token-mismatch", "visual"], { tokens: { "--soft": "#5B5B66" } }],
  ["a box inside a box is a suggestion about looks", page(`<div className="rounded-lg border p-6"><div className="rounded-lg border p-4">Totals</div></div>`), ["container-nesting", "visual"]],
  ["one gradient is a choice, not a problem", page(`<div className="bg-gradient-to-r from-purple-500 to-blue-500">Sale</div>`), null],
];
for (const [name, source, expected, extra] of CASES) test(`audit: ${name}`, () => {
  const { findings, unread } = run(source, extra);
  assert.deepEqual(unread, []);
  const got = findings.map((f) => `${f.rule}, ${f.category}`);
  assert.deepEqual(got, expected ? [expected.join(", ")] : [], JSON.stringify(findings.map((f) => f.issue)));
});

test("audit: an action that waits and shows nothing, and one that does", () => {
  const bad = `export function Save() { async function save() { await fetch("/api"); } return <button type="button" onClick={save}>Save</button>; }`;
  const good = `export function Save() { const [saving, setSaving] = useState(false); async function save() { setSaving(true); await fetch("/api"); } return <button type="button" onClick={save}>{saving ? "Saving" : "Save"}</button>; }`;
  assert.deepEqual(run(bad).findings.map((f) => f.rule), ["missing-feedback"]);
  assert.deepEqual(run(good).findings, []);
});
test("audit: reads JSX, TSX, JavaScript with types off, and a bare piece of JSX", () => {
  for (const [path, source] of [["a.jsx", `export const A = () => <img src="a" />;`], ["a.tsx", `export const A = <T,>({ x }: { x: T }) => <img src={x as string} />;`], ["a.js", `export default () => <img src="a" />;`], ["b.tsx", `<img src="a" />`]])
    assert.equal(run(source, { path }).findings[0]?.rule, "image-alt", path);
});
test("audit: code that can't be read is reported and nothing is made up", () => {
  const result = run(`export const A = () => <div`);
  assert.equal(result.findings.length, 0);
  assert.match(result.unread[0].reason, /couldn't be read/);
  assert.match(result.summary, /nothing was checked/);
  assert.throws(() => auditUi({ files: [] }), /at least one file/);
  assert.throws(() => auditUi({ files: Array.from({ length: 61 }, (_, i) => ({ path: `${i}.tsx`, content: "" })) }), /up to 60/);
});
test("audit: submitted code is never run", () => {
  (globalThis as any).ran = false;
  run(`globalThis.ran = true; process.exit(1); export const A = () => <p>{(() => { globalThis.ran = true; })()}</p>;`);
  assert.equal((globalThis as any).ran, false);
});
test("audit: every finding has what it needs, and the line is right", () => {
  const { findings } = run(page(`<img src="/a.png" />\n<input placeholder="City" />\n<div onClick={go}>Open</div>`));
  assert.equal(findings.length, 3);
  for (const f of findings) {
    for (const key of ["id", "rule", "category", "issue", "severity", "confidence", "evidence", "file", "line", "column", "principle", "explanation", "recommendation", "reference"] as const) assert.ok(f[key], `${f.rule} ${key}`);
    assert.ok(f.before && f.after && f.before !== f.after);
  }
  assert.equal(findings.find((f) => f.rule === "placeholder-only-label")!.line, 4);
  assert.deepEqual(findings.map((f) => f.id), ["F1", "F2", "F3"]);
});
test("audit: taste is never reported as an accessibility problem", () => {
  for (const [id, rule] of Object.entries(RULES)) {
    assert.ok(principleById(rule.principle), id);
    if (rule.category === "visual") assert.doesNotMatch(rule.reference.title, /WCAG|ARIA/, id);
  }
  const visual = run(page(`<div className="rounded-lg border p-6"><div className="rounded-lg border p-4">A</div></div>`)).findings[0];
  assert.equal(visual.severity, "low");
});
test("audit: the suggested fix passes the same check", () => {
  for (const jsx of [`<img src="/a.png" />`, `<input placeholder="City" />`, `<div onClick={go}>Open</div>`, `<button type="button"><Trash /></button>`, `<a href="/x" tabIndex={3}>Go</a>`]) {
    const first = run(page(jsx, icon)).findings[0];
    assert.deepEqual(run(page(first.after!, icon)).findings.map((f) => f.rule), [], first.after);
  }
});
test("audit: says what it couldn't check, and that the page wasn't opened", () => {
  const { limits } = run(page(`<p className={x}>A</p><Card />`));
  assert.match(limits[0], /page wasn't opened/);
  assert.match(limits.join(" "), /while the app runs/);
  assert.match(limits.join(" "), /other files/);
});

test("improve: a good page gets no invented problems, and its strengths are named", () => {
  const good = page(`<h1>Your bookings</h1><form onSubmit={props.onSubmit}><label htmlFor="q">Class</label><input id="q" /><button type="submit">Find</button></form><h2>Upcoming</h2><img src="/p.jpg" alt="The studio" />`);
  const plan = suggestImprovements({ files: [{ path: "Page.tsx", content: good }] });
  assert.deepEqual([plan.recommendations, plan.replacements], [[], []]);
  assert.match(plan.summary, /Nothing in the code needs changing/);
  assert.ok(plan.strengths.length >= 3);
});
test("improve: people who are blocked come first and polish comes last", () => {
  const plan = suggestImprovements({ files: [{ path: "Page.tsx", content: page(`<div className="rounded-lg border p-6"><div className="rounded-lg border p-4"><img src="/a" /></div></div><div><button type="button" className="bg-blue-600 text-white">A</button><button type="button" className="bg-blue-600 text-white">B</button></div>`) }] });
  assert.deepEqual(plan.recommendations.map((r) => r.rule), ["image-alt", "competing-primary-actions", "container-nesting"]);
  assert.match(plan.recommendations[2].kind, /Optional/);
  assert.ok(plan.keep.length && plan.steps.length && plan.recommendations.every((r) => r.benefit && r.effort && r.risk));
  assert.ok(plan.replacements.every((r) => r.component in kinds && r.optional));
});
