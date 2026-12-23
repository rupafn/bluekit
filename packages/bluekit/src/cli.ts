import { parseArgs } from "node:util";
import { realpathSync } from "node:fs";
import { clientIds, readClients } from "./clients.ts";
import { init, Stopped } from "./init.ts";
import { bridgeAddress, startBridge, startServer } from "./server.ts";

/** Both come from package.json. scripts/build.ts puts them in. */
declare const __NAME__: string;
declare const __VERSION__: string;

const HELP = `BlueKit ${__VERSION__}
React components, animations, design guidance and a visual editor for your coding agent.

Usage
  npx -y ${__NAME__}            Start the MCP server. Your agent runs this for you.
  npx ${__NAME__} init          Connect your coding agent. Shows every change first.
  npx ${__NAME__} bridge        Serve only the visual editor, without an agent.

Options for init
  --client <name>   ${clientIds.join(", ")} or other. Use it again, or commas, for several.
  --scope <where>   project (this project, the default) or user (all your projects).
  --folder <path>   Use this folder instead of finding the project.
  --dry-run         Show what would change, and change nothing.
  -y, --yes         Write without asking. For scripts.

Options
  -h, --help        Show this.
  -v, --version     Show the version.

Settings, as environment variables
  BLUEKIT_PORT      Port for the visual editor. Starts as 4747.
  BLUEKIT_ROOTS     Folders it may read. Starts as the folder it runs in.

Guide: https://bluekit.dev/docs/agents`;

/** What agents should run. A copy that npm installed can be started by name. A copy from a download is started by its path. */
function howToRun() {
  const program = realpathSync(process.argv[1]);
  return /[\\/]node_modules[\\/]/.test(program) ? { command: "npx", args: ["-y", __NAME__] } : { command: "node", args: [program] };
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      help: { type: "boolean", short: "h" }, version: { type: "boolean", short: "v" },
      client: { type: "string", multiple: true }, agent: { type: "string", multiple: true }, // --agent is the older word for --client.
      scope: { type: "string" }, folder: { type: "string" }, "dry-run": { type: "boolean" }, yes: { type: "boolean", short: "y" },
    },
  });
  if (values.help) return console.log(HELP);
  if (values.version) return console.log(__VERSION__);
  const [command, ...rest] = positionals, { scope } = values;
  if (rest.length) throw new Error(`BlueKit doesn't know what to do with ${rest.join(" ")}.`);
  const stray = Object.keys(values)[0];
  if (command !== "init" && stray) throw new Error(`--${stray} only goes with init.`);
  if (command === "init") {
    if (scope !== undefined && scope !== "project" && scope !== "user") throw new Error("--scope is project or user.");
    const named = [...(values.client ?? []), ...(values.agent ?? [])];
    return init({ name: __NAME__, cwd: process.cwd(), run: howToRun(), clients: named.length ? readClients(named) : undefined, scope, folder: values.folder, dryRun: values["dry-run"], yes: values.yes });
  }
  if (command === "bridge") return console.log((await startBridge()) ? `BlueKit is running at ${bridgeAddress}` : "BlueKit is already running.");
  if (command) throw new Error(`There's no command called ${command}.`);
  if (process.stdin.isTTY) console.error(`BlueKit ${__VERSION__} is waiting for an agent. Press Ctrl+C to stop. To connect a project, run: npx ${__NAME__} init`);
  await startServer();
}

try { await main(); } catch (error) {
  console.error(error instanceof Stopped ? `\n${error.message}` : `${(error as Error).message.replace(/\. To specify a positional.*/s, ".")}\nRun with --help to see what it can do.`);
  process.exitCode = 1;
}
