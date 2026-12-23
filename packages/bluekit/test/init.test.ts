import { after, test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseJson } from "jsonc-parser";
import { parse as readToml } from "smol-toml";
import { CLIENTS, readClients } from "../src/clients.ts";
import { editConfig, type Edit } from "../src/config-edit.ts";

const BIN = fileURLToPath(new URL("../bin/bluekit.mjs", import.meta.url)), NAME = "bluekitmcp", NPX = { command: "npx", args: ["-y", NAME] }, HERE = { command: "node", args: [realpathSync(BIN)] };
const parseToml = (text: string) => structuredClone(readToml(text)) as Record<string, any>; // As plain objects.
const root = realpathSync(mkdtempSync(join(tmpdir(), "bluekit init "))); let count = 0;
after(() => rmSync(root, { recursive: true, force: true }));
/** A made-up home folder with a project in it, so nothing here can reach real settings. */
function computer(files: Record<string, string> = {}, folder = "code/app") {
  const home = join(root, `home ${++count}`), app = join(home, folder); mkdirSync(app, { recursive: true });
  for (const [path, content] of Object.entries({ [`${folder}/package.json`]: "{}", ...files })) { mkdirSync(dirname(join(home, path)), { recursive: true }); writeFileSync(join(home, path), content); }
  const env = { ...process.env, HOME: home, USERPROFILE: home, CLAUDE_CONFIG_DIR: "", CODEX_HOME: "", COPILOT_HOME: "" };
  const init = (args: string[] = [], cwd = app, more = {}) => spawnSync(process.execPath, [BIN, "init", ...args], { cwd, env: { ...env, ...more }, encoding: "utf8", input: "" });
  const all = (at = home): string[] => readdirSync(at, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? all(join(at, f.name)) : [join(at, f.name)]));
  return { home, app, env, init, read: (path: string) => readFileSync(join(home, path), "utf8"), snapshot: () => Object.fromEntries(all().map((f) => [f, readFileSync(f, "utf8")])) };
}
const json = (before: string | null, place = CLIENTS.claude.project) => editConfig(before, place, NPX, NAME), toml = (before: string | null) => editConfig(before, CLIENTS.codex.project, NPX, NAME);
const textOf = (edit: Edit, status: string) => { assert.equal(edit.status, status, JSON.stringify(edit)); return (edit as { text: string }).text; };

