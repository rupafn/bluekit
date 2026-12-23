import { existsSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, parse } from "node:path";
import { createInterface } from "node:readline/promises";

type Agent = { title: string; file: string; /** Any of these means the project already uses it. */ signs: string[]; key?: "mcpServers" | "servers"; next: string };
/** Each agent's own settings file inside a project. */
export const AGENTS = {
  claude: { title: "Claude Code", file: ".mcp.json", signs: [".mcp.json", ".claude", "CLAUDE.md"], key: "mcpServers", next: "Start claude in this folder and approve bluekit when it asks." },
  codex: { title: "Codex", file: ".codex/config.toml", signs: [".codex"], next: "Codex reads this file only in projects you trust." },
  cursor: { title: "Cursor", file: ".cursor/mcp.json", signs: [".cursor"], key: "mcpServers", next: "Turn bluekit on in Cursor's MCP settings if it's off." },
  vscode: { title: "VS Code", file: ".vscode/mcp.json", signs: [".vscode"], key: "servers", next: "Open .vscode/mcp.json and choose Start above bluekit." },
} satisfies Record<string, Agent>;
export type AgentId = keyof typeof AGENTS;

export type Edit = { status: "added" | "updated" | "same"; text: string } | { status: "left"; why: string };
type Entry = { command?: unknown; args?: unknown; [key: string]: unknown };

/** Whether an entry was written by an earlier BlueKit setup, so it's safe to replace. */
const isOurs = (entry: Entry, name: string) => Array.isArray(entry.args) && entry.args.some((a) => typeof a === "string" && (a === name || a.startsWith(`${name}@`) || /[\\/]bluekit[\\/]bin[\\/]bluekit\.mjs$/.test(a)));

/** Adds BlueKit to a JSON settings file and keeps everything else in it. */
export function editJson(before: string | null, key: "mcpServers" | "servers", name: string): Edit {
  const start = { command: "npx", args: ["-y", name] };
  let data: Record<string, any> = {};
  if (before?.trim()) {
    try { data = JSON.parse(before.replace(/^\uFEFF/, "")); } catch { return { status: "left", why: "It has comments or isn't plain JSON, so BlueKit didn't touch it." }; }
    if (typeof data !== "object" || !data || Array.isArray(data) || (data[key] !== undefined && (typeof data[key] !== "object" || !data[key] || Array.isArray(data[key])))) return { status: "left", why: `Its ${key} isn't what BlueKit expected.` };
  }
  const now: Entry | undefined = data[key]?.bluekit;
  if (now && !isOurs(now, name)) return { status: "left", why: "It already has a different server called bluekit." };
  if (now?.command === start.command && JSON.stringify(now.args) === JSON.stringify(start.args)) return { status: "same", text: before! };
  data[key] = { ...data[key], bluekit: { ...now, ...start } };
  const indent = before?.match(/\n([ \t]+)"/)?.[1] ?? "  ", line = before?.includes("\r\n") ? "\r\n" : "\n";
  return { status: now ? "updated" : "added", text: (JSON.stringify(data, null, indent) + "\n").replaceAll("\n", line) };
}
/** The same for Codex. It only ever adds to the end, so nothing already there can break. */
export function editToml(before: string | null, name: string): Edit {
  const block = tomlBlock(name), text = before ?? "", line = text.includes("\r\n") ? "\r\n" : "\n";
  if (/^\s*\[\s*mcp_servers\s*\.\s*["']?bluekit["']?\s*\]/m.test(text)) return text.includes(JSON.stringify(name)) ? { status: "same", text } : { status: "left", why: "It already has a server called bluekit. Replace it with this:" };
  if (/^\s*mcp_servers\s*[=.]|^\s*\[\s*mcp_servers\s*\]/m.test(text)) return { status: "left", why: "It lists servers in a way BlueKit can't add to safely." };
  return { status: "added", text: `${text.trimEnd()}${text.trim() ? line.repeat(2) : ""}${block.replaceAll("\n", line)}${line}` };
}
const tomlBlock = (name: string) => `[mcp_servers.bluekit]\ncommand = "npx"\nargs = ["-y", ${JSON.stringify(name)}]\n# The first start downloads BlueKit.\nstartup_timeout_sec = 60`;
/** What to paste by hand. */
const snippet = (id: AgentId, name: string) => { const agent: Agent = AGENTS[id]; return agent.key ? JSON.stringify({ [agent.key]: { bluekit: { command: "npx", args: ["-y", name] } } }, null, 2) : tomlBlock(name); };

async function choose(): Promise<AgentId[]> {
  const ids = Object.keys(AGENTS) as AgentId[], ask = createInterface({ input: process.stdin, output: process.stdout });
  console.log(`Which agent do you use?\n${ids.map((id, i) => `  ${i + 1}  ${AGENTS[id].title}`).join("\n")}`);
  try {
    const answer = await ask.question("Type a number, or several with commas: ");
    const chosen = answer.split(/[\s,]+/).filter(Boolean).map((n) => ids[Number(n) - 1]);
    if (!chosen.length || chosen.includes(undefined as never)) throw new Error("That isn't one of the numbers.");
    return [...new Set(chosen)];
  } finally { ask.close(); }
}

/** Connects the project in a folder to one or more agents. */
export async function init({ name, folder, agents, dryRun = false }: { name: string; folder: string; agents?: AgentId[]; dryRun?: boolean }) {
  const real = realpathSync(folder), ids = Object.keys(AGENTS) as AgentId[];
  if (real === parse(real).root || real === realpathSync(homedir())) throw new Error("Run this in your project's folder, not your home folder.");
  for (const id of agents ?? []) if (!ids.includes(id)) throw new Error(`BlueKit can't set up ${id} by itself. It knows ${ids.join(", ")}. For another agent, add this command wherever it keeps its MCP servers: npx -y ${name}`);
  const found = ids.filter((id) => AGENTS[id].signs.some((sign) => existsSync(join(folder, sign))));
  if (!agents?.length && !found.length && !existsSync(join(folder, "package.json"))) throw new Error("There's no package.json here. Run this in your project's folder.");
  const chosen = agents?.length ? [...new Set(agents)] : found.length ? found : process.stdin.isTTY ? await choose() : null;
  if (!chosen) throw new Error(`BlueKit couldn't tell which agent you use. Name it, such as: npx ${name} init --agent claude`);

  let left = 0;
  for (const id of chosen) {
    const agent: Agent = AGENTS[id], path = join(folder, agent.file), before = existsSync(path) ? readFileSync(path, "utf8") : null;
    const edit = agent.key ? editJson(before, agent.key, name) : editToml(before, name);
    if (edit.status === "left") { left++; console.log(`${agent.title}: ${agent.file} wasn't changed. ${edit.why}\n\n${snippet(id, name)}\n`); continue; }
    if (edit.status === "same") { console.log(`${agent.title}: already connected in ${agent.file}.`); continue; }
    if (!dryRun) { mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, edit.text); }
    console.log(`${agent.title}: ${dryRun ? "would be " : ""}${edit.status} in ${agent.file}.${dryRun ? "" : ` ${agent.next}`}`);
  }
  if (dryRun) return console.log("\nNothing was changed.");
  if (left) process.exitCode = 1;
  console.log(`\nNext, tell your agent: "Set up BlueKit in this project."\nIt adds the visual editor to your app, only for development.`);
}
