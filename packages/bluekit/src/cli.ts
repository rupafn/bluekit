import { parseArgs } from "node:util";
import { realpathSync } from "node:fs";
import { clientIds, readClients } from "./clients.ts";
import { doctor } from "./doctor/index.ts";
import { init, Stopped } from "./init.ts";
import { bridgeAddress, port, startBridge, startServer } from "./server.ts";
import panel from "virtual:panel";

/** These come from package.json. scripts/build.ts puts them in. */
declare const __NAME__: string;
declare const __VERSION__: string;
declare const __NODE__: string;

const HELP = `BlueKit ${__VERSION__}
React components, animations, design guidance and a visual editor for your coding agent.

Usage
  npx -y ${__NAME__}            Start the MCP server. Your agent runs this for you.
  npx ${__NAME__} init          Connect your coding agent. Shows every change first.
  npx ${__NAME__} doctor        Check that everything works, and say how to fix what doesn't.
  npx ${__NAME__} bridge        Serve only the visual editor, without an agent.

Options for init
  --client <name>   ${clientIds.join(", ")} or other. Use it again, or commas, for several.
  --scope <where>   project (this project, the default) or user (all your projects).
  --folder <path>   Use this folder instead of finding the project.
  --dry-run         Show what would change, and change nothing.
  -y, --yes         Write without asking. For scripts.

Options for doctor: run npx ${__NAME__} doctor --help

Options
  -h, --help        Show this.
  -v, --version     Show the version.

Settings, as environment variables
  BLUEKIT_PORT      Port for the visual editor. Starts as 4747.
  BLUEKIT_ROOTS     Folders it may read. Starts as the folder it runs in.

Guide: https://bluekit.dev/docs/agents`;

const DOCTOR_HELP = `BlueKit Doctor
Checks Node.js, your project, your coding agents, the MCP server and the visual editor. It changes nothing.

Usage
  npx ${__NAME__} doctor

Options
  --fix             Show the repairs BlueKit can make. Each one needs your yes.
  --verbose         Show the details of every check.
  --json            Print the result as JSON, for scripts.
  --folder <path>   Check this folder instead of finding the project.
  -h, --help        Show this.

Exit codes
  0   Everything that's needed works. There may be warnings.
  1   Something that's needed doesn't work.
  2   The doctor itself couldn't finish.

Everything stays on this computer. Keys and tokens are never shown.
Guide: https://bluekit.dev/docs/troubleshooting`;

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
      fix: { type: "boolean" }, json: { type: "boolean" }, verbose: { type: "boolean" },
    },
  });
  if (values.help) return console.log(positionals[0] === "doctor" ? DOCTOR_HELP : HELP);
  if (values.version) return console.log(__VERSION__);
  const [command, ...rest] = positionals, { scope } = values;
  if (rest.length) throw new Error(`BlueKit doesn't know what to do with ${rest.join(" ")}.`);
  const forDoctor = ["fix", "json", "verbose"], stray = Object.keys(values).find((option) => (command === "init" ? forDoctor.includes(option) : command === "doctor" ? ![...forDoctor, "folder"].includes(option) : true));
  if (stray) throw new Error(`--${stray} ${command === "doctor" ? "doesn't go with doctor" : `only goes with ${forDoctor.includes(stray) ? "doctor" : "init"}`}.`);
  if (command === "doctor") {
    if (values.fix && values.json) throw new Error("Use --fix or --json, not both. Repairs need someone to say yes.");
    const run = howToRun(), program = realpathSync(process.argv[1]);
    return doctor({ name: __NAME__, version: __VERSION__, node: __NODE__, cwd: process.cwd(), given: values.folder, run, program, me: run.command === "npx" ? `npx ${__NAME__}` : `node ${program}`, port, panel }, values);
  }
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

/** For doctor, 1 means it found a problem, so its own mistakes are 2. */
const failure = process.argv[2] === "doctor" ? 2 : 1;
try { await main(); } catch (error) {
  console.error(error instanceof Stopped ? `\n${error.message}` : `${(error as Error).message.replace(/\. To specify a positional.*/s, ".")}\nRun with --help to see what it can do.`);
  process.exitCode = failure;
}
