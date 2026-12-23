import { homedir } from "node:os";
import { join } from "node:path";

/** Where a coding agent keeps its MCP servers, and how it writes one down. */
export type Place = { file: string; format: "json" | "toml"; /** The object that holds the servers. */ key: "mcpServers" | "servers" | "mcp_servers"; /** Fields this file wants besides the command. */ extra: Record<string, unknown> };
export type Scope = "project" | "user";
type Client = {
  title: string;
  /** Other words people may use for it with --client. */
  also: string[];
  /** Inside the project. Any of these means the project already uses it. */
  signs: string[];
  /** Any of these means it's on this computer. */
  installed: () => string[];
  project: Place;
  user: () => Place;
  /** An older file of the same agent. It's only used if BlueKit is already in it, so there's never a second entry. */
  older?: Place;
  next: Record<Scope, string>;
};

const home = (...path: string[]) => join(homedir(), ...path);
const json = (file: string, extra: Record<string, unknown> = { type: "stdio" }): Place => ({ file, format: "json", key: "mcpServers", extra });
// Codex waits 10 seconds for a server. The first start downloads BlueKit, which can take longer.
const toml = (file: string): Place => ({ file, format: "toml", key: "mcp_servers", extra: { startup_timeout_sec: 60 } });
const codexHome = () => process.env.CODEX_HOME || home(".codex"), copilotHome = () => process.env.COPILOT_HOME || home(".copilot");
export const claudeUserFile = () => join(process.env.CLAUDE_CONFIG_DIR || homedir(), ".claude.json");

/** Checked against each agent's own documentation in December 2026. The links are in docs/agents.md under "Connect your agent". */
export const CLIENTS = {
  claude: {
    title: "Claude Code", also: ["claude-code"], signs: [".claude", "CLAUDE.md"], installed: () => [claudeUserFile(), home(".claude")],
    project: json(".mcp.json"), user: () => json(claudeUserFile()),
    next: { project: "Start claude in this project and approve bluekit when it asks. Type /mcp to check that it's connected.", user: "Start claude again and type /mcp to check that bluekit is connected." },
  },
  cursor: {
    title: "Cursor and Grok Build", also: ["grok", "grok-build"], signs: [".cursor", ".grok"], installed: () => [home(".cursor"), home(".grok")],
    project: json(".cursor/mcp.json"), user: () => json(home(".cursor", "mcp.json")),
    next: { project: "Restart it, then open Customize and MCPs in the sidebar. Turn bluekit on if it's off.", user: "Restart it, then open Customize and MCPs in the sidebar. Turn bluekit on if it's off." },
  },
  codex: {
    title: "Codex", also: [], signs: [".codex"], installed: () => [codexHome()],
    project: toml(".codex/config.toml"), user: () => toml(join(codexHome(), "config.toml")),
    next: { project: "Start codex in this project and trust the project if it asks. Codex skips this file until you do. Type /mcp to check.", user: "Start codex again and type /mcp to check." },
  },
  vscode: {
    title: "VS Code and GitHub Copilot", also: ["copilot", "vs-code"], signs: [".vscode"], installed: () => [copilotHome(), home(".vscode")],
    project: json(".mcp.json"), user: () => json(join(copilotHome(), "mcp-config.json"), { type: "local", tools: ["*"] }),
    older: { file: ".vscode/mcp.json", format: "json", key: "servers", extra: { type: "stdio" } },
    next: { project: "Trust the project if it asks. In VS Code, run “MCP: List Servers” to check. In Copilot CLI, type /mcp.", user: "In VS Code, run “MCP: List Servers” to check. In Copilot CLI, type /mcp." },
  },
} satisfies Record<string, Client>;
export type ClientId = keyof typeof CLIENTS;
export const clientIds = Object.keys(CLIENTS) as ClientId[];
export const client = (id: ClientId): Client => CLIENTS[id];

/** Turns what someone typed after --client into agents. "other" means one BlueKit has no file for. */
export function readClients(words: string[]): (ClientId | "other")[] {
  const out = words.flatMap((w) => w.split(",")).map((w) => w.trim().toLowerCase()).filter(Boolean).map((word) => {
    const id = word === "other" ? word : clientIds.find((c) => c === word || client(c).also.includes(word));
    if (!id) throw new Error(`BlueKit doesn't know an agent called ${word}. It knows ${clientIds.join(", ")}. For any other, use --client other to see what to paste.`);
    return id;
  });
  if (!out.length) throw new Error(`Name an agent after --client: ${clientIds.join(", ")} or other.`);
  return [...new Set(out)];
}
