import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { analyzeStructure, checkFresh, detectIssues, makeBaseline, previewPlan, readProject, selectChanges, suggestPlan, validatePlan } from "../src/intelligence/architecture/index.ts";
import type { Plan, ProjectManifest } from "../src/intelligence/architecture/types.ts";
import { isSecret, readWorkspace, readForAudit, workspaceOptions } from "../src/workspace.ts";

const project = (files: Record<string, string>): ProjectManifest => ({ files: Object.entries(files).map(([path, content]) => ({ path, content })) });
const pkg = (deps: object, more: object = {}) => JSON.stringify({ name: "x", dependencies: deps, ...more });
const view = (name: string, body = "", imports = "") => `${imports}\nexport function ${name}() { ${body} return <p>${name}</p>; }\n`;
const types = (m: ProjectManifest) => detectIssues(m, { limit: 100 }).issues.map((i) => i.type);
/** Does what the coding agent would do with a plan. */
function apply(m: ProjectManifest, plan: Plan): ProjectManifest {
  const moves = new Map(plan.changes.flatMap((c) => [{ from: c.from, to: c.to }, ...c.alongside]).map((x) => [x.from, x.to]));
  return { files: m.files.map((f) => {
    let content = f.content ?? "";
    for (const u of plan.importUpdates.filter((u) => u.file === f.path)) { const lines = content.split("\n"); lines[u.line - 1] = lines[u.line - 1].replace(`"${u.from}"`, `"${u.to}"`); content = lines.join("\n"); }
    return { path: moves.get(f.path) ?? f.path, content };
  }) };
}

const tsconfig = `{ // a comment\n "compilerOptions": { "baseUrl": ".", "paths": { "@/*": ["./src/*"], }, } }`;
const messy = (): ProjectManifest => project({
  "package.json": pkg({ react: "19", vite: "7" }, { scripts: { build: "vite build", test: "vitest" } }), "tsconfig.json": tsconfig,
  "src/main.tsx": `import { App } from "./App";\nimport "./index.css";`, "src/index.css": ":root { --ink: #111; }",
  "src/App.tsx": view("App", "", `import { Dashboard } from "@/pages/Dashboard";`),
  "src/PriceTag.tsx": view("PriceTag", "", `import "./PriceTag.css";\nimport { money } from "./lib/money";`), "src/PriceTag.css": ".a { color: red; }", "src/PriceTag.test.tsx": `import { PriceTag } from "./PriceTag";\ntest("x", () => PriceTag);`,
  "src/pages/Dashboard.tsx": view("Dashboard", "", `import { PriceTag } from "../PriceTag";\nimport { Card } from "@/components/Card";\nimport { Panel } from "@/components/Panel";\nimport { user_menu } from "@/components/user-menu";`),
  "src/components/Card.tsx": view("Card", "", `import { PriceTag } from "@/PriceTag";`), "src/components/Panel.tsx": view("Panel"), "src/components/SideBar.tsx": view("SideBar", "", `import { Panel } from "./Panel";`), "src/components/TopBar.tsx": view("TopBar", "", `import { SideBar } from "./SideBar";`),
  "src/components/user-menu.tsx": view("UserMenu") + "export const user_menu = UserMenu;",
  "src/lib/money.ts": "export const money = (n: number) => `$${n}`;",
});
const clean = (): ProjectManifest => project({
  "package.json": pkg({ next: "16", react: "19" }), "tsconfig.json": `{"compilerOptions":{"paths":{"@/*":["./*"]}}}`,
  "app/layout.tsx": `export default function Layout({ children }) { return <html><body>{children}</body></html>; }`, "app/page.tsx": `import { BookingList } from "@/features/bookings";\nexport default function Page() { return <BookingList />; }`,
  "app/account/page.tsx": `import { ProfileForm } from "@/features/account";\nexport default function Page() { return <ProfileForm />; }`,
  "features/bookings/index.ts": `export { BookingList } from "./BookingList";`, "features/bookings/BookingList.tsx": view("BookingList", "", `import { DataTable } from "@/components/DataTable";\nimport { BookingRow } from "./BookingRow";`), "features/bookings/BookingRow.tsx": view("BookingRow"),
  "features/account/index.ts": `export { ProfileForm } from "./ProfileForm";`, "features/account/ProfileForm.tsx": view("ProfileForm", "", `import { TextField } from "@/components/TextField";\nimport { DataTable } from "@/components/DataTable";`),
  "components/DataTable.tsx": view("DataTable"), "components/TextField.tsx": view("TextField", "", `import { FieldNote } from "./FieldNote";`), "components/FieldNote.tsx": view("FieldNote"),
});