test("init: creates each agent's file in the project, and nothing outside it", () => {
  const c = computer(), before = c.snapshot(), r = c.init(["--client", "claude", "--client", "cursor,codex", "--client", "vscode", "--yes"]);
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(parseJson(c.read("code/app/.mcp.json")), { mcpServers: { bluekit: { type: "stdio", ...HERE } } });
  assert.deepEqual(parseJson(c.read("code/app/.cursor/mcp.json")), { mcpServers: { bluekit: { type: "stdio", ...HERE } } });
  assert.deepEqual(parseToml(c.read("code/app/.codex/config.toml")), { mcp_servers: { bluekit: { startup_timeout_sec: 60, ...HERE } } });
  assert.deepEqual(Object.keys(c.snapshot()).filter((f) => !(f in before)).map((f) => f.slice(c.app.length + 1).replaceAll("\\", "/")).sort(), [".codex/config.toml", ".cursor/mcp.json", ".mcp.json"]);
  assert.match(r.stdout, /\.mcp\.json {2}\(new file, for Claude Code, VS Code and GitHub Copilot\)/); // One entry that both read.
  assert.match(r.stdout, /Use BlueKit to list available button components\./);
  // Again: nothing to do.
  const now = c.snapshot(), again = c.init(["--client", "claude,cursor,codex,vscode", "--yes"]);
  assert.equal(again.status, 0); assert.equal(again.stdout.match(/already connected in/g)!.length, 3); assert.deepEqual(c.snapshot(), now);
});
test("init: shows the change and writes nothing without a yes", () => {
  const c = computer({ "code/app/.cursor/mcp.json": `{"mcpServers":{"mine":{"command":"x","env":{"TOKEN":"very-secret"}}}}` }), before = c.snapshot();
  const dry = c.init(["--dry-run"]); assert.equal(dry.status, 0); assert.match(dry.stdout, /dry run/); assert.match(dry.stdout, /1 other server \(mine\)/);
  const bare = c.init(["--client", "cursor"]); assert.equal(bare.status, 1); assert.match(bare.stdout, /--yes/); assert.match(bare.stdout, /\+ /);
  for (const r of [dry, bare]) assert.ok(!r.stdout.includes("very-secret"), "The preview shows someone's secret.");
  assert.deepEqual(c.snapshot(), before);
});
test("init: your own settings only change with --scope user", () => {
  const c = computer({ ".claude.json": `{"numStartups":3,"projects":{"/a":{"x":1}},"mcpServers":{"other":{"type":"http","url":"https://x.y"}}}`, ".codex/config.toml": `model = "o"\n` }), claude = c.read(".claude.json");
  assert.equal(c.init(["--client", "claude,codex", "--yes"]).status, 0); assert.equal(c.read(".claude.json"), claude); assert.equal(c.read(".codex/config.toml"), `model = "o"\n`);
  const d = computer({ ".claude.json": claude }), r = d.init(["--client", "claude,codex,cursor,vscode", "--scope", "user", "--yes"]); assert.equal(r.status, 0, r.stdout + r.stderr); assert.match(r.stdout, /outside this project/);
  assert.deepEqual(parseJson(d.read(".claude.json")), { ...JSON.parse(claude), mcpServers: { ...JSON.parse(claude).mcpServers, bluekit: { type: "stdio", ...HERE } } });
  assert.deepEqual(parseJson(d.read(".copilot/mcp-config.json")), { mcpServers: { bluekit: { type: "local", tools: ["*"], ...HERE } } });
  assert.ok(d.read(".codex/config.toml").includes("[mcp_servers.bluekit]") && d.read(".cursor/mcp.json").includes("bluekit")); assert.deepEqual(readdirSync(d.app), ["package.json"]);
  if (process.platform !== "win32") assert.equal(statSync(join(d.home, ".cursor/mcp.json")).mode & 0o777, 0o600);
  // A project then needs no second entry, unless they ask for one.
  const more = d.init(["--client", "cursor", "--yes"]); assert.match(more.stdout, /already connected for all your projects/); assert.deepEqual(readdirSync(d.app), ["package.json"]);
  d.init(["--client", "cursor", "--scope", "project", "--yes"]); assert.ok(existsSync(join(d.app, ".cursor/mcp.json")));
  // Folders people have moved.
  const e = computer(); e.init(["--client", "claude,codex,vscode", "--scope", "user", "--yes"], e.app, { CLAUDE_CONFIG_DIR: join(e.home, "a"), CODEX_HOME: join(e.home, "b"), COPILOT_HOME: join(e.home, "c") });
  for (const f of ["a/.claude.json", "b/config.toml", "c/mcp-config.json"]) assert.ok(existsSync(join(e.home, f)), f);
});
test("init: finds the project from a folder inside it, and never uses the home folder", () => {
  const c = computer({ "code/app/src/deep/x.ts": "" }); c.init(["--client", "claude", "--yes"], join(c.app, "src/deep")); assert.ok(existsSync(join(c.app, ".mcp.json")));
  const big = computer({ "repo/.git/HEAD": "", "repo/apps/web/package.json": "{}" }, "repo"), web = join(big.home, "repo/apps/web");
  const r = big.init(["--client", "claude", "--dry-run"], web); assert.match(r.stdout, /whole repository/); assert.match(r.stdout, /--folder \./);
  big.init(["--client", "claude", "--folder", ".", "--yes"], web); assert.ok(existsSync(join(web, ".mcp.json")) && !existsSync(join(big.home, "repo/.mcp.json")));
  const lost = computer({ "package.json": "{}", "empty/x": "" }); // A package.json in the home folder isn't a project.
  for (const at of [lost.home, join(lost.home, "empty")]) { const no = lost.init(["--client", "claude", "--yes"], at); assert.equal(no.status, 1); assert.match(no.stderr, /no project here/); }
  assert.match(lost.init(["--client", "claude", "--folder", "~nope"]).stderr, /no folder/); assert.match(lost.init(["--client", "claude", "--folder", lost.home]).stderr, /not your home folder/);
});
test("init: finds the agents a project uses, and asks for a name when it can't", () => {
  const c = computer({ "code/app/CLAUDE.md": "", "code/app/.codex/config.toml": "" }), r = c.init(["--dry-run"]); assert.match(r.stdout, /Claude Code/); assert.match(r.stdout, /Codex/); assert.doesNotMatch(r.stdout, /Cursor/);
  const none = computer({ ".claude.json": "{}" }).init(["--yes"]); assert.equal(none.status, 1); assert.match(none.stderr, /--client claude/);
  assert.deepEqual(readClients(["Claude, copilot", "grok", "claude"]), ["claude", "vscode", "cursor"]); assert.throws(() => readClients(["zed"]), /--client other/);
  const other = computer(), said = other.init(["--client", "other"]); assert.equal(said.status, 0); assert.match(said.stdout, /"mcpServers"/); assert.deepEqual(readdirSync(other.app), ["package.json"]);
  assert.equal(computer().init(["--agent", "claude", "--yes"]).status, 0); // The older word.
});
test("init: leaves broken, linked and unreadable files alone, and still does the others", () => {
  const c = computer({ "code/app/.mcp.json": `{ "mcpServers": { "a": `, "code/app/.codex/config.toml": `[mcp_servers\n`, "shared/mcp.json": "{}" });
  mkdirSync(join(c.app, ".cursor")); try { symlinkSync(join(c.home, "shared/mcp.json"), join(c.app, ".cursor/mcp.json")); } catch { /* Windows may not allow links. */ return; }
  const before = c.snapshot(), r = c.init(["--client", "claude,codex,cursor", "--yes"]);
  assert.equal(r.status, 1); assert.match(r.stdout, /isn't valid JSON \(line 1/); assert.match(r.stdout, /isn't valid TOML \(line 1/); assert.match(r.stdout, /outside this project/); assert.match(r.stdout, /To add BlueKit yourself/); assert.deepEqual(c.snapshot(), before);
  const d = computer({ "code/app/.mcp.json": "[]" }), s = d.init(["--client", "claude,cursor", "--yes"]); assert.equal(s.status, 1); assert.equal(d.read("code/app/.mcp.json"), "[]"); assert.ok(d.read("code/app/.cursor/mcp.json").includes("bluekit"));
  const e = computer(); mkdirSync(join(e.app, ".mcp.json")); const t = e.init(["--client", "claude", "--yes"]); assert.equal(t.status, 1); assert.match(t.stdout, /couldn't read it/); assert.equal(t.stderr, "");
});
test("init: keeps permissions, follows links inside your own folder, and leaves no temporary files", { skip: process.platform === "win32" }, () => {
  const c = computer({ "dotfiles/claude.json": "{}\n" }); chmodSync(join(c.home, "dotfiles/claude.json"), 0o640); symlinkSync(join(c.home, "dotfiles/claude.json"), join(c.home, ".claude.json"));
  assert.equal(c.init(["--client", "claude", "--scope", "user", "--yes"]).status, 0);
  assert.ok(c.read("dotfiles/claude.json").includes("bluekit")); assert.equal(statSync(join(c.home, "dotfiles/claude.json")).mode & 0o777, 0o640); assert.deepEqual(readdirSync(join(c.home, "dotfiles")), ["claude.json"]);
});
test("init: says when an older or private entry gets in the way, and never adds a second one", () => {
  const c = computer(); writeFileSync(join(c.home, ".claude.json"), JSON.stringify({ projects: { [c.app]: { mcpServers: { bluekit: { command: "node", args: ["/old/bluekit/bin/bluekit.mjs"] } } } } }));
  assert.match(c.init(["--client", "claude", "--yes"]).stdout, /claude mcp remove bluekit --scope local/);
  const v = computer({ "code/app/.vscode/mcp.json": `{\n  // mine\n  "servers": { "bluekit": { "command": "npx", "args": ["-y", "${NAME}@0.0.9"] } }\n}` }), r = v.init(["--client", "vscode", "--yes"]);
  assert.equal(r.status, 0); assert.ok(!existsSync(join(v.app, ".mcp.json"))); assert.match(v.read("code/app/.vscode/mcp.json"), /\/\/ mine/); assert.match(r.stdout, new RegExp(`- npx -y ${NAME}@0\\.0\\.9`));
});

test("json: adds to a file and keeps its comments, order, spacing and line ends", () => {
  const before = `// Our servers\n{\n    /* the team's */\n    "zed": [1,2,  3],\n    "mcpServers": {\n        "b": { "command": "x" }, // keep\n        "a": { "command": "y", "env": { "K": "v" } },\n    },\n    "last": true\n}\n`;
  const after = textOf(json(before), "added");
  for (const line of before.split("\n")) assert.ok(after.includes(line.trim()), line);
  assert.deepEqual(parseJson(after, [], { allowTrailingComma: true }).mcpServers.bluekit, { type: "stdio", ...NPX }); assert.equal((json(after) as Edit).status, "same");
  for (const text of ["", "  \n", "{}", `{"a":1}`, `{\n\t"mcpServers": {}\n}`]) assert.deepEqual(parseJson(textOf(json(text), "added")).mcpServers, { bluekit: { type: "stdio", ...NPX } }, text);
  // Taking the new lines out again gives back the same file, apart from one comma.
  for (const text of [`{\n  "mcpServers": {\n    "a": { "command":"y" } // why a\n  }\n}\n`, `{\n  "mcpServers": {\n    // nothing yet\n  }\n}\n`, `{\n\t"x": [ 1,2 ]\n}`, before]) {
    const lines = new Set(textOf(json(text), "added").split("\n").map((l) => l.trimEnd())); for (const line of text.split("\n")) assert.ok(lines.has(line.trimEnd()) || lines.has(line.replace(/( \/\/.*)?$/, ",$1")), line);
  }
  assert.equal(textOf(json(`{"mcpServers":{"a":{"command":"y"}}}`), "added"), `{"mcpServers":{"a":{"command":"y"}, "bluekit": ${JSON.stringify({ type: "stdio", ...NPX })}}}`);
  const windows = textOf(json(`\uFEFF{\r\n  "a": 1\r\n}\r\n`), "added"); assert.ok(windows.startsWith("\uFEFF{") && !/[^\r]\n/.test(windows));
});
test("json: updates only its own command, and keeps what you added to the entry", () => {
  const before = `{\n  "mcpServers": {\n    "bluekit": {\n      // my port\n      "env": { "BLUEKIT_PORT": "5000" },\n      "command": "node",\n      "args": ["/Users/me/bluekit/packages/bluekit/bin/bluekit.mjs"],\n      "disabled": true\n    }\n  }\n}`;
  const edit = json(before), after = textOf(edit, "updated"); assert.deepEqual(parseJson(after).mcpServers.bluekit, { env: { BLUEKIT_PORT: "5000" }, ...NPX, disabled: true, type: "stdio" }); assert.match(after, /\/\/ my port/); assert.equal(after.match(/"bluekit":/g)!.length, 1);
  assert.deepEqual((edit as any).kept, ["env", "disabled"]); assert.deepEqual(json(after), { status: "same", off: true });
  for (const args of [["-y", NAME], ["-y", `${NAME}@latest`]]) { assert.equal(json(JSON.stringify({ mcpServers: { bluekit: { type: "stdio", command: "npx", args } } })).status, "same"); assert.equal(json(JSON.stringify({ mcpServers: { bluekit: { type: "stdio", command: "cmd", args: ["/c", "npx", ...args] } } })).status, "same"); }
});
test("json: refuses what it can't change safely", () => {
  for (const [text, why] of [[`{"mcpServers":[]}`, /list of named/], [`{"mcpServers":{"bluekit":{"command":"else"}}}`, /different server/], [`{"mcpServers":{"bluekit":{"url":"https://x"}}}`, /different server/], [`{"a":}`, /valid JSON/], [`"x"`, /settings object/], [`{"mcpServers":{},"mcpServers":{"a":{}}}`, /BlueKit couldn't/]] as const) { const edit = json(text); assert.equal(edit.status, "left", text); assert.match((edit as any).why, why); }
});
test("toml: adds, updates and keeps everything else as it was", () => {
  const before = `# mine\nmodel = "x"   # fast\n\n[mcp_servers.other]\ncommand = "y"\n\n[projects."/a b"]\ntrust_level = "trusted"`, after = textOf(toml(before), "added");
  assert.ok(after.startsWith(`${before}\n\n[mcp_servers.bluekit]\n`)); assert.deepEqual(parseToml(after), { ...parseToml(before), mcp_servers: { other: { command: "y" }, bluekit: { startup_timeout_sec: 60, ...NPX } } }); assert.equal(toml(after).status, "same");
  const old = `[mcp_servers.bluekit]\n# my note\ncommand = 'node' # was a clone\nargs = [\n  "/x/bluekit/bin/bluekit.mjs",\n]\nstartup_timeout_sec = 20\n\n[mcp_servers.bluekit.env]\nBLUEKIT_PORT = "5000"\n\n[other]\na = 1\n`, next = textOf(toml(old), "updated");
  assert.deepEqual(parseToml(next), { mcp_servers: { bluekit: { ...NPX, startup_timeout_sec: 20, env: { BLUEKIT_PORT: "5000" } } }, other: { a: 1 } }); for (const keep of ["# my note", "# was a clone", "[other]\na = 1\n"]) assert.ok(next.includes(keep), keep);
  assert.deepEqual((parseToml(textOf(toml(`[mcp_servers]\nfoo = { command = "x" }`), "added")) as any).mcp_servers.foo, { command: "x" });
  const windows = textOf(toml(`a = 1\r\n`), "added"); assert.ok(!/[^\r]\n/.test(windows));
});
test("toml: refuses what it can't change safely", () => {
  for (const text of [`mcp_servers = { a = { command = "x" } }`, `mcp_servers = 1`, `[mcp_servers.bluekit]\ncommand = "else"`, `[mcp_servers.bluekit]\nurl = "https://x"`, `[mcp_servers]\nbluekit = { command = "npx", args = ["-y", "${NAME}@0.0.1"] }`, `a = `]) assert.equal(toml(text).status, "left", text);
  assert.deepEqual(toml(`[mcp_servers.bluekit]\nenabled = false\ncommand = "npx"\nargs = ["-y", "${NAME}"]`), { status: "same", off: true });
});
