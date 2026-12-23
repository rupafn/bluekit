import { read, Stopped, terminal, write } from "../init.ts";
import { checkAgents, shortPath } from "./agents.ts";
import { checkEditor, checkBridge } from "./editor.ts";
import { checkEnvironment, checkPackages } from "./environment.ts";
import { readApp } from "./project.ts";
import { jsonReport, printReport, redact } from "./report.ts";
import { checkServer, within } from "./server-check.ts";
import type { App, Check, Context, Repair } from "./types.ts";

export type { Context } from "./types.ts";
export type DoctorOptions = { json?: boolean; verbose?: boolean; fix?: boolean };
/** Longer than all the smaller limits together would take on a slow computer. */
const LIMIT = 90_000;

/** Looks at everything. It reads files and starts its own copy of the server, and changes nothing. */
export async function diagnose(context: Context, server: Check[] | null = null): Promise<{ checks: Check[]; repairs: Repair[]; app: App | null; server: Check[] }> {
  const { app, checks: project } = readApp(context), environment = checkEnvironment(context, app).checks;
  if (app?.packageJson?.dependencies?.react ?? app?.packageJson?.devDependencies?.react) environment.push(checkPackages(app!));
  const agents = app ? checkAgents(context, app.folder) : { checks: [], repairs: [], ports: [], configured: [] };
  const [own, editor] = await Promise.all([
    server ?? checkServer(context, (port) => checkBridge(port, context.me.startsWith("npx") ? `Get a fresh copy with: npx -y ${context.name}@latest doctor` : "Run npm install in the BlueKit folder.")),
    app ? checkEditor(context, app, agents.ports) : { checks: [], repairs: [] },
  ]);
  const all = [...environment, ...project, ...agents.checks, ...own, ...editor.checks];
  // Checks can come from any part. In the report they sit in their own group, with the connection last.
  const order = (c: Check) => (c.id === "agent-connection" ? 1 : 0);
  return { checks: all.sort((a, b) => order(a) - order(b)), repairs: [...agents.repairs, ...editor.repairs], app, server: own };
}

type Ask = (question: string) => Promise<boolean>;
/** Goes through the repairs one by one. Each is shown first and needs its own yes. After each change it looks again, so the next one starts from what's really there. */
export async function repairAll(context: Context, first: Awaited<ReturnType<typeof diagnose>>, ask: Ask, say: (text: string) => void): Promise<{ changed: number; stopped: boolean; now: Awaited<ReturnType<typeof diagnose>> }> {
  const seen = new Set<string>(); let now = first, changed = 0;
  for (;;) {
    const repair = now.repairs.find((r) => !seen.has(r.id));
    if (!repair) return { changed, stopped: false, now };
    seen.add(repair.id);
    const folder = now.app!.folder, files = repair.files.map((f) => `  ${shortPath(f.path, folder)}${f.before === null ? " (new file)" : ""}${f.personal ? " (your own settings, outside this project)" : ""}`);
    say(redact(`\nIssue    ${repair.issue}\nChange   ${repair.change}\nFiles\n${files.join("\n")}\n\n${repair.preview.map((l) => `  ${l}`).join("\n")}\n`));
    let yes: boolean;
    try { yes = await ask("Make this change?"); } catch (error) { if (error instanceof Stopped) return { changed, stopped: true, now }; throw error; }
    if (!yes) { say("Skipped. Nothing was changed."); continue; }
    for (const f of repair.files) {
      try {
        if (read(f.path) !== f.before) throw new Error("It changed while you were deciding. Run this again.");
        write(f.path, f.after, f.personal); changed++;
        say(`${f.before === null ? "Created" : "Updated"} ${redact(shortPath(f.path, folder))}`);
      } catch (error) { say(redact(`${shortPath(f.path, folder)} wasn't changed. ${(error as Error).message}`)); }
    }
    now = await diagnose(context, now.server);
  }
}

export async function doctor(context: Context, { json = false, verbose = false, fix = false }: DoctorOptions) {
  const result = await within(diagnose(context), LIMIT, "The doctor"), code = (checks: Check[]) => (checks.some((c) => c.status === "FAIL") ? 1 : 0);
  process.exitCode = code(result.checks);
  if (json) return console.log(jsonReport(result.checks, result.repairs, context, result.app, process.exitCode));
  console.log(printReport(result.checks, result.repairs, context, verbose));
  if (!fix) return;
  if (!result.repairs.length) return console.log("\nThere's nothing here that BlueKit can repair by itself.");
  if (!process.stdin.isTTY || !process.stdout.isTTY) return console.log(redact(`\nBlueKit can make these changes. Each needs your yes, so run ${context.me} doctor --fix in a terminal.\n${result.repairs.map((r) => `  ${r.issue}: ${r.files.map((f) => shortPath(f.path, result.app!.folder)).join(", ")}`).join("\n")}\nNothing was changed.`));
  const talk = terminal();
  try {
    const { changed, stopped } = await repairAll(context, result, (question) => talk.yes(question), (text) => console.log(text));
    if (!changed) return console.log(stopped ? "\n\nStopped. Nothing was changed." : "\nNothing was changed.");
    console.log(`${stopped ? "\n\nStopped. The changes you said yes to are kept." : ""}\nChecking again.\n`);
    const after = await within(diagnose(context), LIMIT, "The doctor");
    process.exitCode = code(after.checks);
    console.log(printReport(after.checks, after.repairs, context, verbose));
  } finally { talk.close(); }
}