test("structure: React, Vite and both Next.js routers are recognised", () => {
  const id = (files: Record<string, string>) => analyzeStructure(project(files)).framework.id;
  assert.equal(id({ "package.json": pkg({ react: "19" }), "src/App.jsx": view("App") }), "react");
  assert.equal(id({ "package.json": pkg({ react: "19", vite: "7" }), "src/App.tsx": view("App") }), "vite");
  assert.equal(id({ "package.json": pkg({ next: "16" }), "src/app/page.tsx": view("Page") }), "next-app");
  assert.equal(id({ "package.json": pkg({ next: "16" }), "pages/index.js": view("Home") }), "next-pages");
  assert.equal(id({ "package.json": pkg({ next: "16" }), "pages/old.js": view("Old"), "app/page.js": view("Page") }), "next-both");
  assert.equal(analyzeStructure(project({ "package.json": pkg({ react: "19" }), "src/App.jsx": view("App") })).framework.language, "JavaScript");
  assert.throws(() => analyzeStructure(project({ "README.md": "hi" })), /No JavaScript/);
});
test("structure: the pattern is recognised", () => {
  const id = (m: ProjectManifest) => analyzeStructure(m).architecture.id;
  assert.equal(id(clean()), "feature-based");
  assert.equal(id(messy()), "layer-based");
  assert.equal(id(project({ "package.json": pkg({ react: "19" }), "src/App.jsx": view("App") })), "flat");
  assert.equal(id(project({ "package.json": pkg({ next: "16" }), "app/page.tsx": view("P"), "app/a/page.tsx": view("P"), "app/a/Chart.tsx": view("Chart"), "app/a/Filter.tsx": view("Filter"), "app/b/Hero.tsx": view("Hero"), "app/b/page.tsx": view("P") })), "route-colocation");
  assert.equal(id(project({ "package.json": pkg({}, { workspaces: ["packages/*"] }), "packages/ui/package.json": `{"name":"@x/ui"}`, "packages/ui/src/Button.tsx": view("Button"), "packages/web/package.json": `{"name":"web"}`, "packages/web/src/App.tsx": view("App") })), "package-based");
});
test("structure: aliases, index files, .js endings and workspace packages resolve", () => {
  const p = readProject(project({
    "package.json": pkg({ react: "19" }), "tsconfig.json": `{"extends":"./tsconfig.base.json"}`, "tsconfig.base.json": tsconfig,
    "src/a.ts": `import "@/lib"; import { b } from "./b.js"; import x from "@x/ui"; import y from "@/nope"; import z from "react"; export * from "../src/c"; const d = import("./d");`,
    "src/lib/index.ts": "export {};", "src/b.ts": "export const b = 1;", "src/c.tsx": "export const c = 1;", "src/d.ts": "export {};",
    "packages/ui/package.json": `{"name":"@x/ui","main":"src/index.ts"}`, "packages/ui/src/index.ts": "export default 1;",
  }));
  const to = Object.fromEntries(p.modules.get("src/a.ts")!.imports.map((e) => [e.specifier, e.external ? "external" : e.to]));
  assert.deepEqual(to, { "@/lib": "src/lib/index.ts", "./b.js": "src/b.ts", "@x/ui": "packages/ui/src/index.ts", "@/nope": null, react: "external", "../src/c": "src/c.tsx", "./d": "src/d.ts" });
});
test("structure: a Vite alias is understood", () => {
  const p = readProject(project({ "package.json": pkg({ vite: "7" }), "vite.config.js": `export default { resolve: { alias: { "@": path.resolve(__dirname, "./src") } } }`, "src/a.js": `import "@/b";`, "src/b.js": "" }));
  assert.equal(p.modules.get("src/a.js")!.imports[0].to, "src/b.js");
});
test("issues: circles of imports are found, and type imports don't count", () => {
  const loop = project({ "package.json": pkg({}), "src/a.ts": `import { b } from "./b"; export const a = 1;`, "src/b.ts": `import { c } from "./c"; export const b = 1;`, "src/c.ts": `import { a } from "./a"; export const c = 1;` });
  const found = detectIssues(loop).issues.find((i) => i.type === "circular-dependency")!;
  assert.deepEqual(found.files, ["src/a.ts", "src/b.ts", "src/c.ts"]);
  const typed = project({ "package.json": pkg({}), "src/a.ts": `import type { B } from "./b"; export type A = 1;`, "src/b.ts": `import { type A } from "./a"; export type B = 1;` });
  assert.ok(!types(typed).includes("circular-dependency"));
});
test("issues: the same component, function and type written twice", () => {
  const fn = (n: string) => `export function ${n}(list: number[]) { const total = list.reduce((a, b) => a + b, 0); return total / Math.max(1, list.length); }`;
  const type = "export type User = { id: string; name: string; email: string; role: 'admin' | 'member' };";
  const box = `export function Notice() {\n return (\n <section>\n <h2>Hi</h2>\n <p>There</p>\n </section>\n );\n}`;
  const found = types(project({ "package.json": pkg({}), "src/a.ts": fn("average") + type, "src/b.ts": fn("mean") + type, "src/x/Notice.tsx": box, "src/y/Notice.tsx": box.replace(/\n /g, "\n    ") }));
  for (const t of ["duplicate-function", "duplicate-type", "duplicate-component"]) assert.ok(found.includes(t as any), t);
});
test("issues: one feature reaching into another, but not through its index file", () => {
  const base = { "package.json": pkg({ react: "19" }), "src/features/a/Form.tsx": view("Form"), "src/features/a/index.ts": `export { Form } from "./Form";`, "src/features/b/Page.tsx": "" };
  assert.ok(types(project({ ...base, "src/features/b/Page.tsx": view("Page", "", `import { Form } from "../a/Form";`) })).includes("cross-feature-import"));
  assert.ok(!types(project({ ...base, "src/features/b/Page.tsx": view("Page", "", `import { Form } from "../a";`) })).includes("cross-feature-import"));
});
test("issues: a component about one feature moves there, and a general one stays shared", () => {
  const m = clean();
  m.files.push({ path: "components/BookingBadge.tsx", content: view("BookingBadge") }, { path: "features/bookings/BookingCard.tsx", content: view("BookingCard", "", `import { BookingBadge } from "@/components/BookingBadge";`) });
  m.files.find((f) => f.path === "features/bookings/BookingList.tsx")!.content += `import { BookingCard } from "./BookingCard";`;
  const plan = suggestPlan(m);
  assert.deepEqual(plan.changes.map((c) => [c.from, c.to]), [["components/BookingBadge.tsx", "features/bookings/BookingBadge.tsx"]]);
  assert.deepEqual(plan.importUpdates.map((u) => u.to), ["@/features/bookings/BookingBadge"]);
});
test("issues: repeated tokens and imports that point nowhere", () => {
  const found = types(project({ "package.json": pkg({}), "src/a.css": ":root { --ink: #111; }", "src/b.css": ":root { --ink: #222; }", "src/a.ts": `import "./gone"; import logo from "./logo.svg";` }));
  assert.ok(found.includes("repeated-tokens"));
  assert.equal(found.filter((t) => t === "broken-import").length, 1);
});
test("issues: files that may be unused are only a suggestion, and framework files never are", () => {
  const m = clean(); m.files.push({ path: "components/OldBanner.tsx", content: view("OldBanner") });
  const found = detectIssues(m).issues.find((i) => i.type === "possibly-unused")!;
  assert.deepEqual(found.files, ["components/OldBanner.tsx"]);
  assert.ok(found.suggestion && found.confidence === "low" && /Don't delete/.test(found.action));
  assert.ok(!types({ ...m, partial: true }).includes("possibly-unused"));
});
test("issues: each one has evidence, risk and the option to leave it", () => {
  for (const i of detectIssues(messy()).issues) for (const key of ["id", "type", "severity", "confidence", "evidence", "action", "reason", "risk", "leaveIt"] as const) assert.ok(i[key], `${i.type} ${key}`);
});
test("plan: moves the stray component with its test and styles, and renames the odd one", () => {
  const plan = suggestPlan(messy());
  const move = plan.changes.find((c) => c.from === "src/PriceTag.tsx")!;
  assert.equal(move.to, "src/components/PriceTag.tsx");
  assert.deepEqual(move.alongside.map((a) => a.to).sort(), ["src/components/PriceTag.css", "src/components/PriceTag.test.tsx"]);
  assert.deepEqual(move.affectedImports.sort(), ["src/components/Card.tsx", "src/pages/Dashboard.tsx"]);
  const rename = plan.changes.find((c) => c.operation === "rename")!;
  assert.deepEqual([rename.from, rename.to], ["src/components/user-menu.tsx", "src/components/UserMenu.tsx"]);
  assert.match(plan.approval, /Nothing has been changed/);
  assert.ok(plan.rollback.length && plan.validation.length && plan.unchanged.length);
});
test("plan: import updates keep each file's own style", () => {
  const updates = suggestPlan(messy(), { only: ["misplaced-shared-component"] }).importUpdates.map((u) => [u.newFile, u.from, u.to]);
  assert.deepEqual(updates.sort(), [["src/components/Card.tsx", "@/PriceTag", "@/components/PriceTag"], ["src/components/PriceTag.tsx", "./lib/money", "../lib/money"], ["src/pages/Dashboard.tsx", "../PriceTag", "../components/PriceTag"]].sort());
});
test("plan: every import still works after it's applied", () => {
  const m = messy(), plan = suggestPlan(m), result = validatePlan(plan, apply(m, plan), makeBaseline(m));
  assert.deepEqual(result.results.filter((r) => r.status === "failed"), []);
  assert.deepEqual(result.results.filter((r) => ["Tests", "Build"].includes(r.check)).map((r) => r.status), ["not run", "not run"]);
  assert.equal(result.ok, false);
  assert.match(result.summary, /Still to run/);
  assert.deepEqual(suggestPlan(apply(m, plan)).changes, []);
});
test("plan: a file in the way stops the move", () => {
  const m = messy(); m.files.push({ path: "src/components/PriceTag.tsx", content: view("PriceTag") });
  const plan = suggestPlan(m, { only: ["misplaced-shared-component"] });
  assert.deepEqual(plan.changes, []);
  assert.match(plan.alsoConsider[0].title, /can't move/);
});
test("plan: a well-organised project gets an empty plan and the reasons it works", () => {
  const plan = suggestPlan(clean()), issues = detectIssues(clean());
  assert.deepEqual([plan.changes, issues.issues], [[], []]);
  assert.match(plan.summary, /Keep the current structure/);
  assert.ok(issues.whyItWorks.length >= 2, issues.whyItWorks.join());
});
test("plan: a small app isn't given new folders", () => {
  const plan = suggestPlan(project({ "package.json": pkg({ react: "19" }), "src/App.jsx": view("App", "", `import { Button } from "./Button";`), "src/Button.jsx": view("Button") }));
  assert.deepEqual(plan.changes, []);
});
test("plan: routes and package entry files stay where they are", () => {
  const m = clean();
  m.files.push({ path: "app/orders/page.tsx", content: `export default function orders_page() { return <p />; }` }, { path: "app/orders/loading.tsx", content: view("Loading") });
  assert.ok(suggestPlan(m).changes.every((c) => !c.from.startsWith("app/")));
});
const linked = (): ProjectManifest => project({
  "package.json": pkg({ react: "19" }), "src/components/Header.tsx": view("Header", "", `import { DateText } from "../features/a/DateText";`), "src/components/Footer.tsx": view("Footer"),
  "src/features/a/DateText.tsx": view("DateText", "", `import { TimeText } from "./TimeText";`), "src/features/a/TimeText.tsx": view("TimeText"), "src/features/a/PageA.tsx": view("PageA", "", `import { DateText } from "./DateText"; import { Header } from "../../components/Header";`),
  "src/features/b/PageB.tsx": view("PageB", "", `import { DateText } from "../a/DateText"; import { TimeText } from "../a/TimeText"; import { Header } from "../../components/Header"; import { Footer } from "../../components/Footer";`), "src/features/c/PageC.tsx": view("PageC", "", `import { DateText } from "../a/DateText"; import { TimeText } from "../a/TimeText"; import { Footer } from "../../components/Footer";`),
});
test("approval: choosing one change adds the one it needs, as a new plan to approve", () => {
  const m = linked(), plan = suggestPlan(m, { only: ["misplaced-shared-component"] });
  const date = plan.changes.find((c) => c.from.endsWith("DateText.tsx"))!, time = plan.changes.find((c) => c.from.endsWith("TimeText.tsx"))!;
  assert.deepEqual(date.needs, [time.number]);
  const picked = selectChanges(m, plan, [date.number]);
  assert.deepEqual(picked.added, [time.number]);
  assert.match(picked.note, /ask again/);
  const alone = selectChanges(m, plan, [time.number]);
  assert.deepEqual([alone.added, alone.plan.changes.length], [[], 1]);
  assert.notEqual(alone.plan.id, plan.id);
  assert.deepEqual(validatePlan(alone.plan, apply(m, alone.plan), makeBaseline(m)).results.filter((r) => r.status === "failed"), []);
  assert.throws(() => selectChanges(m, plan, [99]), /no change 99/);
});
test("approval: a plan goes stale when its files change", () => {
  const m = messy(), plan = suggestPlan(m);
  assert.ok(checkFresh(plan, m).fresh);
  const later = { files: m.files.map((f) => (f.path === "src/PriceTag.tsx" ? { ...f, content: `${f.content}// new` } : f)) };
  assert.deepEqual(checkFresh(plan, later).changed, ["src/PriceTag.tsx"]);
  assert.equal(previewPlan(later, plan).stale, true);
  assert.ok(!checkFresh(plan, { files: [...m.files, { path: "src/components/PriceTag.tsx", content: "" }] }).fresh);
});
test("preview: people can read it and choose", () => {
  const preview = previewPlan(messy(), suggestPlan(messy()));
  assert.match(preview.markdown, /\| 1 \|/);
  assert.match(preview.before, /PriceTag\.tsx {3}←/);
  assert.match(preview.after, /components\/[\s\S]*PriceTag\.tsx {3}←/);
  assert.equal(preview.options.length, 4);
});
test("validate: finds what went wrong, and keeps old problems apart", () => {
  const m = messy(); m.files.push({ path: "src/lib/old.ts", content: `import "./missing";` });
  const plan = suggestPlan(m), done = apply(m, plan), baseline = makeBaseline(m);
  const bad = { files: done.files.map((f) => (f.path === "src/pages/Dashboard.tsx" ? { ...f, content: f.content!.replace("../components/PriceTag", "../PriceTag") } : f.path === "src/lib/money.ts" ? { ...f, content: "export const cash = 1;" } : f)) };
  const result = validatePlan(plan, bad, baseline, [{ name: "vite build", passed: false, output: "boom", failedBefore: true }]);
  const get = (check: string) => result.results.find((r) => r.check === check)!;
  assert.match(get("Imports and aliases find their files").details.join(), /Dashboard/);
  assert.match(get("Imports and aliases find their files").alreadyThere!.join(), /missing/);
  assert.match(get("Exports are the same").details.join(), /no longer exports money/);
  assert.match(get("Nothing else changed").details.join(), /src\/lib\/money\.ts changed/);
  assert.equal(get("Build").status, "failed");
  assert.match(result.preExisting.join(), /before the changes/);
  assert.equal(validatePlan(plan, done, null).results.find((r) => r.check === "Exports are the same")!.status, "can't tell");
});

/* ---------- Reading from disk ---------- */
function onDisk(files: Record<string, string>) {
  const root = mkdtempSync(join(tmpdir(), "bluekit-"));
  for (const [path, content] of Object.entries(files)) { mkdirSync(dirname(join(root, path)), { recursive: true }); writeFileSync(join(root, path), content); }
  return root;
}
const snapshot = (root: string) => (readdirSync(root, { recursive: true }) as string[]).sort().map((f) => { const s = statSync(join(root, f)); return `${f}|${s.mtimeMs}|${s.isFile() ? readFileSync(join(root, f), "utf8") : ""}`; }).join("\n");
test("workspace: secrets, builds and ignored files are never read", () => {
  const root = onDisk({ "package.json": "{}", ".env": "KEY=1", ".env.local": "KEY=2", "server.pem": "x", "credentials.json": "{}", "src/a.ts": "export {};", "node_modules/x/index.js": "", "dist/a.js": "", "private/b.ts": "", "src/skip.ts": "", ".gitignore": "/private/\nsrc/skip.ts\n" });
  assert.deepEqual(readWorkspace(workspaceOptions({}, root)).files.map((f) => f.path), ["package.json", "src/a.ts"]);
  for (const name of [".env.production", "id_rsa", "my-service-account.json", ".npmrc", "secrets.yaml"]) assert.ok(isSecret(name), name);
  for (const name of ["environment.ts", "SecretSanta.tsx", "keys.ts"]) assert.ok(!isSecret(name), name);
  assert.throws(() => readForAudit(workspaceOptions({}, root), [".env"], 5), /doesn't read/);
});
test("workspace: nothing outside the allowed folder, by path or by link", () => {
  const outside = onDisk({ "secret.ts": "export const secret = 1;" }), root = onDisk({ "src/a.ts": "" });
  symlinkSync(outside, join(root, "src/link")); symlinkSync(join(outside, "secret.ts"), join(root, "src/file.ts"));
  const options = workspaceOptions({}, root);
  assert.deepEqual(readWorkspace(options).files.map((f) => f.path), ["src/a.ts"]);
  for (const path of ["..", outside, "src/link", "src/../../"]) assert.throws(() => readWorkspace(options, path), /outside/, path);
  assert.throws(() => readForAudit(options, ["src/file.ts"], 5), /outside/);
  assert.throws(() => readWorkspace(workspaceOptions({}, "/")), /whole disk/);
});
test("workspace: limits are kept and reported", () => {
  const root = onDisk(Object.fromEntries(Array.from({ length: 12 }, (_, i) => [`src/f${i}.ts`, "export {};"])));
  const few = readWorkspace(workspaceOptions({ BLUEKIT_MAX_FILES: "5" }, root));
  assert.ok(few.partial && few.files.length === 5 && /only part/.test(few.notes![0]));
});
test("workspace: analysing and planning changes nothing on disk", () => {
  const root = onDisk(Object.fromEntries(messy().files.map((f) => [f.path, f.content!]))), before = snapshot(root), options = workspaceOptions({}, root);
  const m = readWorkspace(options);
  analyzeStructure(m); detectIssues(m); const plan = suggestPlan(m); previewPlan(m, plan); validatePlan(plan, m, makeBaseline(m)); readForAudit(options, ["src"], 40);
  assert.ok(plan.changes.length);
  assert.equal(snapshot(root), before);
  for (const file of ["../src/workspace.ts", "../src/tools.ts"]) assert.doesNotMatch(readFileSync(new URL(file, import.meta.url), "utf8"), /writeFile|unlink|rmSync|renameSync|child_process|\beval\(|new Function/);
});
