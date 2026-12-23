import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { AGENTS, editJson, editToml } from "../src/init.ts";

/** Packs the package the way npm publish does, installs it in an empty project far from this repository, and runs that copy. */
const PACKAGE = fileURLToPath(new URL("..", import.meta.url)), about = JSON.parse(readFileSync(join(PACKAGE, "package.json"), "utf8"));
const root = realpathSync(mkdtempSync(join(tmpdir(), "bluekit pack ")));
const app = join(root, "my app");
// npm passes its own options on, such as dry-run, which would change what the npm commands below do.
const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !/^npm_(config|package|lifecycle)_/i.test(key))) as NodeJS.ProcessEnv;
const npm = (args: string[], cwd: string) => {
  const cli = process.env.npm_execpath?.endsWith(".js") ? process.env.npm_execpath : null;
  const run = cli ? spawnSync(process.execPath, [cli, ...args], { cwd, env, encoding: "utf8" }) : spawnSync("npm", args, { cwd, env, encoding: "utf8", shell: process.platform === "win32" });
  assert.equal(run.status, 0, run.stderr);
  return run.stdout;
};
let packed: { filename: string; size: number; unpackedSize: number; files: { path: string }[] }, installed: string, bin: string;
before(() => {
  mkdirSync(app, { recursive: true });
  writeFileSync(join(app, "package.json"), `{"name":"my-app","private":true}`);
  const answer = JSON.parse(npm(["pack", "--json", "--ignore-scripts", "--pack-destination", root], PACKAGE));
  packed = Array.isArray(answer) ? answer[0] : Object.values(answer)[0] as typeof packed;
  // Offline, so this fails if the package turns out to need anything that isn't in it.
  npm(["install", "--offline", "--no-audit", "--no-fund", "--no-save", join(root, readdirSync(root).find((f) => f.endsWith(".tgz"))!)], app);
  writeFileSync(join(app, "package.json"), `{"name":"my-app","dependencies":{"react":"19"}}`); writeFileSync(join(app, "App.jsx"), "export const App = () => <main />;");
  installed = join(app, "node_modules", ...about.name.split("/")); bin = join(installed, "bin/bluekit.mjs");
});
after(() => rmSync(root, { recursive: true, force: true }));
const run = (args: string[], cwd = app) => spawnSync(process.execPath, [bin, ...args], { cwd, env, encoding: "utf8", input: "" });

