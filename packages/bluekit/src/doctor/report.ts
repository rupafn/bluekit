import { homedir } from "node:os";
import { realpathSync } from "node:fs";
import type { App, Check, Context, Group, Repair, Status } from "./types.ts";

const GROUPS: [Group, string][] = [["environment", "Environment"], ["project", "Project"], ["mcp", "MCP Integration"], ["editor", "Visual Editor"]];
const LOOK: Record<Status, { sign: string; word: string; color: number }> = {
  PASS: { sign: "✓", word: "PASS", color: 32 }, WARNING: { sign: "!", word: "WARNING", color: 33 }, FAIL: { sign: "✗", word: "FAIL", color: 31 }, NOT_APPLICABLE: { sign: "-", word: "NOT APPLICABLE", color: 90 }, UNVERIFIED: { sign: "?", word: "UNVERIFIED", color: 36 },
};

/** Hides anything that looks like a key, and the person's user name in paths. Every report goes through this. */
export function redact(text: string): string {
  let out = text
    .replace(/\b(?:sk|pk|rk)[-_][\w-]{8,}|\bgh[pousr]_\w{16,}|\bgithub_pat_\w{16,}|\bxox[abpr]-[\w-]{8,}|\bAKIA[0-9A-Z]{12,}|\bAIza[\w-]{20,}|\bnpm_\w{20,}|\beyJ[\w-]{6,}\.[\w-]{6,}\.[\w-]*/g, "[hidden]")
    .replace(/\b(Bearer|Basic)\s+[\w.~+/=-]{8,}/gi, "$1 [hidden]")
    .replace(/(\/\/)[^/\s:@]+:[^/\s@]+@/g, "$1[hidden]@")
    .replace(/([\w-]*(?:api[-_]?key|access[-_]?key|token|secret|password|passwd|credential)[\w-]*["']?\s*[=:]\s*["']?)(?!\[hidden\])[^\s"',}&]{3,}/gi, "$1[hidden]")
    .replace(/(--[\w-]*(?:key|token|secret|password)[\w-]*\s+)(?!\[hidden\])[^\s"']{3,}/gi, "$1[hidden]");
  const homes = new Set([homedir()]); try { homes.add(realpathSync(homedir())); } catch { /* No home folder. */ }
  for (const home of homes) if (home.length > 3) out = out.replaceAll(home, "~");
  return out;
}
const clean = <T>(value: T): T => (typeof value === "string" ? redact(value) : Array.isArray(value) ? value.map(clean) : value && typeof value === "object" ? Object.fromEntries(Object.entries(value).map(([k, v]) => [k, clean(v)])) : value) as T;

export const count = (checks: Check[]) => { const of = (s: Status) => checks.filter((c) => c.status === s).length; return { passed: of("PASS"), warnings: of("WARNING"), errors: of("FAIL"), unverified: of("UNVERIFIED"), notApplicable: of("NOT_APPLICABLE") }; };

/** The one thing to do now: the first problem, worst first. */
export function nextStep(checks: Check[], repairs: Repair[], me: string): string {
  const first = checks.find((c) => c.status === "FAIL") ?? checks.find((c) => c.status === "WARNING" && !["editor-service", "editor"].includes(c.id));
  if (first) return first.repair && repairs.some((r) => r.id === first.repair) ? `See the repairs BlueKit can make for you: ${me} doctor --fix` : first.fix ?? first.title;
  if (checks.some((c) => c.id === "agent-connection" && c.state === "connected")) return "Nothing to fix. Ask your agent: Use BlueKit to list available button components.";
  return "Start your coding agent and connect BlueKit. Then ask it: Use BlueKit to list available button components.";
}

/** Colour in a terminal that shows it, signs without colour if people turn it off, and plain words everywhere else. */
export function style(env: Record<string, string | undefined> = process.env, tty = Boolean(process.stdout.isTTY), platform = process.platform) {
  const forced = Boolean(env.FORCE_COLOR && env.FORCE_COLOR !== "0"), dumb = env.TERM === "dumb", signs = forced || (tty && !dumb && (platform !== "win32" || Boolean(env.WT_SESSION || env.TERM_PROGRAM || env.ConEmuTask)));
  const color = forced || (signs && !env.NO_COLOR);
  const paint = (code: number, text: string) => (color ? `\u001b[${code}m${text}\u001b[0m` : text);
  return { bold: (t: string) => paint(1, t), dim: (t: string) => paint(90, t), mark: (s: Status) => (signs ? paint(LOOK[s].color, LOOK[s].sign) : LOOK[s].word.padEnd(14)), paint: (s: Status, t: string) => paint(LOOK[s].color, t), indent: signs ? "  " : " ".repeat(15) };
}

export function printReport(checks: Check[], repairs: Repair[], { me }: Context, verbose: boolean, look = style()): string {
  const out: string[] = [look.bold("BlueKit Doctor"), ""];
  for (const [group, title] of GROUPS) {
    const all = checks.filter((c) => c.group === group), shown = verbose ? all : all.filter((c) => c.status !== "NOT_APPLICABLE" || c.show);
    if (!shown.length) continue;
    out.push(look.bold(title));
    for (const c of shown) {
      out.push(`${look.mark(c.status)} ${c.title}${verbose && c.state ? look.dim(` (${c.state})`) : ""}`);
      const problem = c.status !== "PASS" && (c.status !== "NOT_APPLICABLE" || c.show);
      if (c.detail && (verbose || problem)) out.push(look.dim(`${look.indent}${c.detail}`));
      if (c.fix && (problem || verbose)) out.push(`${look.indent}${c.fix}`);
    }
    out.push("");
  }
  const n = count(checks), line = (count: number, one: string, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;
  out.push(look.bold("Summary"), look.paint("PASS", `${n.passed} passed`), n.warnings ? look.paint("WARNING", line(n.warnings, "warning")) : "0 warnings", n.errors ? look.paint("FAIL", line(n.errors, "error")) : "0 errors");
  if (n.unverified) out.push(look.paint("UNVERIFIED", `${n.unverified} unverified`));
  if (verbose && n.notApplicable) out.push(`${n.notApplicable} not applicable`);
  out.push("", look.bold("Suggested next step"), nextStep(checks, repairs, me));
  return redact(out.join("\n"));
}
export function jsonReport(checks: Check[], repairs: Repair[], context: Context, app: App | null, exitCode: number) {
  return JSON.stringify(clean({
    tool: "bluekit-doctor", schema: 1, version: context.version, ok: exitCode === 0, exitCode, summary: count(checks),
    project: app && { folder: app.folder, app: app.part || ".", framework: app.frameworkName || null, packageManager: app.manager },
    checks: checks.map(({ id, group, status, title, state, detail, fix, repair }) => ({ id, group, status, title, state, detail, fix, repair })),
    repairs: repairs.map(({ id, issue, change, files }) => ({ id, issue, change, files: files.map((f) => f.path) })),
    nextStep: nextStep(checks, repairs, context.me),
  }), null, 2);
}
