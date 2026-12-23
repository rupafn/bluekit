import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import type { Check, Context } from "./types.ts";

/** Stops waiting after a while, so the doctor can't hang. */
export function within<T>(work: Promise<T>, ms: number, what: string): Promise<T> {
  let timer: NodeJS.Timeout;
  return Promise.race([work, new Promise<never>((_, stop) => { timer = setTimeout(() => stop(new Error(`${what} took longer than ${ms / 1000} seconds.`)), ms); })]).finally(() => clearTimeout(timer));
}
export const freePort = () => new Promise<number>((resolve, reject) => { const s = createServer(); s.once("error", reject); s.listen(0, "127.0.0.1", () => { const { port } = s.address() as { port: number }; s.close(() => resolve(port)); }); });

/** The tools people rely on. If one is missing, that copy of BlueKit is incomplete. */
const TOOLS = ["search_components", "get_component", "get_setup", "get_guidelines", "get_changes", "finish_change", "search_motion", "get_motion_component", "search_bloom", "get_bloom_aesthetic", "recommend_bloom", "search_blocks", "get_block", "recommend_blocks", "get_design_guidelines", "audit_ui", "analyze_project_structure", "detect_structure_issues"];
type Call = (tool: string, args: Record<string, unknown>) => Promise<any>;

/** Asks each part of BlueKit for something real. An empty answer counts as missing. */
export async function checkTools(tools: string[], call: Call, again: string): Promise<Check[]> {
  const checks: Check[] = [], missing = TOOLS.filter((t) => !tools.includes(t));
  checks.push(missing.length ? { id: "tools", group: "mcp", status: "FAIL", title: "Some BlueKit tools are missing", detail: missing.join(", "), fix: again } : { id: "tools", group: "mcp", status: "PASS", title: "Tools found", detail: `${tools.length} tools.` });
  const part = async (id: string, title: string, work: () => Promise<string>) => {
    try { checks.push({ id, group: "mcp", status: "PASS", title: `${title} available`, detail: await work() }); }
    catch (error) { checks.push({ id, group: "mcp", status: "FAIL", title: `${title} isn't available`, detail: (error as Error).message, fix: again }); }
  };
  const some = (count: number, what: string) => { if (!count) throw new Error(`It has no ${what}.`); return `${count} ${what}.`; };
  await part("components", "Component registry", async () => {
    const all = await call("search_components", { detail: "names" }), list = all.filter((c: any) => c.kind !== "motion"), found = some(list.length, "components");
    if (!/--- .+\.css/.test(await call("get_component", { id: list[0].id }))) throw new Error(`The files of ${list[0].id} are missing.`);
    return found;
  });
  await part("motion", "Motion registry", async () => {
    const { total, animations } = await call("search_motion", { detail: "names", limit: 1 }), found = some(total, "animations");
    if (!/--- .+\.css/.test(await call("get_motion_component", { id: animations[0].id }))) throw new Error(`The files of ${animations[0].id} are missing.`);
    return found;
  });
  await part("design", "Design Intelligence", async () => some((await call("get_design_guidelines", { useCase: "Settings page" })).principles?.length ?? 0, "principles for a test page"));
  // It gets a tiny made-up project, so nothing of theirs is read here.
  await part("codebase", "Codebase Intelligence", async () => {
    const files = [{ path: "package.json", content: `{"dependencies":{"react":"19"}}` }, { path: "src/App.jsx", content: "export const App = () => <main />;" }], { framework } = await call("analyze_project_structure", { project: { files } });
    if (!framework) throw new Error("It gave no answer."); return "It read a test project.";
  });
  return checks;
}

/**
 * Starts this copy of BlueKit the way an agent would, and talks to it. It never starts the command in someone's settings,
 * because that could be anything. It uses a spare port, so the editor that's already running isn't touched.
 */
export async function checkServer(context: Context, look: (port: number) => Promise<Check[]>): Promise<Check[]> {
  const checks: Check[] = [], port = await freePort(), again = context.me.startsWith("npx") ? `Get a fresh copy with: npx -y ${context.name}@latest doctor` : "Run npm install in the BlueKit folder.";
  // Only what a program needs to start. Keys and tokens in this terminal aren't passed on.
  const env = Object.fromEntries(["PATH", "Path", "HOME", "USERPROFILE", "SystemRoot", "TEMP", "TMP", "TMPDIR"].flatMap((key) => (process.env[key] === undefined ? [] : [[key, process.env[key]!]])));
  const link = new StdioClientTransport({ command: process.execPath, args: [context.program], cwd: tmpdir(), env: { ...env, BLUEKIT_PORT: String(port) }, stderr: "ignore" }), client = new Client({ name: "bluekit-doctor", version: context.version });
  const fail = (id: string, title: string, error: unknown) => checks.push({ id, group: "mcp", status: "FAIL", title, detail: (error as Error).message, fix: again });
  try {
    try { await within(client.connect(link), 20_000, "Starting the server"); } catch (error) { fail("server", "MCP server didn't start", error); return checks; }
    checks.push({ id: "server", group: "mcp", status: "PASS", state: "running", title: "MCP server initialised", detail: "This copy of BlueKit started for a test and has stopped again." });
    const about = client.getServerVersion();
    if (about?.name !== "bluekit") { fail("handshake", "Something else answered instead of BlueKit", new Error(about?.name ?? "It gave no name.")); return checks; }
    checks.push({ id: "handshake", group: "mcp", status: "PASS", title: "MCP handshake completed", detail: `BlueKit ${about.version} answered.` });
    try {
      const { tools } = await within(client.listTools(), 10_000, "Listing the tools");
      checks.push(...await checkTools(tools.map((t) => t.name), async (name, args) => {
        const answer: any = await within(client.callTool({ name, arguments: args }), 15_000, name);
        if (answer.isError) throw new Error(answer.content?.[0]?.text ?? "It gave an error.");
        const text = answer.content?.[0]?.text ?? "";
        try { return answer.structuredContent && !name.startsWith("get_motion") ? answer.structuredContent : JSON.parse(text); } catch { return text; }
      }, again));
    } catch (error) { fail("tools", "BlueKit's tools can't be listed", error); }
    checks.push(...await look(port));
  } finally { await within(client.close(), 5_000, "Stopping").catch(() => {}); if (link.pid) try { process.kill(link.pid); } catch { /* It has stopped already. */ } }
  return checks;
}
