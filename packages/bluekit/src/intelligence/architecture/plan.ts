import { ARCHITECTURES, featureOf, shapeOf, type Shape, usual, componentFiles } from "./analyze.ts";
import { findIssues } from "./issues.ts";
import { base, dir, hash, importers, isCode, isSpecial, isTest, join, publicFiles, readProject, relative, resolve, stem, type Project } from "./project.ts";
import type { Change, ImportUpdate, Issue, Level, Plan, PlanOptions, ProjectManifest } from "./types.ts";

export const APPROVAL = "Nothing has been changed. Show this plan to the person and wait. Only a clear yes to this plan, or to numbered changes in it, is approval. “Analyse”, “review” and “suggest” are not.";
const MOVES = new Set(["misplaced-shared-component", "feature-component-in-shared", "file-naming"]);

const words = (name: string) => name.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/[-_]/g, " ").trim().split(/\s+/).map((w) => w.toLowerCase());
const rename = (name: string, style: string) => { const w = words(name); return style === "kebab-case" ? w.join("-") : style === "snake_case" ? w.join("_") : w.map((x, i) => (i || style === "PascalCase" ? x[0].toUpperCase() + x.slice(1) : x)).join(""); };

/** The test, story and styles that belong to a file, and the rest of its folder if the folder is its own. */
function companions(project: Project, path: string, to: string): { from: string; to: string }[] {
  const name = stem(path), newName = stem(to), here = dir(path), there = dir(to);
  const used = importers(project);
  if (base(here).toLowerCase() === name.toLowerCase() && base(there).toLowerCase() === newName.toLowerCase()) return [...project.paths].filter((p) => p !== path && p.startsWith(`${here}/`)).map((p) => ({ from: p, to: `${there}/${dir(p) === here ? base(p).replace(name, newName) : p.slice(here.length + 1)}` }));
  return [...project.paths].filter((p) => p !== path && dir(p) === here && stem(p) === name && (!isCode(p) || isTest(p) || /\.(stories|story)\./.test(p)) && !(used.get(p) ?? []).some((e) => e.from !== path && stem(e.from) !== name)).map((p) => ({ from: p, to: join(there, base(p).replace(name, newName)) }));
}

/** Where a change would put a file. Null if there's no good place. */
function destination(project: Project, shape: Shape, issue: Issue): string | null {
  const from = issue.files[0], file = base(from), folder = shape.shared.find((s) => /(^|\/)components$/.test(s));
  if (issue.type === "file-naming") {
    const style = usual(componentFiles(project).filter((m) => /\.[jt]sx$/.test(m.path)).map((m) => stem(m.path))).style;
    return style ? join(dir(from), file.replace(stem(from), rename(stem(from), style))) : null;
  }
  const m = project.modules.get(from)!;
  if (issue.type === "misplaced-shared-component") {
    if (!folder) return null;
    const ui = `${folder}/ui`, plain = !m.dataCalls && !m.imports.some((e) => e.to && project.modules.get(e.to)?.components.length);
    const place = plain && [...project.modules.keys()].filter((p) => dir(p) === ui).length >= 2 ? ui : folder;
    const own = base(dir(from)).toLowerCase() === stem(from).toLowerCase() ? `${base(dir(from))}/` : "";
    return join(place, own + file);
  }
  if (issue.type === "feature-component-in-shared") {
    const home = [...new Set((importers(project).get(from) ?? []).map((e) => featureOf(shape, e.from)).filter(Boolean))][0];
    if (!home) return null;
    const inner = [...project.modules.keys()].some((p) => p.startsWith(`${home}/components/`)) ? `${home}/components` : home;
    const own = base(dir(from)).toLowerCase() === stem(from).toLowerCase() ? `${base(dir(from))}/` : "";
    return join(inner, own + file);
  }
  return null;
}

