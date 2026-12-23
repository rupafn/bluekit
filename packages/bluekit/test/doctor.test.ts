import { after, test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync, spawn } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import http from "node:http";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { CLIENTS } from "../src/clients.ts";
import { removeEntries } from "../src/config-edit.ts";
import { judge } from "../src/doctor/agents.ts";
import { addEditor, findInjections } from "../src/doctor/editor.ts";
import { installedVersion, nodeIsNewEnough } from "../src/doctor/environment.ts";
import { diagnose, repairAll, type Context } from "../src/doctor/index.ts";
import { Stopped } from "../src/init.ts";
import { redact, style } from "../src/doctor/report.ts";
import { checkTools, freePort, within } from "../src/doctor/server-check.ts";
import type { App, Check } from "../src/doctor/types.ts";

const PACKAGE = fileURLToPath(new URL("..", import.meta.url)), BIN = realpathSync(join(PACKAGE, "bin/bluekit.mjs")), about = JSON.parse(readFileSync(join(PACKAGE, "package.json"), "utf8"));
const root = realpathSync(mkdtempSync(join(tmpdir(), "bluekit doctor "))); let count = 0;
after(() => rmSync(root, { recursive: true, force: true }));
const HERE = { command: "node", args: [BIN] }, NPX = { command: "npx", args: ["-y", about.name] };
const mcp = (entry: object, more = {}) => JSON.stringify({ mcpServers: { bluekit: { type: "stdio", ...entry }, ...more } }, null, 2);
const TAG = (port: number | string = 4747) => `<script src="http://localhost:${port}/bluekit.js" async />`;
const LAYOUT = (inside = "") => `export default function Layout({ children }) {\n  return (\n    <html lang="en">\n      <body>\n        {children}\n        ${inside}\n      </body>\n    </html>\n  );\n}\n`;
const DEV = `{process.env.NODE_ENV === "development" && ${TAG(4871)}}`;
const next = { "package.json": `{"dependencies":{"next":"16","react":"19","react-dom":"19"}}`, "package-lock.json": "{}", "app/page.jsx": "export default function Page() { return <main />; }", "app/layout.jsx": LAYOUT(DEV) };
const installed = Object.fromEntries(["next", "react", "react-dom"].map((n) => [`node_modules/${n}/package.json`, `{"name":"${n}","version":"19.0.0"}`]));

/** A made-up home folder with a project in it. env keeps every check away from the real one. */
function computer(files: Record<string, string>, own: Record<string, string> = {}) {
  const home = join(root, `home ${++count}`), app = join(home, "code/app"); mkdirSync(app, { recursive: true });
  const put = (at: string, all: Record<string, string>) => { for (const [path, content] of Object.entries(all)) { mkdirSync(dirname(join(at, path)), { recursive: true }); writeFileSync(join(at, path), content); } };
  put(app, files); put(home, own);
  const env: NodeJS.ProcessEnv = { ...process.env, HOME: home, USERPROFILE: home, CLAUDE_CONFIG_DIR: "", CODEX_HOME: "", COPILOT_HOME: "", BLUEKIT_PORT: "4871", FORCE_COLOR: "" };
  const all = (at = home): string[] => readdirSync(at, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? all(join(at, f.name)) : [join(at, f.name)]));
  const snapshot = () => Object.fromEntries(all().map((f) => [f, readFileSync(f, "utf8")]));
  const run = (args: string[] = [], more: { env?: Record<string, string>; cwd?: string; bin?: string } = {}) => spawnSync(process.execPath, [more.bin ?? BIN, "doctor", ...args], { cwd: more.cwd ?? app, env: { ...env, ...more.env }, encoding: "utf8", input: "", timeout: 60_000 });
  const json = (more = {}) => { const r = run(["--json"], more); let data: any; try { data = JSON.parse(r.stdout); } catch { assert.fail(`${r.stdout}${r.stderr}`); } return { status: r.status, data, get: (id: string): Check | undefined => data.checks.find((c: Check) => c.id === id || c.id.startsWith(`${id}:`)) }; };
  return { home, app, env, run, json, put, snapshot, read: (path: string) => readFileSync(join(app, path), "utf8") };
}
/** The same thing inside this process, where a test can answer the questions. */
async function inside<T>(c: ReturnType<typeof computer>, work: (context: Context) => Promise<T>): Promise<T> {
  const before = { ...process.env }, set = { HOME: c.home, USERPROFILE: c.home, CLAUDE_CONFIG_DIR: "", CODEX_HOME: "", COPILOT_HOME: "" };
  Object.assign(process.env, set);
  try { return await work({ name: about.name, version: about.version, node: about.engines.node, cwd: c.app, run: HERE, program: BIN, me: "bluekit", port: 4871, panel: "" }); }
  finally { for (const key of Object.keys(set)) if (before[key] === undefined) delete process.env[key]; else process.env[key] = before[key]; }
}
const good = () => computer({ ...next, ...installed, ".mcp.json": mcp(HERE) }, { ".claude.json": "{}" });

