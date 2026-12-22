import { cycles, hash, isGenerated, isSpecial, join, readProject, type Project } from "./project.ts";
import type { Plan, ProjectManifest } from "./types.ts";

/** What the project was like before. It's kept in memory only. */
export type Baseline = { hashes: Record<string, string>; broken: string[]; circles: string[]; exports: Record<string, string[]>; routes: string[]; partial: boolean };
const brokenIn = (p: Project) => [...p.modules.values()].flatMap((m) => m.imports.filter((e) => !e.external && !e.to).map((e) => ({ file: m.path, specifier: e.specifier, line: e.line })));
const routesIn = (p: Project) => [...p.paths].filter((x) => isSpecial(x) && /(^|\/)(app|pages)\//.test(x)).sort();
export function makeBaseline(manifest: ProjectManifest): Baseline {
  const p = readProject(manifest);
  return { hashes: Object.fromEntries(manifest.files.filter((f) => f.content !== undefined).map((f) => [join(f.path), hash(f.content!)])), broken: brokenIn(p).map((b) => `${b.file}|${b.specifier}`), circles: cycles(p).map((c) => c.join("|")), exports: Object.fromEntries([...p.modules.values()].map((m) => [m.path, [...m.exports].sort()])), routes: routesIn(p), partial: Boolean(manifest.partial) };
}

export type ReportedCheck = { name: string; passed: boolean; /** The end of its output. */ output?: string; /** Failed before the changes too. */ failedBefore?: boolean };
type Result = { check: string; status: "passed" | "failed" | "not run" | "can't tell"; details: string[]; alreadyThere?: string[] };

/** Compares the project with the plan after the agent has applied it. It only reads files. */
export function validatePlan(plan: Plan, manifest: ProjectManifest, baseline: Baseline | null, reported: ReportedCheck[] = []) {
  const after = readProject(manifest);
  const moves = new Map(plan.changes.flatMap((c) => [{ from: c.from, to: c.to }, ...c.alongside]).map((m) => [m.from, m.to]));
  const back = new Map([...moves].map(([a, b]) => [b, a]));
  const was = (p: string) => back.get(p) ?? p;
  const results: Result[] = [];
  const add = (check: string, problems: string[], alreadyThere: string[] = []) => results.push({ check, status: problems.length ? "failed" : "passed", details: problems, ...(alreadyThere.length ? { alreadyThere } : {}) });

  const notMoved = [...moves].filter(([from, to]) => !after.paths.has(to) || (after.paths.has(from) && !back.has(from)));
  add("Files are where the plan put them", notMoved.map(([from, to]) => (!after.paths.has(to) ? `${to} is missing.` : `${from} is still there as well as ${to}.`)));

  const broken = brokenIn(after), oldBroken = new Set(baseline?.broken.map((b) => { const [f, s] = b.split("|"); return `${moves.get(f) ?? f}|${s}`; }));
  add("Imports and aliases find their files", broken.filter((b) => !oldBroken.has(`${b.file}|${b.specifier}`)).map((b) => `${b.file} line ${b.line}: ${b.specifier} points to nothing.`), broken.filter((b) => oldBroken.has(`${b.file}|${b.specifier}`)).map((b) => `${b.file} line ${b.line}: ${b.specifier}`));

  if (baseline) {
    const lost = Object.entries(baseline.exports).flatMap(([path, names]) => { const now = after.modules.get(moves.get(path) ?? path); return now ? names.filter((n) => !now.exports.includes(n)).map((n) => `${moves.get(path) ?? path} no longer exports ${n}.`) : moves.has(path) || !after.paths.has(path) ? [] : []; });
    add("Exports are the same", lost);
    const old = new Set(baseline.circles), circles = cycles(after);
    const key = (c: string[]) => c.map(was).sort().join("|");
    add("No new circles of imports", circles.filter((c) => !old.has(key(c))).map((c) => c.join(" → ")), circles.filter((c) => old.has(key(c))).map((c) => c.join(" → ")));
    const now = routesIn(after);
    add("Routes are the same", [...baseline.routes.filter((r) => !now.includes(r)).map((r) => `${r} is gone.`), ...now.filter((r) => !baseline.routes.includes(r)).map((r) => `${r} is new.`)]);

    const allowed = new Set([...plan.importUpdates.map((u) => u.newFile), ...moves.values()]);
    const contents = new Map(manifest.files.map((f) => [join(f.path), f.content]));
    const outside: string[] = [];
    for (const [path, content] of contents) {
      if (content === undefined || isGenerated(path)) continue;
      const before = baseline.hashes[was(path)];
      if (before === undefined) outside.push(`${path} is new.`);
      else if (before !== hash(content) && !allowed.has(path)) outside.push(`${path} changed, and it isn't in the plan.`);
    }
    for (const path of Object.keys(baseline.hashes)) if (!moves.has(path) && !contents.has(path)) outside.push(`${path} is gone, and the plan didn't remove it.`);
    // Files that only had their imports updated should differ in nothing else.
    for (const [from, to] of moves) if (!plan.importUpdates.some((u) => u.newFile === to) && baseline.hashes[from] && contents.get(to) !== undefined && baseline.hashes[from] !== hash(contents.get(to)!)) outside.push(`${to} was only meant to move, but its contents changed.`);
    results.push({ check: "Nothing else changed", status: outside.length ? "failed" : "passed", details: outside.slice(0, 20) });
  } else for (const check of ["Exports are the same", "No new circles of imports", "Routes are the same", "Nothing else changed"]) results.push({ check, status: "can't tell", details: ["The server has restarted since the plan was made, so there's nothing to compare with. Check with git diff."] });

  const scripts = after.packageJson?.scripts ?? {};
  const wanted: [string, RegExp, string | null][] = [["Types", /type|tsc/i, after.typescript ? (scripts.typecheck ? "typecheck" : scripts["type-check"] ? "type-check" : "npx tsc --noEmit") : null], ["Lint", /lint/i, scripts.lint ? "lint" : null], ["Tests", /test/i, scripts.test ? "test" : null], ["Build", /build/i, scripts.build ? "build" : null]];
  for (const [name, test, how] of wanted) {
    const report = reported.find((r) => test.test(r.name));
    if (report) results.push({ check: name, status: report.passed ? "passed" : "failed", details: [`Reported by the agent: ${report.name}.`, ...(report.output ? [report.output.slice(-600)] : [])], ...(!report.passed && report.failedBefore ? { alreadyThere: ["It failed before the changes too."] } : {}) });
    else results.push({ check: name, status: "not run", details: [how ? `BlueKit doesn't run commands. Run ${/^npx/.test(how) ? how : `the ${how} script`}, then report the result here.` : "The project has no script for this."] });
  }
  const fresh = results.filter((r) => r.status === "failed" && !r.alreadyThere?.some((a) => a.startsWith("It failed before")));
  const waiting = results.filter((r) => r.status === "not run" && !r.details[0].startsWith("The project has no script"));
  return {
    planId: plan.id, ok: !fresh.length && !waiting.length && !results.some((r) => r.status === "can't tell"),
    summary: fresh.length ? `${fresh.length} ${fresh.length === 1 ? "check" : "checks"} failed: ${fresh.map((f) => f.check).join(", ")}.` : waiting.length ? `The files look right. Still to run: ${waiting.map((w) => w.check.toLowerCase()).join(", ")}.` : "Everything that was checked passed.",
    results, preExisting: results.flatMap((r) => r.alreadyThere ?? []),
    report: ["What moved, and why.", "Which checks ran and their results. Say which didn't run.", "Problems that were there before.", "How to undo it."],
  };
}
