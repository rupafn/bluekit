import { join } from "node:path";
import { childNodes, parseModule, type Node } from "../intelligence/design/audit/parse.ts";
import { within } from "./server-check.ts";
import type { App, Check, Context, Findings } from "./types.ts";

const ADDRESS = /^(?:https?:)?\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::(\d+))?\/(?:bluekit|uiwise)\.js(?:[?#].*)?$/;
const MENTIONS = /\/(bluekit|uiwise)\.js/;
/** yes: only while developing. no: on the live site too. unknown: behind something we can't read. */
type Guard = "yes" | "no" | "unknown";
export type Injection = { file: string; line: number; port: number | null; guard: Guard };
const isCode = (path: string) => /\.[cm]?[jt]sx?$/.test(path);

type Constants = Map<string, Node>;
const flip = (g: Guard): Guard => (g === "yes" ? "no" : g === "no" ? "yes" : g);
/** Whether a condition is true only while developing. It reads the code, so "a || b" isn't mistaken for "a && b". */
function reads(test: Node, source: string, constants: Constants, deep = 0): Guard {
  const again = (n: Node) => reads(n, source, constants, deep + 1), text = source.slice(test.start, test.end);
  if (deep > 6) return "unknown";
  if (test.type === "ParenthesizedExpression" || test.type === "TSNonNullExpression") return again(test.expression);
  if (test.type === "UnaryExpression" && test.operator === "!") return flip(again(test.argument));
  if (test.type === "LogicalExpression") {
    const both = [again(test.left), again(test.right)];
    if (test.operator === "&&") return both.includes("yes") ? "yes" : both.includes("unknown") ? "unknown" : "no";
    return both.every((g) => g === "yes") ? "yes" : both.includes("no") ? "no" : "unknown";
  }
  if (test.type === "BinaryExpression" && /^[!=]==?$/.test(test.operator)) {
    const word = [test.left, test.right].find((n: Node) => n.type === "StringLiteral")?.value, about = /NODE_ENV|import\.meta\.env\.MODE/.test(text), same = test.operator[0] === "=";
    if (about && (word === "development" || word === "production")) return (word === "development") === same ? "yes" : "no";
    if (/hostname|location\.host/.test(text) && /^(localhost|127\.0\.0\.1)$/.test(word ?? "")) return same ? "yes" : "no";
    return "unknown";
  }
  if (/^import\.meta\.env\.(DEV|PROD)$/.test(text)) return text.endsWith("DEV") ? "yes" : "no";
  if (test.type === "CallExpression" && /hostname|location\.host/.test(text) && /localhost|127/.test(text)) return "yes";
  const value = test.type === "Identifier" && constants.get(test.name);
  return value ? again(value) : "unknown";
}
const leaves = (node: Node | null | undefined): boolean => !!node && (/^(ReturnStatement|ThrowStatement)$/.test(node.type) || (node.type === "BlockStatement" && node.body.some(leaves)));

/** What stands between a piece of code and the live site. The first clear answer wins. */
function guardOf(path: Node[], source: string, constants: Constants): Guard {
  let unknown = false;
  for (let i = path.length - 2; i >= 0; i--) {
    const at = path[i], below = path[i + 1]; let g: Guard | null = null;
    if (at.type === "LogicalExpression" && at.right === below) g = at.operator === "&&" ? reads(at.left, source, constants) : at.operator === "||" ? flip(reads(at.left, source, constants)) : null;
    if ((at.type === "ConditionalExpression" || at.type === "IfStatement") && at.test !== below) g = at.consequent === below ? reads(at.test, source, constants) : flip(reads(at.test, source, constants));
    // An earlier "if this isn't development, stop here".
    if (at.type === "BlockStatement") for (const before of at.body.slice(0, at.body.indexOf(below)) as Node[]) if (before.type === "IfStatement" && leaves(before.consequent)) { const r = flip(reads(before.test, source, constants)); if (r === "yes") g = "yes"; }
    // A Vite plugin that only runs in the development server.
    if (at.type === "ObjectExpression" && at.properties.some((p: Node) => (p.key?.name ?? p.key?.value) === "apply" && p.value?.value === "serve")) g = "yes";
    if (g === "yes") return "yes";
    if (g === "unknown") unknown = true;
  }
  return unknown ? "unknown" : "no";
}
function visit(node: Node, path: Node[], see: (node: Node, path: Node[]) => void) { const here = [...path, node]; see(node, here); for (const child of childNodes(node)) visit(child, here, see); }
const nameOf = (node: Node | null | undefined): string => node?.name?.name ?? node?.name ?? "";

/** Finds every place that really loads the editor. Mentions in comments, text and examples don't count. */
export function findInjections(files: App["files"], entries: string[]): { found: Injection[]; unread: string[] } {
  const found: Injection[] = [], unread: string[] = [], addresses = new Map<string, string>(), trees = new Map<string, { tree: Node; source: string; constants: Constants }>();
  const open = (file: App["files"][number]) => {
    if (trees.has(file.path)) return trees.get(file.path)!;
    try {
      const source = file.content!, tree = parseModule(file.path, source), constants: Constants = new Map();
      visit(tree, [], (n) => { if (n.type === "VariableDeclarator" && n.id.type === "Identifier" && n.init) constants.set(n.id.name, n.init); });
      const all = { tree, source, constants }; trees.set(file.path, all); return all;
    } catch { unread.push(file.path); return null; }
  };
  const text = (node: Node | null | undefined): string | null => {
    if (!node) return null;
    if (node.type === "JSXExpressionContainer") return text(node.expression);
    if (node.type === "StringLiteral") return node.value;
    // A port that's worked out when it runs can't be known here.
    if (node.type === "TemplateLiteral") return node.quasis.map((q: Node) => q.value.cooked).join("").replace(/:\//g, "/");
    if (node.type === "Identifier") return addresses.get(node.name) ?? null;
    return null;
  };
  const code = files.filter((f) => f.content !== undefined && isCode(f.path) && !/\.d\.ts$/.test(f.path)), naming = code.filter((f) => MENTIONS.test(f.content!));
  // Addresses kept in a constant, often in another file.
  for (const f of naming) { const all = open(f); if (all) visit(all.tree, [], (n) => { if (n.type === "VariableDeclarator" && n.id.type === "Identifier") { const t = text(n.init); if (t && ADDRESS.test(t)) addresses.set(n.id.name, t); } }); }
  const names = [...addresses.keys()], loads: (Injection & { exportName: string })[] = [];
  for (const f of code) {
    if (!naming.includes(f) && !names.some((n) => f.content!.includes(n))) continue;
    const all = open(f); if (!all) continue;
    visit(all.tree, [], (n, path) => {
      let address: string | null = null;
      if (n.type === "JSXOpeningElement" && /^script$/i.test(nameOf(n.name))) address = text(n.attributes.find((a: Node) => a.type === "JSXAttribute" && nameOf(a) === "src")?.value);
      else if (n.type === "AssignmentExpression" && (n.left.property?.name ?? n.left.property?.value) === "src") address = text(n.right);
      else if (n.type === "CallExpression" && n.callee.property?.name === "setAttribute" && n.arguments[0]?.value === "src") address = text(n.arguments[1]);
      else if ((n.type === "ObjectProperty" || n.type === "Property") && (n.key?.name ?? n.key?.value) === "src") address = text(n.value);
      const hit = address && ADDRESS.exec(address);
      if (!hit) return;
      const holder = path.find((p) => (p.type === "FunctionDeclaration" && /^[A-Z]/.test(p.id?.name ?? "")) || (p.type === "VariableDeclarator" && /^[A-Z]/.test(p.id?.name ?? "")));
      loads.push({ file: f.path, line: n.loc.start.line, port: hit[1] ? Number(hit[1]) : null, guard: guardOf(path, all.source, all.constants), exportName: holder?.id?.name ?? "" });
    });
  }
  // A small component that adds the editor counts where it's used, because the condition is often there.
  for (const load of loads) {
    const { exportName, ...own } = load;
    if (load.guard === "yes" || entries.includes(load.file) || !exportName) { found.push(own); continue; }
    const uses: Guard[] = [];
    for (const f of code) if (f.path !== load.file && f.content!.includes(`<${exportName}`)) { const all = open(f); if (all) visit(all.tree, [], (n, path) => { if (n.type === "JSXOpeningElement" && nameOf(n.name) === exportName) uses.push(guardOf(path, all.source, all.constants)); }); }
    found.push({ ...own, guard: !uses.length ? "unknown" : uses.includes("no") ? "no" : uses.includes("unknown") ? "unknown" : "yes" });
  }
  for (const f of files) if (f.content !== undefined && /\.html?$/.test(f.path)) {
    const page = f.content.replace(/<!--[\s\S]*?-->/g, (c) => c.replace(/[^\n]/g, " "));
    for (const m of page.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
      const src = /\bsrc\s*=\s*["']?([^"'\s>]+)/i.exec(m[1])?.[1], inline = src ? null : /["'`]((?:https?:)?\/\/[^"'`]+\/(?:bluekit|uiwise)\.js)["'`]/.exec(m[2])?.[1], hit = ADDRESS.exec(src ?? inline ?? "");
      if (hit) found.push({ file: f.path, line: page.slice(0, m.index).split("\n").length, port: hit[1] ? Number(hit[1]) : null, guard: src ? "no" : /hostname|location\.host/.test(m[2]) && /localhost|127/.test(m[2]) ? "yes" : "unknown" });
    }
  }
  return { found, unread: unread.filter((p) => files.some((f) => f.path === p && MENTIONS.test(f.content ?? ""))) };
}

/** The files that every page goes through, for each framework. The first one is where the editor usually goes. */
export function entryPoints({ files, framework }: Pick<App, "files" | "framework">): string[] {
  const all = files.map((f) => f.path), pick = (...tests: RegExp[]) => tests.flatMap((t) => all.filter((p) => t.test(p)));
  const end = "\\.[cm]?[jt]sx?$", app = pick(new RegExp(`^(src/)?app/layout${end}`), new RegExp(`^(src/)?app/\\([^/]+\\)/layout${end}`), new RegExp(`^(src/)?app/\\[[^/]+\\]/layout${end}`)), pages = pick(new RegExp(`^(src/)?pages/_document${end}`), new RegExp(`^(src/)?pages/_app${end}`));
  const plain = [...pick(new RegExp(`^src/(main|index)${end}`)), ...pick(/^index\.html?$/, /^public\/index\.html?$/, new RegExp(`^vite\\.config${end}`))];
  if (framework === "next-app") return app; if (framework === "next-pages") return pages; if (framework === "next-both") return [...app, ...pages];
  if (framework === "react-router") return [...pick(new RegExp(`^(src/)?app/root${end}`)), ...pick(new RegExp(`^(src/)?app/entry\\.client${end}`), new RegExp(`^vite\\.config${end}`))];
  return framework === "vite" ? plain : [...plain, ...pick(/\.astro$/, new RegExp(`(^|/)(root|_?layout|_app|gatsby-(browser|ssr))${end}`, "i"), /\.html?$/)];
}
/** The code to add, for each framework. The same as in the guide. */
export const guarded = (framework: App["framework"], address: string) => (framework.startsWith("next") ? `{process.env.NODE_ENV === "development" && <script src="${address}" async />}` : framework === "react-router" ? `{import.meta.env.DEV && <script src="${address}" async />}`
  : `if (import.meta.env.DEV) {\n  const script = document.createElement("script");\n  script.src = "${address}";\n  document.head.append(script);\n}`);

/** Adds the editor to the app's entry file. Null if there's no safe place, so the person can do it. */
export function addEditor(app: App, port: number): { path: string; before: string; after: string; lines: string[] } | null {
  const address = `http://localhost:${port}/bluekit.js`, code = guarded(app.framework, address), entries = entryPoints(app);
  const file = app.framework === "vite" ? app.files.find((f) => f.path === entries.find((p) => /^src\/(main|index)\./.test(p))) : /^(next-|react-router)/.test(app.framework) ? app.files.find((f) => f.content !== undefined && f.path === entries[0] && !/_app\./.test(f.path)) : undefined;
  if (file?.content === undefined) return null;
  const source = file.content, eol = source.includes("\r\n") ? "\r\n" : "\n"; let after: string;
  try {
    if (app.framework === "vite") { parseModule(file.path, source); after = `${source}${source.endsWith("\n") ? "" : eol}${eol}${code.replaceAll("\n", eol)}${eol}`; }
    else {
      const ends: Node[] = [];
      visit(parseModule(file.path, source), [], (n) => { if (n.type === "JSXElement" && n.closingElement && nameOf(n.openingElement.name) === "body") ends.push(n.closingElement); });
      if (ends.length !== 1) return null;
      const at = ends[0].start, line = source.lastIndexOf("\n", at - 1) + 1, space = source.slice(line, at);
      after = /^[ \t]*$/.test(space) ? `${source.slice(0, line)}${space}  ${code}${eol}${source.slice(line)}` : source.slice(0, at) + code + source.slice(at);
    }
  } catch { return null; }
  // Read it again the way the check does. If it isn't found, and safe, don't offer it.
  const { found } = findInjections([{ path: file.path, content: after }], [file.path]);
  return found.length === 1 && found[0].guard === "yes" && found[0].port === port ? { path: join(app.app, file.path), before: source, after, lines: code.split("\n") } : null;
}

type Seen = "bluekit" | "other" | "nothing";
/** Who answers on a port. */
export async function whoIsOn(port: number): Promise<{ who: Seen; agent: boolean; listening: boolean }> {
  const quiet = { agent: false, listening: false };
  try {
    const response = await fetch(`http://127.0.0.1:${port}/status`, { signal: AbortSignal.timeout(2000) }), body: any = JSON.parse((await response.text()).slice(0, 200_000));
    return body?.bluekit === true ? { who: "bluekit", agent: body.agent === true, listening: body.listening === true } : { who: "other", ...quiet };
  } catch (error) { return { who: (error as any)?.cause?.code === "ECONNREFUSED" ? "nothing" : "other", ...quiet }; }
}
/** Whether the editor's files and its door to the browser work: open to pages on this computer, and closed to the rest. */
export async function checkBridge(port: number, again: string): Promise<Check[]> {
  const checks: Check[] = [], ask = (path: string, origin: string) => within(fetch(`http://127.0.0.1:${port}${path}`, { headers: { origin }, signal: AbortSignal.timeout(5000) }), 6000, "The editor");
  try {
    const file = await ask("/bluekit.js", "http://localhost:3000"), code = await file.text(), whole = file.ok && /javascript/.test(file.headers.get("content-type") ?? "") && code.length > 20_000;
    checks.push(whole ? { id: "editor-files", group: "editor", status: "PASS", title: "Editor files complete", detail: `${Math.round(code.length / 1024)} KB.` } : { id: "editor-files", group: "editor", status: "FAIL", title: "Editor files are missing", fix: again });
    const near = await ask("/status", "http://localhost:3000"), far = await ask("/status", "https://example.com");
    const open = near.headers.get("access-control-allow-origin") === "http://localhost:3000", shut = far.status === 403;
    checks.push(open && shut ? { id: "editor-bridge", group: "editor", status: "PASS", title: "Browser bridge works", detail: "Tested with a temporary copy. It answers pages on this computer and refuses others." } : { id: "editor-bridge", group: "editor", status: "FAIL", title: "Browser bridge doesn't work", fix: again });
  } catch (error) { checks.push({ id: "editor-bridge", group: "editor", status: "FAIL", title: "Browser bridge can't be reached", detail: (error as Error).message, fix: again }); }
  return checks;
}

export async function checkEditor(context: Context, whole: App, ports: number[]): Promise<Findings> {
  // The editor can't run in phone screens, so for a phone app this looks at the web pages beside it.
  const beside = whole.phone && !findInjections(whole.files, entryPoints(whole)).found.length, app: App = beside ? { ...whole, app: whole.folder, part: "", files: whole.pages } : whole;
  const checks: Check[] = [], { me } = context, add = (id: string, status: Check["status"], title: string, more: Partial<Check> = {}) => checks.push({ id, group: "editor", status, title, ...more });
  const entries = entryPoints(app), { found, unread } = findInjections(app.files, entries), where = (i: Injection) => `${i.file}, line ${i.line}`, full = (path: string) => (app.part ? `${app.part}/${path}` : path);
  const repairs: Findings["repairs"] = [], agentPort = ports[0] ?? context.port, port = found.find((i) => i.port)?.port ?? agentPort;
  for (const path of unread) add("editor-unread", "UNVERIFIED", `${full(path)} can't be read`, { detail: "It mentions the editor, but the code has a mistake in it.", fix: "Fix the mistake, then run this again." });

  if (beside && !found.length) {
    const names = app.files.map((f) => f.path).sort((a, b) => a.split("/").length - b.split("/").length), some = names.slice(0, 3).join(", ") + (names.length > 3 ? ` and ${names.length - 3} more` : "");
    add("editor", "NOT_APPLICABLE", "The visual editor isn't for phone screens", { show: true, detail: names.length ? `It can work on this project's web pages: ${some}.` : "It works on web pages, and this project has none.", fix: names.length ? `If you want it there, ask your agent: Set up BlueKit in ${names[0]}, only for local development.` : undefined });
  } else if (!found.length && !unread.length) {
    const change = addEditor(app, agentPort), issue = "The visual editor isn't in this app";
    if (change) repairs.push({ id: "add-editor", issue, change: "Adds one script that only loads while you're developing.", files: [{ path: change.path, before: change.before, after: change.after, personal: false }], preview: change.lines.map((l) => `+ ${l}`) });
    add("editor", "WARNING", issue, { detail: "It's optional. Everything else works without it.", fix: `To add it, ask your agent: Set up BlueKit in this project. Or see https://bluekit.dev/docs/connect`, repair: change ? "add-editor" : undefined });
  } else if (found.length) {
    add("editor", "PASS", beside ? `Editor found in ${[...new Set(found.map((i) => i.file))].join(" and ")}` : "Editor integration detected", { state: "configured", detail: found.map((i) => `${full(i.file)}, line ${i.line}`).join(" and ") + "." });
    const direct = found.filter((i) => entries.includes(i.file)), stems = found.map((i) => i.file.split("/").at(-1)!.replace(/\.\w+$/, ""));
    const reached = direct.length > 0 || app.files.some((f) => entries.includes(f.path) && f.content && stems.some((s) => new RegExp(`from\\s+["'][^"']*/${s.replace(/[.*+?^$()[\]{}|\\]/g, "\\$&")}(\\.\\w+)?["']`).test(f.content!)));
    if (beside) { /* Each web page stands alone, so there's no one entry point. */ }
    else if (!entries.length) add("editor-entry", "UNVERIFIED", "Can't tell whether every page loads the editor", { detail: "This app's main file wasn't found.", fix: "Open a few pages and look for the BlueKit button." });
    else if (reached) add("editor-entry", "PASS", "Correct application entry point", { detail: full(direct[0]?.file ?? entries[0]) });
    else add("editor-entry", "WARNING", "The editor may not load on every page", { detail: `It's in ${where(found[0])}.`, fix: `Move it to ${full(entries[0])}, which every page uses.` });

    // Next.js with both routers needs one for each, and so do separate web pages.
    const allowed = beside ? new Set(found.map((i) => i.file)).size : app.framework === "next-both" ? 2 : 1;
    if (found.length > allowed) add("editor-duplicate", "WARNING", `The editor is added ${found.length} times`, { detail: found.map(where).join(" and "), fix: "Keep one and remove the rest." });

    const exposed = found.filter((i) => i.guard === "no"), unsure = found.filter((i) => i.guard === "unknown");
    if (exposed.length) add("editor-production", "FAIL", "The editor would load on your live site", { detail: `Nothing limits it to development in ${exposed.map(where).join(" and ")}. Visitors' browsers would look for it on their own computers.`, fix: /\.html?$/.test(exposed[0].file) ? `Remove the script tag from ${full(exposed[0].file)}, then ask your agent: Set up BlueKit in this project.` : `Wrap it, such as: ${guarded(app.framework === "other" || app.framework === "none" ? "next-app" : app.framework === "vite" ? "react-router" : app.framework, "…")}` });
    else if (unsure.length) add("editor-production", "UNVERIFIED", "Can't tell whether the editor is only for development", { detail: `It's behind a condition that can't be read, in ${unsure.map(where).join(" and ")}.`, fix: "Build your app and search the result for bluekit.js. It shouldn't be there." });
    else add("editor-production", "PASS", "Development-only configuration detected");

    const wrong = found.find((i) => i.port && i.port !== agentPort);
    if (wrong) add("editor-port", "FAIL", `Your app looks for the editor on port ${wrong.port}, and BlueKit uses ${agentPort}`, { detail: where(wrong), fix: `Change the port in ${full(wrong.file)} to ${agentPort}, or change BLUEKIT_PORT where your agent starts BlueKit.` });
    const policy = app.files.find((f) => f.content && /content-security-policy/i.test(f.content) && /script-src/.test(f.content) && !/localhost|127\.0\.0\.1/.test(f.content));
    if (policy) add("editor-policy", "WARNING", "Your security policy may block the editor", { detail: `${full(policy.path)} sets a Content-Security-Policy that doesn't allow localhost.`, fix: `While developing, allow http://localhost:${port} in script-src and connect-src.` });
  }

  const { who, agent, listening } = await whoIsOn(port), used = found.length > 0;
  if (who === "bluekit") {
    add("editor-service", "PASS", "Editor service running", { state: "running", detail: `At http://localhost:${port}.` });
    try {
      const code = await (await fetch(`http://127.0.0.1:${port}/bluekit.js`, { signal: AbortSignal.timeout(3000) })).text();
      if (code !== context.panel) add("editor-version", "WARNING", "The running editor is from another version of BlueKit", { detail: `This copy is ${context.version}.`, fix: "Quit your agent and start it again, then reload your app." });
    } catch { /* It answered a moment ago. The next check still says who's there. */ }
    if (listening || agent) add("agent-connection", "PASS", listening ? "Your agent is watching for changes" : "An agent is connected", { group: "mcp", state: "connected", detail: "It talked to BlueKit a moment ago." });
    else add("agent-connection", "UNVERIFIED", "BlueKit is running, but no agent has used it lately", { group: "mcp", state: "unverified", fix: "To check, ask your agent: Use BlueKit to list available button components." });
  } else {
    if (who === "other") add("editor-service", used ? "FAIL" : "WARNING", `Port ${port} is taken by something else`, { detail: "The visual editor can't start while it is. Everything else still works.", fix: `Close the other program, or use another port. To see what it is, run: ${process.platform === "win32" ? `netstat -ano | findstr :${port}` : `lsof -i :${port}`}. To change ports, set BLUEKIT_PORT and change the script's address in your app.` });
    else add("editor-service", used ? "WARNING" : "NOT_APPLICABLE", "Editor service is not running", { detail: `Nothing answers on port ${port}. Your agent starts it.`, fix: `Start your coding agent in this project. Or, for the editor alone, run: ${me} bridge` });
    add("agent-connection", "UNVERIFIED", "Agent connection can't be checked from here", { group: "mcp", state: "unverified", fix: "Start your agent and type /mcp, or look at its list of MCP servers. bluekit should be connected." });
  }
  return { checks, repairs };
}