test("doctor: a clean set-up passes, with a real handshake, and nothing changes", () => {
  const c = good(), before = c.snapshot(), { status, data, get } = c.json();
  assert.equal(status, 0, JSON.stringify(data.checks.filter((x: Check) => x.status !== "PASS"), null, 1)); assert.equal(data.ok, true); assert.equal(data.summary.errors, 0);
  for (const id of ["node", "system", "bluekit", "npx", "package-manager", "packages", "root", "react", "framework", "language", "agent-claude", "server", "handshake", "tools", "components", "motion", "design", "codebase", "editor", "editor-entry", "editor-production", "editor-files", "editor-bridge"]) assert.equal(get(id)?.status, "PASS", id);
  assert.match(get("components")!.detail!, /\d+ components/); assert.match(get("handshake")!.detail!, new RegExp(about.version));
  // Set up isn't connected, and the server that ran for the test isn't theirs.
  assert.equal(get("agent-claude")!.state, "configured"); assert.equal(get("agent-connection")!.status, "UNVERIFIED"); assert.equal(get("editor-service")!.status, "WARNING");
  assert.deepEqual(c.snapshot(), before); c.run(); c.run(["--verbose"]); c.run(["--fix"]); assert.deepEqual(c.snapshot(), before, "Running it again changed something.");
});
test("doctor: the report can be read as text, with or without colour", () => {
  const c = good(), plain = c.run(); assert.equal(plain.status, 0); assert.equal(plain.stderr, "");
  for (const part of ["BlueKit Doctor", "Environment", "MCP Integration", "Visual Editor", "Summary", "0 errors", "Suggested next step", "PASS           Node.js version compatible", "UNVERIFIED     Agent connection"]) assert.ok(plain.stdout.includes(part), part);
  assert.ok(!plain.stdout.includes("\u001b") && !plain.stdout.includes("✓"));
  const color = c.run([], { env: { FORCE_COLOR: "1" } }).stdout; assert.ok(color.includes("\u001b[32m✓\u001b[0m Node.js version compatible")); assert.match(color, /\u001b\[33m!\u001b\[0m Editor service is not running/);
  assert.ok(style({}, true, "linux").mark("PASS").includes("\u001b[32m")); assert.equal(style({ NO_COLOR: "1" }, true, "linux").mark("PASS"), "✓"); assert.equal(style({ TERM: "dumb" }, true, "linux").mark("FAIL").trim(), "FAIL"); assert.equal(style({}, true, "win32").mark("PASS").trim(), "PASS");
  assert.ok(c.run(["--verbose"]).stdout.length > plain.stdout.length);
});
test("doctor: options, mistakes and exit codes", () => {
  const c = good(), help = c.run(["--help"]); assert.equal(help.status, 0); for (const part of ["--fix", "--json", "--verbose", "Exit codes"]) assert.ok(help.stdout.includes(part), part);
  for (const wrong of [["--nope"], ["extra"], ["--client", "claude"], ["--yes"], ["--fix", "--json"], ["--folder", "nowhere"]]) { const r = c.run(wrong); assert.equal(r.status, 2, wrong.join(" ")); assert.equal(r.stdout, "", wrong.join(" ")); assert.ok(r.stderr); }
  assert.equal(spawnSync(process.execPath, [BIN, "init", "--json"], { cwd: c.app, env: c.env, encoding: "utf8" }).status, 1);
});
test("doctor: an old Node.js is a failure that says what to do", () => {
  assert.ok(nodeIsNewEnough("22.6.0", ">=22.6") && nodeIsNewEnough("24.0.0", ">=22.6") && !nodeIsNewEnough("22.5.9", ">=22.6") && !nodeIsNewEnough("20.19.0", ">=22.6"));
  // A copy that asks for a Node.js nobody has.
  const copy = join(root, "future"); mkdirSync(copy); cpSync(join(PACKAGE, "bin"), join(copy, "bin"), { recursive: true }); writeFileSync(join(copy, "package.json"), JSON.stringify({ ...about, engines: { node: ">=99.1" } }));
  const c = good(), bin = join(copy, "bin/bluekit.mjs"), text = c.run([], { bin }); assert.equal(text.status, 1); assert.match(text.stdout, /too old/); assert.match(text.stdout, /nodejs\.org/); assert.match(text.stdout, /99\.1 or newer/);
  const { status, data, get } = c.json({ bin }); assert.equal(status, 1); assert.equal(data.ok, false); assert.equal(get("node")!.status, "FAIL");
});
test("doctor: a copy with no program in it is an error in the doctor itself", () => {
  const copy = join(root, "empty copy"); mkdirSync(copy); cpSync(join(PACKAGE, "bin"), join(copy, "bin"), { recursive: true }); writeFileSync(join(copy, "package.json"), JSON.stringify(about));
  const r = good().run([], { bin: join(copy, "bin/bluekit.mjs") }); assert.equal(r.status, 2); assert.match(r.stderr, /npm install/);
});
test("doctor: BlueKit in package.json but not installed, or another version of it", () => {
  const asks = `{"dependencies":{"next":"16","react":"19","react-dom":"19"},"devDependencies":{"${about.name}":"^0.1.0"}}`, c = computer({ ...next, ...installed, "package.json": asks, ".mcp.json": mcp(HERE) });
  const missing = c.json().get("bluekit")!; assert.equal(missing.status, "WARNING"); assert.match(missing.title, /isn't installed/); assert.match(missing.fix!, /npm install/);
  c.put(c.app, { [`node_modules/${about.name}/package.json`]: `{"version":"0.0.1"}` }); assert.match(c.json().get("bluekit")!.title, /0\.0\.1/);
  const bare = computer({ ...next, "package.json": `{"dependencies":{"react":"19","react-dom":"19"}}`, ".mcp.json": mcp(HERE) }), above = installedVersion(bare.app, "react"); // Some computers have one further up, and then it's fine.
  if (!above) assert.match(bare.json().get("packages")!.title, /react and react-dom aren't installed/);
  assert.equal(installedVersion(bare.app, "surely-not-there"), null); assert.equal(installedVersion(c.app, about.name), "0.0.1");
});
test("doctor: finds the framework, the language and the package manager", () => {
  const of = (deps: object, files: Record<string, string> = {}) => { const { get, data } = computer({ "package.json": JSON.stringify({ dependencies: { react: "19", ...deps } }), ...files }).json(); return [get("framework")!.title, get("language")!.title, data.project.packageManager]; };
  assert.deepEqual(of({ next: "16" }, { "src/app/layout.tsx": LAYOUT(), "src/app/page.tsx": "export default () => null;", "tsconfig.json": "{}", "pnpm-lock.yaml": "" }), ["Next.js, App Router detected", "TypeScript detected", "pnpm"]);
  assert.deepEqual(of({ next: "16" }, { "pages/index.jsx": "export default () => null;", "yarn.lock": "" }), ["Next.js, Pages Router detected", "JavaScript detected", "yarn"]);
  assert.deepEqual(of({ vite: "8" }, { "bun.lock": "" }), ["Vite detected", "JavaScript detected", "bun"]);
  assert.deepEqual(of({ vite: "8", "react-router": "8" }), ["Vite with React Router detected", "JavaScript detected", "npm"]);
  assert.deepEqual(of({ vite: "8", "@react-router/dev": "8" }), ["React Router detected", "JavaScript detected", "npm"]);
  const none = computer({ "package.json": "{}" }).json(); assert.equal(none.get("react")!.status, "FAIL"); assert.equal(none.status, 1);
  const lost = computer({}); assert.equal(lost.json({ cwd: lost.home }).get("root")!.status, "FAIL");
  const broken = computer({ "package.json": "{ nope" }).json(); assert.match(broken.get("root")!.title, /isn't valid JSON/);
  const many = computer({ "package.json": `{"private":true}`, ".git/HEAD": "", "apps/web/package.json": next["package.json"], "apps/web/app/layout.jsx": LAYOUT(DEV), ".mcp.json": mcp(HERE) }).json(); assert.equal(many.data.project.app, "apps/web"); assert.match(many.get("editor")!.detail!, /apps\/web\/app\/layout\.jsx/);
});

test("doctor: no agent connected is a failure, and an agent nobody uses isn't", () => {
  const c = computer({ ...next, ...installed }, { ".claude.json": "{}", ".codex/config.toml": "" }), r = c.json(); assert.equal(r.status, 1); assert.equal(r.get("agents")!.status, "FAIL"); assert.match(r.get("agents")!.fix!, /init/);
  assert.deepEqual(r.data.repairs.map((x: any) => x.id), ["connect:claude", "connect:codex"]);
  const one = computer({ ...next, ...installed, ".mcp.json": mcp(HERE) }, { ".claude.json": "{}", ".codex/config.toml": "" }).json(); assert.equal(one.status, 0); assert.equal(one.get("agent-codex")!.status, "NOT_APPLICABLE"); assert.equal(one.get("agent-cursor"), undefined);
  assert.match(computer({ ...next }).json().get("agents")!.title, /No coding agent found/);
});
test("doctor: broken settings are found in each format, without showing what's in them", () => {
  const r = computer({ ...next, ".mcp.json": `{ "mcpServers": { "x": { "env": { "API_KEY": "hunter2222" } }, `, ".cursor/mcp.json": "[]", ".codex/config.toml": `[mcp_servers.x]\nkey = "hunter2222\n` }, { ".claude.json": "{}" }), { status, data, get } = r.json();
  assert.equal(status, 1); assert.match(get("config-valid:.mcp.json")!.detail!, /valid JSON \(line 1/); assert.match(get("config-valid:.cursor/mcp.json")!.detail!, /settings object/); assert.match(get("config-valid:.codex/config.toml")!.detail!, /valid TOML \(line/);
  assert.equal(data.repairs.filter((x: any) => x.id !== "add-editor").length, 0); assert.ok(!JSON.stringify(data).includes("hunter2222") && !r.run(["--verbose"]).stdout.includes("hunter2222"));
});
test("doctor: judges the command without running it", () => {
  const trap = join(root, "ran"), evil = { command: process.execPath, args: ["-e", `require("fs").writeFileSync(${JSON.stringify(trap)}, "")`, about.name] };
  const c = computer({ ...next, ".mcp.json": mcp(evil) }); c.json(); c.run(["--fix"]); assert.ok(!existsSync(trap), "It ran a command from someone's settings.");
  const of = (entry: object, personal = false) => judge(entry, { name: about.name, version: "0.2.0", run: NPX }, c.app, personal);
  for (const fine of [NPX, { command: "npx", args: ["--yes", `${about.name}@latest`] }, { command: "cmd", args: ["/c", "npx", "-y", about.name] }, { command: "npx", args: ["-y", `${about.name}@0.2.0`] }, { command: "pnpm", args: ["dlx", about.name] }, HERE]) assert.equal(of(fine), null, JSON.stringify(fine));
  assert.match(of({ command: "npx", args: [about.name] })!.title, /missing -y/); assert.match(of({ command: "npx", args: ["-y", `${about.name}@0.1.0`] })!.title, /fixed to version 0\.1\.0/); assert.match(of({ command: "node", args: ["/gone/bluekit/bin/bluekit.mjs"] })!.title, /isn't there/);
  assert.equal(of(evil)!.status, "UNVERIFIED"); assert.equal(c.json().get("agent-claude")!.status, "UNVERIFIED");
  const other = computer({ ...next, ".mcp.json": mcp({ command: "else" }) }).json(); assert.equal(other.get("config-name")!.status, "FAIL");
});
test("doctor: finds copies, private entries, refusals and projects that aren't trusted", () => {
  const twice = computer({ ...next, ".mcp.json": mcp(HERE, { blue: HERE }) }).json(); assert.equal(twice.get("config-duplicate")!.status, "WARNING"); assert.match(twice.get("config-duplicate")!.detail!, /blue/);
  const same = computer({ ...next, ".mcp.json": `{"mcpServers":{"bluekit":${JSON.stringify({ type: "stdio", ...HERE })},"bluekit":${JSON.stringify({ type: "stdio", ...HERE })}}}` }).json(); assert.match(same.get("config-duplicate")!.detail!, /written twice/);
  const c = computer({ ...next, ".mcp.json": mcp(HERE), ".claude/settings.local.json": `{"disabledMcpjsonServers":["bluekit"]}` }); c.put(c.home, { ".claude.json": JSON.stringify({ projects: { [c.app]: { mcpServers: { bluekit: { command: "node", args: ["/gone/bluekit/bin/bluekit.mjs"] } } } } }) });
  const r = c.json(); assert.equal(r.get("claude-private")!.status, "FAIL"); assert.match(r.get("claude-private")!.fix!, /--scope local/); assert.equal(r.get("claude-approval")!.status, "WARNING");
  const toml = `[mcp_servers.bluekit]\ncommand = "node"\nargs = [${JSON.stringify(BIN)}]\n`, codex = computer({ ...next, ".codex/config.toml": toml }); assert.equal(codex.json().get("codex-trust")!.status, "WARNING");
  codex.put(codex.home, { ".codex/config.toml": `[projects.${JSON.stringify(codex.app)}]\ntrust_level = "trusted"\n` }); assert.equal(codex.json().get("codex-trust"), undefined);
});
test("remove entries: takes only what it's asked to, and keeps the rest of the file", () => {
  const json = `{\n  // ours\n  "mcpServers": {\n    "blue": { "command": "x" }, // old\n    "a": { "command": "y" }, // why a\n    "bluekit": { "command": "z" }\n  },\n  "n": [1,  2]\n}\n`;
  assert.equal(removeEntries(json, "json", [["mcpServers", "blue"]]), json.replace(`    "blue": { "command": "x" }, // old\n`, ""));
  assert.equal(removeEntries(json, "json", [["mcpServers", "bluekit"]]), json.replace(`"y" }, // why a\n    "bluekit": { "command": "z" }\n`, `"y" }, // why a\n`)?.replace(`"y" }, // why a`, `"y" }, // why a`));
  assert.equal(removeEntries(`{"m":{"a":1,"b":2,"c":3}}`, "json", [["m", "b"]]), `{"m":{"a":1,"c":3}}`); assert.equal(removeEntries(`{"m":{"a":1,"b":2}}`, "json", [["m", "b"]]), `{"m":{"a":1}}`);
  assert.equal(removeEntries(`{"m":{"b":1,"a":0,"b":2}}`, "json", [["m", "b"]]), `{"m":{"a":0,"b":2}}`); assert.equal(removeEntries(`{"m":{}}`, "json", [["m", "b"]]), `{"m":{}}`); assert.equal(removeEntries(`{`, "json", [["m", "b"]]), null);
  const toml = `# mine\n[mcp_servers.blue]\ncommand = "x"\n\n[mcp_servers.blue.env]\nA = "1"\n\n# next one\n[mcp_servers.bluekit]\ncommand = "z"\n`; assert.equal(removeEntries(toml, "toml", [["mcp_servers", "blue"]]), `# mine\n\n# next one\n[mcp_servers.bluekit]\ncommand = "z"\n`);
});

test("editor: finds where it's really loaded, and when", () => {
  const guard = (content: string, path = "app/layout.jsx") => { const { found } = findInjections([{ path, content }], [path]); return found.map((f) => f.guard).join(); };
  const S = TAG();
  for (const ok of [`{process.env.NODE_ENV === "development" && ${S}}`, `{process.env.NODE_ENV !== "production" && ${S}}`, `{process.env.NODE_ENV !== 'production' ? ${S} : null}`, `{process.env.NODE_ENV === "production" ? null : ${S}}`, `{import.meta.env.DEV && ${S}}`, `{!import.meta.env.PROD && ${S}}`, `{"development" === process.env.NODE_ENV && (<>${S}</>)}`]) assert.equal(guard(LAYOUT(ok)), "yes", ok);
  for (const bad of [S, `{process.env.NODE_ENV === "production" && ${S}}`, `{!import.meta.env.DEV && ${S}}`, `{(process.env.NODE_ENV === "production" || children) && ${S}}`, `{process.env.NODE_ENV !== "development" ? ${S} : null}`]) assert.equal(guard(LAYOUT(bad)), "no", bad);
  for (const maybe of [`{showEditor && ${S}}`, `{(isAdmin || process.env.NODE_ENV === "development") && ${S}}`]) assert.equal(guard(LAYOUT(maybe)), "unknown", maybe); assert.equal(guard(`const isDev = process.env.NODE_ENV === "development";\n${LAYOUT(`{isDev && ${S}}`)}`), "yes"); assert.equal(guard(`const live = process.env.NODE_ENV === "production";\n${LAYOUT(`{!live && ${S}}`)}`), "yes");
  assert.equal(guard(`function E() { if (process.env.NODE_ENV !== "development") return null; return ${S}; }`), "yes");
  assert.equal(guard(`if (import.meta.env.DEV) { const s = document.createElement("script"); s.src = "http://localhost:4747/bluekit.js"; document.head.append(s); }`, "src/main.jsx"), "yes");
  assert.equal(guard(`export default { plugins: [{ name: "b", apply: "serve", transformIndexHtml: () => [{ tag: "script", attrs: { src: "http://localhost:4747/bluekit.js" } }] }] }`, "vite.config.js"), "yes");
  // Not the real thing.
  for (const no of [`// ${S}\nexport {};`, `const example = \`${S}\`; export { example };`, `export const A = () => <a href="http://localhost:4747/bluekit.js">x</a>;`, `export const A = () => <script src="https://cdn.com/bluekit.js" />;`]) assert.equal(guard(no), "", no);
  const html = (inside: string) => guard(`<html><body>${inside}</body></html>`, "index.html"); assert.equal(html(`<script src="http://localhost:4747/bluekit.js" async></script>`), "no"); assert.equal(html(`<!-- <script src="http://localhost:4747/bluekit.js"></script> -->`), "");
  assert.equal(html(`<script>if (/^(localhost|127\\.0\\.0\\.1)$/.test(location.hostname)) document.head.append(Object.assign(document.createElement("script"), { src: "http://localhost:4747/bluekit.js" }));</script>`), "yes");
  // An address in another file, and a component whose condition is where it's used.
  const split = (use: string) => findInjections([{ path: "lib/config.ts", content: `export const PANEL = "http://localhost:4999/bluekit.js";` }, { path: "components/editor.jsx", content: `import { PANEL } from "../lib/config";\nexport const Editor = () => <script src={PANEL} async />;` }, { path: "app/layout.jsx", content: `import { Editor } from "../components/editor";\n${LAYOUT(use)}` }], ["app/layout.jsx"]).found;
  assert.deepEqual(split(`{process.env.NODE_ENV === "development" && <Editor />}`).map((f) => [f.guard, f.port]), [["yes", 4999]]); assert.equal(split("<Editor />")[0].guard, "no");
});
test("doctor: editor problems are told apart", () => {
  const of = (files: Record<string, string>) => computer({ ...next, ...installed, ".mcp.json": mcp(HERE), ...files }).json();
  const none = of({ "app/layout.jsx": LAYOUT() }); assert.equal(none.status, 0); assert.equal(none.get("editor")!.status, "WARNING"); assert.match(none.get("editor")!.detail!, /optional/); assert.ok(none.data.repairs.some((r: any) => r.id === "add-editor"));
  const live = of({ "app/layout.jsx": LAYOUT(TAG(4871)) }); assert.equal(live.status, 1); assert.equal(live.get("editor-production")!.status, "FAIL"); assert.match(live.get("editor-production")!.detail!, /line 6/);
  const wrong = of({ "app/layout.jsx": LAYOUT(DEV.replace("4871", "4747")) }); assert.equal(wrong.get("editor-port")!.status, "FAIL"); assert.match(wrong.get("editor-port")!.title, /4747.*4871/);
  assert.equal(of({ "app/layout.jsx": LAYOUT(`${DEV}${DEV}`) }).get("editor-duplicate")!.status, "WARNING");
  assert.equal(of({ "app/layout.jsx": LAYOUT(), "app/shop/page.jsx": `export default () => <main>${DEV}</main>;` }).get("editor-entry")!.status, "WARNING");
  assert.equal(of({ "next.config.js": `export default { headers: () => [{ key: "Content-Security-Policy", value: "script-src 'self'" }] };` }).get("editor-policy")!.status, "WARNING");
});
test("doctor: says who's on the port", async () => {
  const c = good(), free = c.json().get("editor-service")!; assert.equal(free.status, "WARNING"); assert.match(free.title, /not running/); assert.match(free.fix!, /Start your coding agent/);
  // It has to answer while the doctor runs, so the doctor can't block this process.
  const ask = () => new Promise<any>((done) => { const p = spawn(process.execPath, [BIN, "doctor", "--json"], { cwd: c.app, env: c.env }); let out = ""; p.stdout.on("data", (d) => (out += d)); p.on("close", (status) => done({ status, checks: JSON.parse(out).checks })); });
  const other = http.createServer((_, res) => res.end("hello")); await new Promise<void>((r) => other.listen(4871, "127.0.0.1", r));
  try { const { status, checks } = await ask(), port = checks.find((x: Check) => x.id === "editor-service"); assert.equal(status, 1); assert.equal(port.status, "FAIL"); assert.match(port.title, /4871 is taken/); assert.match(port.fix, /BLUEKIT_PORT/); assert.equal(checks.find((x: Check) => x.id === "handshake").status, "PASS"); } finally { await new Promise((r) => other.close(r)); }
  const bridge = spawn(process.execPath, [BIN, "bridge"], { env: c.env }); await new Promise((r) => bridge.stdout.once("data", r));
  try {
    let { status, checks } = await ask(); const get = (id: string) => checks.find((x: Check) => x.id === id); assert.equal(status, 0); assert.equal(get("editor-service").state, "running"); assert.equal(get("agent-connection").status, "UNVERIFIED"); // Running isn't connected.
    await fetch("http://127.0.0.1:4871/agent/hello", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
    ({ status, checks } = await ask()); assert.equal(get("agent-connection").state, "connected"); assert.equal(bridge.exitCode, null, "It stopped someone's program.");
  } finally { bridge.kill(); }
});
test("doctor: empty registries and missing tools are failures", async () => {
  const names = ["search_components", "get_component"], full: Record<string, any> = { search_components: [{ id: "a", kind: "button" }], get_component: "--- components/a.css", search_motion: { total: 1, animations: [{ id: "m" }] }, get_motion_component: "--- components/m.css", get_design_guidelines: { principles: [1] }, analyze_project_structure: { framework: "react" } };
  const of = async (change: Record<string, any>) => Object.fromEntries((await checkTools(names, async (tool) => { const a = { ...full, ...change }[tool]; if (a instanceof Error) throw a; return a; }, "again")).map((c) => [c.id, c]));
  const ok = await of({}); for (const id of ["components", "motion", "design", "codebase"]) assert.equal(ok[id].status, "PASS", id); assert.equal(ok.tools.status, "FAIL"); assert.match(ok.tools.detail!, /search_motion/);
  const bad = await of({ search_components: [], get_motion_component: "nothing", get_design_guidelines: {}, analyze_project_structure: new Error("broken") }); for (const id of ["components", "motion", "design", "codebase"]) { assert.equal(bad[id].status, "FAIL", id); assert.equal(bad[id].fix, "again"); }
  await assert.rejects(within(new Promise(() => {}), 30, "This"), /longer than/); assert.notEqual(await freePort(), 0);
});

const labels = (r: { checks: Check[] }) => r.checks.filter((c) => c.status === "FAIL").map((c) => c.id);
test("fix: makes only the changes that get a yes, and checks again after each", async () => {
  const c = computer({ ...next, ...installed, "app/layout.jsx": LAYOUT(), ".cursor/mcp.json": `{\n  // team\n  "mcpServers": { "other": { "command": "x", "env": { "TOKEN": "hunter2222" } } }\n}\n` });
  await inside(c, async (context) => {
    const before = c.snapshot(), first = await diagnose(context); assert.deepEqual(labels(first), ["agents"]);
    const said: string[] = [], no = await repairAll(context, first, async () => false, (t) => said.push(t)); assert.equal(no.changed, 0); assert.deepEqual(c.snapshot(), before);
    const text = said.join("\n"); for (const part of ["Issue", "Change", "Files", ".cursor/mcp.json", "app/layout.jsx", "+ ", "Skipped"]) assert.ok(text.includes(part), part); assert.ok(!text.includes("hunter2222"));
    // Yes to the editor only.
    const some = await repairAll(context, first, async () => said.at(-1)!.includes("layout"), (t) => said.push(t)); assert.equal(some.changed, 1); assert.equal(c.read(".cursor/mcp.json"), before[join(c.app, ".cursor/mcp.json")]); assert.deepEqual(labels(some.now), ["agents"]);
    assert.equal(c.read("app/layout.jsx"), LAYOUT().replace("      </body>", `        {process.env.NODE_ENV === "development" && <script src="http://localhost:4871/bluekit.js" async />}\n      </body>`));
    const all = await repairAll(context, some.now, async () => true, () => {}); assert.equal(all.changed, 1); assert.deepEqual(labels(all.now), []); assert.deepEqual(all.now.repairs, []);
    const config = c.read(".cursor/mcp.json"); assert.ok(config.includes("// team") && config.includes("hunter2222") && config.includes("bluekit"));
    // Nothing left, so nothing asked.
    const settled = c.snapshot(); await repairAll(context, await diagnose(context), async () => assert.fail("It asked again."), () => {}); assert.deepEqual(c.snapshot(), settled);
  });
});
test("fix: old references, copies and private entries", async () => {
  const c = computer({ ...next, ".mcp.json": mcp({ command: "node", args: ["/gone/bluekit/bin/bluekit.mjs"], env: { MINE: "1" } }, { blue: HERE, other: { command: "x" } }) });
  c.put(c.home, { ".claude.json": JSON.stringify({ numStartups: 2, projects: { [c.app]: { allowedTools: ["a"], mcpServers: { bluekit: { command: "npx", args: ["-y", `${about.name}@0.0.1`] }, keep: { command: "k" } } } } }, null, 2) });
  await inside(c, async (context) => {
    const asked: string[] = [], { changed, now } = await repairAll(context, await diagnose(context), async () => true, (t) => asked.push(t)); assert.equal(changed, 3, asked.join("\n")); assert.deepEqual(labels(now), []);
    assert.match(asked.join("\n"), /\.claude\.json \(your own settings, outside this project\)/);
    assert.deepEqual(JSON.parse(c.read(".mcp.json")), { mcpServers: { bluekit: { type: "stdio", ...HERE, env: { MINE: "1" } }, other: { command: "x" } } });
    assert.deepEqual(JSON.parse(readFileSync(join(c.home, ".claude.json"), "utf8")), { numStartups: 2, projects: { [c.app]: { allowedTools: ["a"], mcpServers: { keep: { command: "k" } } } } });
  });
});
test("fix: a file that changed in the meantime is left alone, and without a terminal nothing is written", async () => {
  const c = computer({ ...next, "app/layout.jsx": LAYOUT(), ".cursor/mcp.json": "{}" });
  await inside(c, async (context) => { const { changed } = await repairAll(context, await diagnose(context), async () => { c.put(c.app, { ".cursor/mcp.json": `{"a":1}`, "app/layout.jsx": "export {};" }); return true; }, () => {}); assert.equal(changed, 0); assert.equal(c.read(".cursor/mcp.json"), `{"a":1}`); });
  const d = computer({ ...next, ".cursor/mcp.json": "{}" }), before = d.snapshot(), r = d.run(["--fix"]); assert.equal(r.status, 1); assert.match(r.stdout, /in a terminal/); assert.match(r.stdout, /Nothing was changed/); assert.deepEqual(d.snapshot(), before);
});
test("fix: adds the editor in the right place for each framework, or leaves it to the person", () => {
  const app = (framework: App["framework"], files: App["files"]) => ({ folder: "/a", app: "/a", part: "", packageJson: {}, framework, frameworkName: "", manager: "npm", files }) as App;
  assert.match(addEditor(app("vite", [{ path: "src/main.tsx", content: `import "./a.css";\nrun();` }]), 4747)!.after, /run\(\);\n\nif \(import\.meta\.env\.DEV\) \{/);
  assert.match(addEditor(app("react-router", [{ path: "app/root.tsx", content: LAYOUT() }]), 4747)!.after, /import\.meta\.env\.DEV && <script/); assert.match(addEditor(app("next-pages", [{ path: "pages/_document.jsx", content: LAYOUT() }]), 4747)!.after, /NODE_ENV/);
  assert.match(addEditor(app("next-app", [{ path: "app/layout.jsx", content: "export default ({ children }) => <html><body>{children}</body></html>;" }]), 5000)!.after, /\{children\}\{process.*5000\/bluekit\.js" async \/>\}<\/body>/);
  assert.equal(addEditor(app("next-app", [{ path: "app/layout.jsx", content: "export default ({ children }) => children;" }]), 4747), null); assert.equal(addEditor(app("next-app", [{ path: "app/layout.jsx", content: "<<<" }]), 4747), null); assert.equal(addEditor(app("next-pages", [{ path: "pages/_app.jsx", content: LAYOUT() }]), 4747), null); assert.equal(addEditor(app("other", []), 4747), null);
});
test("fix: stopping halfway keeps what was agreed, and says so", async () => {
  const c = computer({ ...next, ...installed, "app/layout.jsx": LAYOUT(), ".cursor/mcp.json": "{}" });
  await inside(c, async (context) => { let asked = 0; const r = await repairAll(context, await diagnose(context), async () => { if (asked++) throw new Stopped("Stopped."); return true; }, () => {}); assert.deepEqual([r.changed, r.stopped], [1, true]); assert.ok(c.read(".cursor/mcp.json").includes("bluekit")); assert.equal(c.read("app/layout.jsx"), LAYOUT()); });
});
test("privacy: keys never reach a report", () => {
  for (const secret of ["sk-ant-abc123def456ghi", "ghp_abcdefghijklmnopqrstu", "eyJhbGciOi.eyJzdWIiOi.abc", "AKIAIOSFODNN7EXAMPLE"]) assert.ok(!redact(`node x ${secret} y`).includes(secret), secret);
  assert.equal(redact(`--api-key hunter22 PASSWORD=hunter22 "token": "hunter22" https://me:hunter22@x.y Authorization: Bearer hunter22hunter22`).includes("hunter22"), false);
  for (const fine of ["Rename or remove it, then run: npx bluekitmcp init", "http://localhost:4747/bluekit.js", "claude mcp remove bluekit --scope local"]) assert.equal(redact(fine), fine);
  const c = computer({ ...next, ".mcp.json": mcp({ command: "npx", args: ["-y", `${about.name}@0.0.1`, "--api-key", "hunter2222"], env: { SECRET: "hunter3333" } }) }), all = c.run(["--verbose"]).stdout + c.run(["--json"]).stdout + c.run(["--fix"]).stdout;
  assert.ok(!/hunter/.test(all)); assert.ok(!all.includes(c.home), "It shows the home folder."); assert.ok(all.includes("~/code/app"));
});
test("doctor: a phone app isn't a mistake, and its project's web pages are checked", () => {
  const phone = `{"dependencies":{"expo":"57","react":"19","react-native":"0.86"}}`, base = { ".git/HEAD": "", "package.json": `{"workspaces":["apps/*"]}`, "package-lock.json": "{}", "apps/mobile/package.json": phone, "apps/mobile/node_modules/react/package.json": `{"version":"19.0.0"}`, "apps/mobile/src/app.tsx": "export default () => null;", ".mcp.json": mcp(HERE) };
  const page = (script = "") => `<!doctype html><html><body><h1>Hi</h1>${script}</body></html>`, local = `<script>if (/^(localhost|127\\.0\\.0\\.1)$/.test(location.hostname)) document.head.append(Object.assign(document.createElement("script"), { src: "http://localhost:4871/uiwise.js" }));</script>`;
  // No web pages at all.
  const alone = computer(base), a = alone.json(); assert.equal(a.status, 0, JSON.stringify(a.data.checks)); assert.equal(a.data.summary.errors, 0); assert.equal(a.get("web")!.status, "NOT_APPLICABLE"); assert.equal(a.get("framework")!.title, "Expo detected"); assert.equal(a.get("editor")!.status, "NOT_APPLICABLE"); assert.match(a.get("editor")!.detail!, /has none/); assert.deepEqual(a.data.repairs, []);
  // People see why, without asking for more, and nothing suggests adding it to the phone app.
  const text = alone.run().stdout; assert.match(text, /aren't for this phone app/); assert.match(text, /isn't for phone screens/); assert.ok(!/Set up BlueKit|bluekit\.dev\/docs\/connect/.test(text));
  // A landing page beside it, from the top, from the page's folder and from the app's.
  const c = computer({ ...base, "landing/public/index.html": page(local) });
  for (const cwd of [c.app, join(c.app, "landing"), join(c.app, "apps/mobile")]) { const r = c.json({ cwd }); assert.equal(r.status, 0); assert.match(r.get("editor")!.title, /landing\/public\/index\.html/); assert.equal(r.get("editor-production")!.status, "PASS"); assert.equal(r.get("editor-service")!.status, "WARNING"); assert.equal(r.get("editor-duplicate"), undefined); }
  c.put(c.app, { "landing/public/about.html": page(local) }); assert.equal(c.json().get("editor-duplicate"), undefined);
  c.put(c.app, { "landing/public/about.html": page(local + local) }); assert.equal(c.json().get("editor-duplicate")!.status, "WARNING");
  c.put(c.app, { "landing/public/about.html": page(`<script src="http://localhost:4871/bluekit.js"></script>`) }); const live = c.json(); assert.equal(live.status, 1); assert.equal(live.get("editor-production")!.status, "FAIL"); assert.match(live.get("editor-production")!.detail!, /about\.html/);
  const without = computer({ ...base, "landing/index.html": page() }).json(); assert.equal(without.status, 0); assert.match(without.get("editor")!.fix!, /landing\/index\.html/);
});
test("doctor: a web app beside a phone app is the one that's checked", () => {
  const phone = `{"dependencies":{"expo":"57","react":"19","react-dom":"19","react-native":"0.86","react-native-web":"0.21"}}`, c = computer({ ".git/HEAD": "", "package.json": "{}", "apps/mobile/package.json": phone, "apps/web/package.json": `{"dependencies":{"next":"16","react":"19","react-dom":"19","react-native":"0.86"}}`, "apps/web/app/layout.jsx": LAYOUT(DEV), ".mcp.json": mcp(HERE) });
  const { data, get } = c.json(); assert.equal(data.project.app, "apps/web"); assert.equal(get("web"), undefined); assert.equal(get("apps"), undefined); assert.equal(get("editor")!.status, "PASS");
  const own = c.json({ cwd: join(c.app, "apps/mobile") }); assert.equal(own.data.project.app, "apps/mobile"); assert.equal(own.get("web")!.status, "NOT_APPLICABLE"); assert.match(own.get("web")!.fix!, /--folder \.\.\/web/);
});