test("package: holds only what it needs", () => {
  assert.deepEqual(packed.files.map((f) => f.path).filter((p) => !/^LICEN[CS]E/.test(p)).sort(), ["README.md", "bin/bluekit.mjs", "dist/THIRD_PARTY_LICENSES.txt", "dist/cli.mjs", "package.json"]);
  assert.ok(packed.size < 1_200_000, `${packed.size} bytes is a lot to download.`);
  const code = readFileSync(join(installed, "dist/cli.mjs"), "utf8");
  const here = fileURLToPath(new URL("../../..", import.meta.url));
  assert.ok(!code.includes(here) && !code.includes(JSON.stringify(here).slice(1, -1)), "It holds a path from this computer.");
  assert.doesNotMatch(code, /-----BEGIN [A-Z ]*PRIVATE KEY|\bAKIA[0-9A-Z]{16}\b|\bnpm_[A-Za-z0-9]{36}\b|\bgh[pousr]_[A-Za-z0-9]{36}\b|\bAIza[\w-]{35}\b/);
  const tiers = [...code.matchAll(/^ +(?:"tier"|tier): "(\w+)"/gm)].map(([, tier]) => tier).filter((tier) => tier !== "plan" /* a synonym in the search words */); assert.ok(tiers.length >= 40 && tiers.every((tier) => tier === "free"), `It holds something that isn't free. ${[...new Set(tiers)]}`);
  assert.ok(!code.includes("sourceMappingURL"));
});
test("package: needs nothing else, and says what it needs from Node.js", () => {
  assert.equal(about.dependencies, undefined); assert.equal(about.private, undefined); assert.equal(about.publishConfig.access, "public");
  assert.deepEqual(readdirSync(join(app, "node_modules")).filter((f) => !f.startsWith(".")), [about.name.split("/")[0]]);
  const site = JSON.parse(readFileSync(new URL("../../../package.json", import.meta.url), "utf8"));
  assert.ok(site.engines.node.startsWith(`^${about.engines.node.match(/[\d.]+/)[0]}`), "The repository and the package ask for different versions of Node.js.");
  // Every bare import left in the program has to be part of Node.js itself.
  for (const [, from] of readFileSync(join(installed, "dist/cli.mjs"), "utf8").matchAll(/^import [^"'`]*?from "([^"]+)";$/gm)) assert.match(from, /^(node:|https?$|process$|fs$|path$|url$|crypto$|stream$)/, from);
});
test("package: the name is the same everywhere", () => {
  for (const path of ["../README.md", "../../../README.md"]) for (const [, name] of readFileSync(new URL(path, import.meta.url), "utf8").matchAll(/npx (?:-y )?(@?[\w./-]*(?:bluekit|mcp)[\w./-]*)(?=[ `\n"])/g)) assert.equal(name, about.name, path);
});
test("command: help, version and mistakes", () => {
  const help = run(["--help"]); assert.equal(help.status, 0); assert.ok(help.stdout.includes(`npx ${about.name} init`)); assert.equal(help.stderr, "");
  for (const flag of ["--version", "-v"]) assert.equal(run([flag]).stdout.trim(), about.version);
  for (const wrong of [["nope"], ["--nope"], ["init", "extra"], ["--agent", "claude"]]) { const r = run(wrong); assert.equal(r.status, 1, wrong.join(" ")); assert.equal(r.stdout, ""); assert.match(r.stderr, /--help/); }
});

const start = async (port: number, cwd = app) => { const client = new Client({ name: "test", version: "1" }); await client.connect(new StdioClientTransport({ command: process.execPath, args: [bin], cwd, env: { ...env, BLUEKIT_PORT: String(port) } as Record<string, string>, stderr: "ignore" })); return client; };
test("server: the installed copy answers an agent, gives code and serves the editor", async () => {
  const client = await start(4881);
  try {
    assert.equal(client.getServerVersion()!.version, about.version);
    const { tools } = await client.listTools(); assert.equal(tools.length, 19);
    const text = async (name: string, args: object) => ((await client.callTool({ name, arguments: args as Record<string, unknown> })) as any).content[0].text as string;
    assert.equal(JSON.parse(await text("search_components", {})).length, 75);
    assert.match(await text("get_component", { id: "dialog" }), /--- components\/bluekit\/dialog\.jsx/); // No tsconfig.json here, so JavaScript.
    assert.match(await text("get_motion_component", { id: "water-ripple", language: "ts" }), /--- components\/bluekit\/motion-water\.tsx/);
    assert.match(await text("get_guidelines", {}), /BlueKit design skills/);
    assert.match(await text("audit_ui", { files: [{ path: "A.tsx", content: `export const A = () => <img src="/a.png" />;` }] }), /alt/);
    assert.match(await text("analyze_project_structure", {}), /react/i); // Reads the project it runs in, not the package.
    const script = await fetch("http://127.0.0.1:4881/bluekit.js"); assert.equal(script.status, 200); assert.match(script.headers.get("content-type")!, /javascript/);
    const code = await script.text(); assert.ok(code.length > 50_000 && code.includes("data:image/webp") && code.includes("Pick element")); new Function(code);
    assert.equal(((await (await fetch("http://127.0.0.1:4881/status")).json()) as any).bluekit, true);
  } finally { await client.close(); }
});
test("server: writes only protocol messages to stdout, and stops when the agent goes away", async () => {
  const child = spawn(process.execPath, [bin], { cwd: app, env: { ...env, BLUEKIT_PORT: "4882" } });
  let out = "", err = ""; child.stdout.on("data", (d) => (out += d)); child.stderr.on("data", (d) => (err += d));
  const say = (message: object) => child.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", ...message })}\n`);
  const got = async (id: number) => { for (let i = 0; i < 200; i++) { if (out.split("\n").some((l) => l && JSON.parse(l).id === id)) return; await new Promise((r) => setTimeout(r, 50)); } throw new Error(`No answer to ${id}. ${err}`); };
  say({ id: 1, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "t", version: "1" } } }); await got(1);
  say({ method: "notifications/initialized" });
  say({ id: 2, method: "tools/list" }); await got(2);
  say({ id: 3, method: "tools/call", params: { name: "get_changes", arguments: {} } }); await got(3);
  for (const line of out.trim().split("\n")) assert.equal(JSON.parse(line).jsonrpc, "2.0");
  const code = new Promise((resolve) => child.on("exit", resolve));
  child.stdin.end(); assert.equal(await Promise.race([code, new Promise((r) => setTimeout(() => r("still running"), 4000))]), 0);
});
test("server: a taken port is reported on stderr, and the other tools still work", async () => {
  const http = await import("node:http"), other = http.createServer((_, res) => res.end("hello")); await new Promise<void>((r) => other.listen(4883, "127.0.0.1", r));
  const client = await start(4883);
  try { assert.equal((await client.listTools()).tools.length, 19); assert.match(((await client.callTool({ name: "get_changes", arguments: {} })) as any).content[0].text, /4883 is taken/); } finally { await client.close(); other.close(); }
});

const project = (name: string, files: Record<string, string> = {}) => { const folder = join(root, name); mkdirSync(folder); for (const [path, content] of Object.entries({ "package.json": "{}", ...files })) { mkdirSync(join(folder, path, ".."), { recursive: true }); writeFileSync(join(folder, path), content); } return { folder, read: (path: string) => readFileSync(join(folder, path), "utf8") }; };
test("init: finds the agents, adds to their files, and does nothing the second time", () => {
  const { folder, read } = project("several", { "CLAUDE.md": "", ".cursor/mcp.json": `{\n    "mcpServers": {\n        "other": { "command": "x", "env": { "A": "1" } }\n    }\n}\n`, ".vscode/settings.json": "{}", ".codex/config.toml": `model = "x"\n\n[mcp_servers.other]\ncommand = "y"\n` });
  const dry = run(["init", "--dry-run"], folder); assert.match(dry.stdout, /Nothing was changed/); assert.ok(!existsSync(join(folder, ".mcp.json")));
  const first = run(["init"], folder); assert.equal(first.status, 0, first.stderr);
  const want = { command: "npx", args: ["-y", about.name] };
  assert.deepEqual(JSON.parse(read(".mcp.json")), { mcpServers: { bluekit: want } });
  assert.deepEqual(JSON.parse(read(".cursor/mcp.json")), { mcpServers: { other: { command: "x", env: { A: "1" } }, bluekit: want } }); assert.match(read(".cursor/mcp.json"), /\n {4}"mcpServers"/);
  assert.deepEqual(JSON.parse(read(".vscode/mcp.json")), { servers: { bluekit: want } }); assert.equal(read(".vscode/settings.json"), "{}");
  assert.ok(read(".codex/config.toml").startsWith(`model = "x"\n\n[mcp_servers.other]\ncommand = "y"\n\n[mcp_servers.bluekit]`));
  const all = Object.values(AGENTS).map((a) => read(a.file)); const again = run(["init"], folder);
  assert.equal(again.stdout.match(/already connected/g)!.length, 4); assert.deepEqual(Object.values(AGENTS).map((a) => read(a.file)), all);
});
test("init: replaces the old setup from a download, and leaves alone what it can't change safely", () => {
  const old = editJson(`{"mcpServers":{"bluekit":{"command":"node","args":["/Users/me/bluekit/packages/bluekit/bin/bluekit.mjs"],"env":{"BLUEKIT_PORT":"5000"}}}}`, "mcpServers", about.name);
  assert.ok(old.status === "updated"); assert.deepEqual(JSON.parse(old.text).mcpServers.bluekit, { command: "npx", args: ["-y", about.name], env: { BLUEKIT_PORT: "5000" } });
  assert.equal(editJson(`{ // mine\n "servers": {} }`, "servers", about.name).status, "left");
  assert.equal(editJson(`{"mcpServers":{"bluekit":{"command":"something-else"}}}`, "mcpServers", about.name).status, "left");
  assert.equal(editJson(`{"mcpServers":[]}`, "mcpServers", about.name).status, "left");
  assert.equal(editToml(`[mcp_servers]\nfoo = { command = "x" }`, about.name).status, "left");
  assert.equal(editToml(`[mcp_servers.bluekit]\ncommand = "node"`, about.name).status, "left");
  const windows = editJson(`{\r\n  "mcpServers": {}\r\n}\r\n`, "mcpServers", about.name); assert.ok(windows.status === "added" && !/[^\r]\n/.test(windows.text));
});
test("init: asks for help in the right words when it can't tell", () => {
  const { folder } = project("plain"); const unsure = run(["init"], folder); assert.equal(unsure.status, 1); assert.match(unsure.stderr, /--agent claude/);
  assert.match(run(["init", "--agent", "grok"], folder).stderr, /another agent/);
  const empty = join(root, "empty"); mkdirSync(empty); assert.match(run(["init"], empty).stderr, /no package\.json/); assert.deepEqual(readdirSync(empty), []);
  const home = spawnSync(process.execPath, [bin, "init", "--agent", "claude"], { cwd: folder, env: { ...env, HOME: folder, USERPROFILE: folder }, encoding: "utf8" }); assert.match(home.stderr, /not your home folder/);
});