/** Works out how each import has to change when files move. */
export function importUpdates(project: Project, moves: Map<string, string>): ImportUpdate[] {
  const out: ImportUpdate[] = [];
  const after = new Set([...project.paths].map((p) => moves.get(p) ?? p));
  for (const m of project.modules.values()) {
    const newFile = moves.get(m.path) ?? m.path;
    for (const e of m.imports) {
      if (!e.to) continue;
      const newTo = moves.get(e.to) ?? e.to;
      if (newFile === m.path && newTo === e.to) continue;
      // Still right if it finds the same file from the new place.
      const now = resolve({ ...project, paths: after }, newFile, e.specifier);
      if (now.to === newTo) continue;
      out.push({ file: m.path, newFile, line: e.line, from: e.specifier, to: respell(project, after, newFile, e.specifier, e.to, newTo) });
    }
  }
  return out;
}
/** Writes the path in the same style as before: alias or relative, with or without an ending. */
function respell(project: Project, after: Set<string>, from: string, before: string, oldTo: string, to: string) {
  const query = before.match(/[?#].*$/)?.[0] ?? "", clean = before.slice(0, before.length - query.length);
  const ending = /\.[a-z]+$/i.exec(base(oldTo))?.[0] ?? "";
  const kept = ending && clean.endsWith(ending) ? to : clean.endsWith(".js") && /\.tsx?$/.test(oldTo) ? to.replace(/\.tsx?$/, ".js") : /^index\./.test(base(to)) && !/\/index$/.test(clean) ? dir(to) : to.replace(/\.[cm]?[jt]sx?$/, "");
  if (!clean.startsWith(".")) {
    const { alias } = resolve(project, from, clean);
    if (alias && alias.suffix !== "\0exact") for (const target of alias.targets) {
      const root = target.split("\u0001")[0].replace(/\/$/, "");
      if (kept.startsWith(root ? `${root}/` : "")) { const spelled = `${alias.prefix}${root ? kept.slice(root.length + 1) : kept}${alias.suffix}${query}`; if (resolve({ ...project, paths: after }, from, spelled).to === to) return spelled; }
    }
  }
  return relative(dir(from), kept) + query;
}

const HIGHER = (a: Level, b: Level): Level => (["low", "medium", "high"].indexOf(a) >= ["low", "medium", "high"].indexOf(b) ? a : b);
const pairsOf = (c: Pick<Change, "from" | "to" | "alongside">) => [{ from: c.from, to: c.to }, ...c.alongside];

function assemble(project: Project, shape: Shape, changes: Change[], alsoConsider: Plan["alsoConsider"]): Plan {
  const moves = new Map(changes.flatMap(pairsOf).map((m) => [m.from, m.to]));
  const updates = importUpdates(project, moves);
  for (const c of changes) c.affectedImports = [...new Set(updates.filter((u) => { const m = project.modules.get(u.file)!; return pairsOf(c).some((p) => p.from === u.file || m.imports.some((e) => e.line === u.line && e.specifier === u.from && e.to === p.from)); }).map((u) => u.file))].filter((f) => !pairsOf(c).some((p) => p.from === f));
  const touched = [...new Set([...moves.keys(), ...updates.map((u) => u.file)])].sort();
  const content = new Map(project.manifest.files.map((f) => [f.path, f.content]));
  const fingerprints = Object.fromEntries(touched.map((p) => [p, content.get(p) === undefined ? "unread" : hash(content.get(p)!)]));
  const risk = changes.reduce<Level>((r, c) => HIGHER(r, c.risk), "low");
  const scripts = project.packageJson?.scripts ?? {};
  const runner = project.paths.has("pnpm-lock.yaml") ? "pnpm" : project.paths.has("yarn.lock") ? "yarn" : project.paths.has("bun.lock") || project.paths.has("bun.lockb") ? "bun run" : "npm run";
  const checks = ["typecheck", "type-check", "tsc", "lint", "test", "build"].filter((s) => scripts[s]).map((s) => `${runner} ${s}`);
  const styleMoves = [...moves.keys()].filter((p) => /\.(css|scss|less)$/.test(p) && /@import\s+["']\.|url\(\s*["']?\./.test(content.get(p) ?? ""));
  const none = !changes.length;
  return {
    id: none ? "none" : `plan-${hash(JSON.stringify([changes.map((c) => [c.number, ...pairsOf(c).map((p) => `${p.from}>${p.to}`)]), fingerprints])).slice(0, 10)}`,
    summary: none ? `Keep the current structure. ${shape.architecture === "flat" ? "The project is small, and more folders wouldn't help." : "Nothing is far enough out of place to be worth moving."}` : `${changes.length} small ${changes.length === 1 ? "change" : "changes"}, moving ${moves.size} ${moves.size === 1 ? "file" : "files"} and updating ${updates.length} ${updates.length === 1 ? "import" : "imports"}. The way the project is organised stays the same.`,
    current: { architecture: shape.architecture, framework: project.framework },
    proposed: { architecture: shape.architecture, note: `Still organised ${ARCHITECTURES[shape.architecture].name.toLowerCase()}. ${ARCHITECTURES[shape.architecture].what}` },
    changes, importUpdates: updates, alsoConsider,
    unchanged: [...(shape.features.length ? ["The features and what they're called."] : []), ...([...project.paths].some(isSpecial) ? ["Routes and the files the framework finds by name."] : []), ...(publicFiles(project).size ? ["The files other projects import."] : []), "What every component does, and its exports.", `${project.paths.size - touched.length} other files.`],
    impact: { filesMoved: moves.size, importsUpdated: updates.length, filesTouched: touched.length },
    risk,
    risks: none ? [] : [
      ...(changes.some((c) => c.from.toLowerCase() === c.to.toLowerCase()) ? ["Some names change only between capital and small letters. On a Mac or Windows, rename in two steps, such as Button.tsx to tmp.tsx to button.tsx, or Git won't see it."] : []),
      ...(styleMoves.length ? [`${styleMoves.join(", ")} points to other files by relative path. Check those paths by hand.`] : []),
      "Paths written as plain text, such as in config files, docs or scripts, aren't found by this check. Search for the old names.",
      "Open pull requests that touch these files will conflict.",
    ],
    validation: none ? [] : ["Call validate_restructuring with this plan's id.", ...(checks.length ? checks.map((c) => `Run ${c}.`) : [project.typescript ? "Run npx tsc --noEmit." : "Build the project."])],
    rollback: none ? [] : ["Before you start, make sure the work so far is committed, or note the changes that aren't.", "Keep this list of moves. To undo, move each file back and restore the old import paths.", "Don't reset or commit for the person. Offer it."],
    approval: none ? "There's nothing to approve." : APPROVAL,
    fingerprints,
  };
}

/** Makes the smallest plan that settles the clear problems. An empty plan is a good result. */
export function suggestPlan(manifest: ProjectManifest, options: PlanOptions = {}): Plan {
  const project = readProject(manifest);
  if (!project.modules.size) throw new Error("No JavaScript or TypeScript files were found to analyse.");
  return planFor(project, options);
}
export function planFor(project: Project, { preserveConventions = true, preservePublicExports = true, only, maxChanges = 12 }: PlanOptions = {}): Plan {
  const shape = shapeOf(project), issues = findIssues(project, shape);
  const pub = publicFiles(project);
  const also: Plan["alsoConsider"] = [];
  const taken = new Set<string>(), changes: Change[] = [];
  const wanted = issues.filter((i) => MOVES.has(i.type) && !i.suggestion && (!only?.length || only.includes(i.type)) && (preserveConventions || i.type !== "file-naming"));
  const ready: { issue: Issue; from: string; to: string; alongside: Change["alongside"] }[] = [];
  for (const issue of wanted) {
    const from = issue.files[0];
    // One change for each file. The move comes first, and a rename can follow in another plan.
    if (taken.has(from) || (preservePublicExports && pub.has(from)) || isSpecial(from)) continue;
    const to = destination(project, shape, issue);
    if (!to || to === from) continue;
    taken.add(from);
    ready.push({ issue, from, to, alongside: companions(project, from, to) });
  }
  const leaving = new Map(ready.flatMap((r) => [r.from, ...r.alongside.map((a) => a.from)].map((p) => [p, r.from] as const)));
  const lower = new Map([...project.paths].map((p) => [p.toLowerCase(), p]));
  const arriving = new Map<string, string>();
  for (const r of ready) {
    const blocked = [{ from: r.from, to: r.to }, ...r.alongside].map((p) => ({ ...p, by: lower.get(p.to.toLowerCase()) })).find((p) => (p.by && p.by !== p.from && !leaving.has(p.by)) || (arriving.has(p.to.toLowerCase()) && arriving.get(p.to.toLowerCase()) !== r.from));
    if (blocked) { also.push({ title: `${r.from} can't move to ${blocked.to}`, files: [r.from, blocked.by ?? blocked.to], why: "Another file is already there. Compare the two first, and decide which to keep." }); continue; }
    for (const p of [r.to, ...r.alongside.map((a) => a.to)]) arriving.set(p.toLowerCase(), r.from);
    if (changes.length >= maxChanges) continue;
    const users = new Set((importers(project).get(r.from) ?? []).map((e) => e.from)).size;
    changes.push({ number: changes.length + 1, operation: dir(r.from) === dir(r.to) ? "rename" : "move", from: r.from, to: r.to, reason: `${r.issue.evidence} ${r.issue.reason}`, issue: r.issue.id, alongside: r.alongside, affectedImports: [], needs: [], conflicts: [], risk: users > 15 || r.from.toLowerCase() === r.to.toLowerCase() ? "medium" : "low" });
  }
  link(project, shape, changes, lower);
  for (const i of issues) if (!MOVES.has(i.type) && !["possibly-unused", "folder-naming"].includes(i.type) && also.length < 8) also.push({ title: i.title, files: i.files.slice(0, 6), why: `${i.evidence} ${i.action}` });
  return assemble(project, shape, changes, also);
}
/** Finds changes that only make sense together. */
function link(project: Project, shape: Shape, changes: Change[], lower: Map<string, string>) {
  for (const c of changes) {
    c.needs = [];
    for (const other of changes) {
      if (other === c) continue;
      const theirs = new Set(pairsOf(other).map((p) => p.from));
      // Its new place is only free once the other one has left.
      if (pairsOf(c).some((p) => { const there = lower.get(p.to.toLowerCase()); return there && theirs.has(there); })) c.needs.push(other.number);
      // A shared component mustn't import from the feature it just left.
      else if (featureOf(shape, c.from) && !featureOf(shape, c.to) && (project.modules.get(c.from)?.imports ?? []).some((e) => e.to && theirs.has(e.to) && !featureOf(shape, other.to))) c.needs.push(other.number);
    }
  }
}

export type Selection = { plan: Plan; added: number[]; dropped: number[]; note: string };
/** A plan with only some of the changes. Adds any change the chosen ones need, and says so. */
export function selectChanges(manifest: ProjectManifest, plan: Plan, numbers: number[]): Selection {
  const known = new Map(plan.changes.map((c) => [c.number, c]));
  const unknown = numbers.filter((n) => !known.has(n));
  if (unknown.length) throw new Error(`This plan has no change ${unknown.join(" or ")}. It has ${plan.changes.map((c) => c.number).join(", ") || "none"}.`);
  const chosen = new Set(numbers);
  for (let grew = true; grew;) { grew = false; for (const n of [...chosen]) for (const need of known.get(n)!.needs) if (!chosen.has(need)) { chosen.add(need); grew = true; } }
  const added = [...chosen].filter((n) => !numbers.includes(n)).sort((a, b) => a - b);
  const project = readProject(manifest);
  const changes = plan.changes.filter((c) => chosen.has(c.number)).map((c) => ({ ...c }));
  const next = assemble(project, shapeOf(project), changes, []);
  return { plan: next, added, dropped: plan.changes.filter((c) => !chosen.has(c.number)).map((c) => c.number), note: added.length ? `Change ${added.join(" and ")} had to be added, because the ones chosen need ${added.length === 1 ? "it" : "them"}. This is a new plan, so ask again before you apply it.` : "These changes don't need any of the others." };
}

/** Says whether the files are still as they were when the plan was made. */
export function checkFresh(plan: Plan, manifest: ProjectManifest): { fresh: boolean; changed: string[]; missing: string[]; blocked: string[] } {
  const now = new Map(manifest.files.map((f) => [join(f.path), f.content]));
  const changed: string[] = [], missing: string[] = [];
  for (const [path, print] of Object.entries(plan.fingerprints)) {
    if (!now.has(path)) missing.push(path);
    else if (print !== "unread" && now.get(path) !== undefined && hash(now.get(path)!) !== print) changed.push(path);
  }
  const from = new Set(plan.changes.flatMap(pairsOf).map((p) => p.from));
  const blocked = plan.changes.flatMap(pairsOf).map((p) => p.to).filter((to) => now.has(to) && !from.has(to));
  return { fresh: !changed.length && !missing.length && !blocked.length, changed, missing, blocked };
}

/** Folders as text, with only the parts that matter. */
function tree(paths: string[], marked: Set<string>) {
  type Branch = Map<string, Branch | string>;
  const root: Branch = new Map();
  for (const path of paths) { let at = root; const parts = path.split("/"); parts.forEach((p, i) => { if (i === parts.length - 1) at.set(p, path); else { if (!(at.get(p) instanceof Map)) at.set(p, new Map()); at = at.get(p) as Branch; } }); }
  const lines: string[] = [];
  const draw = (branch: Branch, indent: string) => {
    const entries = [...branch.entries()].sort(([a, x], [b, y]) => Number(x instanceof Map ? 0 : 1) - Number(y instanceof Map ? 0 : 1) || a.localeCompare(b));
    for (const [name, value] of entries) { if (value instanceof Map) { lines.push(`${indent}${name}/`); draw(value, `${indent}  `); } else lines.push(`${indent}${name}${marked.has(value) ? "   ←" : ""}`); }
  };
  draw(root, "");
  return lines.join("\n");
}
export function previewPlan(manifest: ProjectManifest, plan: Plan) {
  const project = readProject(manifest);
  const moves = new Map(plan.changes.flatMap(pairsOf).map((p) => [p.from, p.to]));
  const folders = new Set([...moves.entries()].flatMap(([a, b]) => [dir(a), dir(b)]));
  const near = [...project.paths].filter((p) => folders.has(dir(p)));
  const fresh = checkFresh(plan, manifest);
  const before = tree(near, new Set(moves.keys())), after = tree(near.map((p) => moves.get(p) ?? p), new Set(moves.values()));
  const conflicts = [...fresh.blocked.map((b) => `${b} already exists.`), ...fresh.changed.map((c) => `${c} has changed since the plan was made.`), ...fresh.missing.map((m) => `${m} is gone.`)];
  const options = plan.changes.length ? ["Approve all of it.", `Approve some of it, such as “Approve ${plan.changes.length > 1 ? "1 and 2" : "1"}”.`, "Ask for something different.", "Say no. Nothing changes."] : [];
  const cell = (s: string) => s.replace(/\|/g, "\\|");
  const markdown = !plan.changes.length ? `${plan.summary}\n` : [
    `**${plan.summary}**`, "", "| | Change | From | To | Files that import it | Risk |", "| --- | --- | --- | --- | --- | --- |",
    ...plan.changes.map((c) => `| ${c.number} | ${c.operation === "move" ? "Move" : "Rename"} | ${cell(c.from)} | ${cell(c.to)} | ${c.affectedImports.length} | ${c.risk} |`), "",
    ...plan.changes.map((c) => `${c.number}. ${c.reason}${c.alongside.length ? ` Goes with it: ${c.alongside.map((a) => a.from).join(", ")}.` : ""}${c.needs.length ? ` Needs change ${c.needs.join(" and ")}.` : ""}`), "",
    "**Now**", "", "```", before, "```", "", "**After**", "", "```", after, "```", "",
    ...(plan.importUpdates.length ? ["**Imports**", "", ...plan.importUpdates.slice(0, 25).map((u) => `- ${u.newFile} line ${u.line}: \`${u.from}\` becomes \`${u.to}\``), ...(plan.importUpdates.length > 25 ? [`- and ${plan.importUpdates.length - 25} more`] : []), ""] : []),
    ...(conflicts.length ? ["**In the way**", "", ...conflicts.map((c) => `- ${c}`), ""] : []),
    ...(plan.risks.length ? ["**Know before you say yes**", "", ...plan.risks.map((r) => `- ${r}`), ""] : []),
    "**You can**", "", ...options.map((o) => `- ${o}`),
  ].join("\n");
  return { planId: plan.id, summary: plan.summary, before, after, changes: plan.changes, importUpdates: plan.importUpdates, filesAffected: plan.impact.filesTouched, conflicts, stale: !fresh.fresh, risk: plan.risk, improvements: plan.changes.map((c) => c.reason), alternatives: ["Leave it as it is. Everything works today.", ...(plan.changes.length > 1 ? ["Make only the lowest risk changes."] : []), "Move each file the next time you work on it."], options, approval: plan.approval, markdown };
}
