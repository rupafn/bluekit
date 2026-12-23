import { parseArgs } from "node:util";
import { AGENTS, init, type AgentId } from "./init.ts";
import { bridgeAddress, startBridge, startServer } from "./server.ts";

/** Both come from package.json. scripts/build.ts puts them in. */
declare const __NAME__: string;
declare const __VERSION__: string;

const HELP = `BlueKit ${__VERSION__}
React components, animations, design guidance and a visual editor for your coding agent.

Usage
  npx -y ${__NAME__}            Start the MCP server. Your agent runs this for you.
  npx ${__NAME__} init          Connect the project in this folder to your agent.
  npx ${__NAME__} bridge        Serve only the visual editor, without an agent.

Options for init
  --agent <names>   ${Object.keys(AGENTS).join(", ")}. Separate several with commas.
  --dry-run         Show what would change, and change nothing.

Options
  -h, --help        Show this.
  -v, --version     Show the version.

Settings, as environment variables
  BLUEKIT_PORT      Port for the visual editor. Starts as 4747.
  BLUEKIT_ROOTS     Folders it may read. Starts as the folder it runs in.

Guide: https://bluekit.dev/docs/connect`;

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { help: { type: "boolean", short: "h" }, version: { type: "boolean", short: "v" }, agent: { type: "string" }, "dry-run": { type: "boolean" } },
  });
  if (values.help) return console.log(HELP);
  if (values.version) return console.log(__VERSION__);
  const [command, ...rest] = positionals;
  if (rest.length) throw new Error(`BlueKit doesn't know what to do with ${rest.join(" ")}.`);
  if (command !== "init" && (values.agent || values["dry-run"])) throw new Error("--agent and --dry-run only go with init.");
  if (command === "init") return init({ name: __NAME__, folder: process.cwd(), agents: values.agent?.split(",").map((a) => a.trim()).filter(Boolean) as AgentId[] | undefined, dryRun: values["dry-run"] });
  if (command === "bridge") return console.log((await startBridge()) ? `BlueKit is running at ${bridgeAddress}` : "BlueKit is already running.");
  if (command) throw new Error(`There's no command called ${command}.`);
  if (process.stdin.isTTY) console.error(`BlueKit ${__VERSION__} is waiting for an agent. Press Ctrl+C to stop. To connect a project, run: npx ${__NAME__} init`);
  await startServer();
}

try { await main(); } catch (error) {
  console.error(`${(error as Error).message.replace(/\. To specify a positional.*/s, ".")}\nRun with --help to see what it can do.`);
  process.exitCode = 1;
}
