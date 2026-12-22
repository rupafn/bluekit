import { analyzeStructure, componentFiles, featureOf, namingOf, ownCode, shapeOf, structureLimits, usual, type Shape } from "./analyze.ts";
import { base, cycles, dir, importers, isGenerated, isSpecial, isStory, isStyle, isTest, publicFiles, readProject, stem, type Project } from "./project.ts";
import type { Issue, IssueType, Level, ProjectManifest } from "./types.ts";

type Draft = Omit<Issue, "id" | "suggestion"> & { suggestion?: boolean };
const issue = (type: IssueType, title: string, files: string[], severity: Level, confidence: Level, evidence: string, action: string, reason: string, risk: Level, leaveIt: string): Draft => ({ type, title, files, severity, confidence, evidence, action, reason, risk, leaveIt });
const few = (list: string[], n = 3) => `${list.slice(0, n).join(", ")}${list.length > n ? ` and ${list.length - n} more` : ""}`;

export function findIssues(project: Project, shape: Shape = shapeOf(project)): Issue[] {
  const out: Draft[] = [];
  const code = ownCode(project), used = importers(project), pub = publicFiles(project);
  const usersOf = (p: string) => [...new Set((used.get(p) ?? []).map((e) => e.from))].filter((f) => !isTest(f) && !isStory(f));
  const movable = (p: string) => !isSpecial(p) && !isGenerated(p) && !pub.has(p);

  /* Files that point nowhere */
  if (!project.manifest.partial) for (const m of project.modules.values()) for (const e of m.imports)
    if (!e.external && !e.to && !/\.(svg|png|jpe?g|gif|webp|avif|ico|woff2?|mp4|mp3|pdf|md|mdx|txt|graphql|glsl|wasm|html)$/.test(e.specifier.replace(/\?.*$/, "")) && !/[?&](raw|url|worker)/.test(e.specifier))
      out.push(issue("broken-import", "An import points to nothing", [m.path], "high", "medium", `Line ${e.line} imports ${e.specifier}, and no such file was found.`, "Correct the path, or remove the import.", "The build will probably fail here.", "low", "If the file is made during the build, nothing is wrong."));

  for (const loop of cycles(project)) out.push(issue("circular-dependency", "Files that import each other in a circle", loop, loop.length > 4 ? "high" : "medium", "high", `${loop.join(" → ")} → ${loop[0]}`, loop.length === 2 ? "Move what both need into a third file, or pass it in as a prop." : "Find the one import that doesn't belong, and move what it needs to its own file.", "Whichever file loads first can see the other half finished. It also makes both hard to test alone.", "medium", "It works as long as nothing is used while the files load."));

  /* Where components live */
  const folder = shape.shared.find((s) => /(^|\/)components$/.test(s));
  for (const m of componentFiles(project)) {
    if (!movable(m.path)) continue;
    const users = usersOf(m.path);
    const own = featureOf(shape, m.path);
    if (folder && shape.roots.includes(dir(m.path)) && users.length) {
      const others = code.filter((c) => c.path.startsWith(`${folder}/`)).length;
      if (others >= 2) out.push(issue("misplaced-shared-component", "A component outside the components folder", [m.path], "low", "high", `${folder} has ${others} files, and this one sits outside it. It's used by ${few(users)}.`, `Move it into ${folder}.`, "People will look for it with the others.", "low", "It works where it is. It's only harder to find."));
    }
    if (own) {
      const others = [...new Set(users.map((u) => featureOf(shape, u)).filter((f) => f && f !== own))] as string[];
      if (others.length >= 2 && folder && !users.some((u) => base(u).startsWith("index.") && featureOf(shape, u) === own)) out.push(issue("misplaced-shared-component", "A shared component that lives in one feature", [m.path], "medium", "medium", `It's in ${base(own)} and used by ${others.map(base).join(" and ")}.`, `Move it into ${folder}.`, "Changing it for one feature changes the others, and its place doesn't show that.", "low", "Fine if this feature really owns it."));
      continue;
    }
    const inShared = shape.shared.find((s) => m.path.startsWith(`${s}/`));
    if (inShared && shape.features.length >= 2 && users.length && !/\/(ui|primitives|icons|layout|layouts)\//.test(m.path)) {
      const homes = [...new Set(users.map((u) => featureOf(shape, u)))];
      // A general part, such as TextField, belongs in shared even if one feature uses it today. Look for a sign that this one is about the feature.
      const home = homes[0], topic = home && base(home).toLowerCase().replace(/[^a-z]/g, "").replace(/s$/, "");
      const about = homes.length === 1 && home && ((topic!.length > 2 && stem(m.path).toLowerCase().replace(/[^a-z]/g, "").includes(topic!)) || m.imports.some((e) => e.to && featureOf(shape, e.to) === home));
      if (about && !project.manifest.partial) out.push(issue("feature-component-in-shared", "Only one feature uses this shared component", [m.path], "low", "medium", `It's about ${base(home)}, and only ${base(home)} uses it: ${few(users)}.`, `Move it into ${home}.`, "The shared folder should show what's really shared.", "low", "Fine if another feature will need it soon.",));
    }
  }

  const pairs = new Map<string, { from: string; to: string }[]>();
  for (const m of code) for (const e of m.imports) {
    const a = featureOf(shape, m.path), b = e.to && featureOf(shape, e.to);
    // Going through a feature's index file is how features are meant to share.
    if (a && b && a !== b && e.kind !== "type" && !/^index\./.test(base(e.to!))) pairs.set(`${a}|${b}`, [...(pairs.get(`${a}|${b}`) ?? []), { from: m.path, to: e.to! }]);
  }
  for (const [key, list] of pairs) { const [a, b] = key.split("|"); out.push(issue("cross-feature-import", "One feature reaches into another", [...new Set(list.flatMap((l) => [l.from, l.to]))], list.length > 3 ? "medium" : "low", "high", `${base(a)} imports from inside ${base(b)} ${list.length === 1 ? "once" : `${list.length} times`}: ${few([...new Set(list.map((l) => l.to))])}.`, `Import from ${base(b)}'s index file, or move what both need to a shared folder.`, "A change inside one feature can break the other without warning.", "medium", "Fine if one is really part of the other.")); }

  /* Copies */
  const copies = (type: IssueType, title: string, min: number, all: { name: string; hash: string; size: number; path: string }[], action: string) => {
    const groups = new Map<string, typeof all>();
    for (const f of all) if (f.size >= min) groups.set(f.hash, [...(groups.get(f.hash) ?? []), f]);
    for (const group of groups.values()) {
      const files = [...new Set(group.map((g) => g.path))];
      const names = [...new Set(group.map((g) => g.name))];
      // Parts of one kit, kept side by side, are often alike on purpose.
      const kit = new Set(files.map(dir)).size === 1;
      if (files.length > 1) out.push(issue(type, title, files, type === "duplicate-type" || kit ? "low" : "medium", kit ? "low" : "high", `${names.join(" and ")} ${names.length > 1 ? "are" : "is"} written the same way in ${files.length} files.`, action, "A fix in one copy won't reach the other.", "medium", "Copies are fine if they're meant to grow apart."));
    }
  };
  copies("duplicate-component", "The same component twice", 7, code.flatMap((m) => m.components.map((c) => ({ ...c, size: c.lines, path: m.path }))), "Compare them, keep one, and point the imports at it.");
  copies("duplicate-function", "The same function twice", 14, code.flatMap((m) => m.functions.map((f) => ({ ...f, path: m.path }))), "Keep one in the folder for shared helpers, and import it.");
  copies("duplicate-type", "The same type twice", 4, code.flatMap((m) => m.types.map((t) => ({ ...t, path: m.path }))), "Keep one and import it.");
  const byName = new Map<string, string[]>();
  for (const m of code) for (const c of m.components) if (m.exports.includes(c.name) || (m.exports.includes("default") && stem(m.path) === c.name)) byName.set(c.name, [...(byName.get(c.name) ?? []), m.path]);
  for (const [name, files] of byName) if (new Set(files).size > 1 && /^(Button|Input|Card|Modal|Dialog|Badge|Avatar|Select|Checkbox|Table|Tabs|Tooltip|Spinner|Dropdown|Alert|Toast)$/.test(name) && !out.some((i) => i.type === "duplicate-component" && files.every((f) => i.files.includes(f)))) out.push({ ...issue("duplicate-component", `Two components called ${name}`, [...new Set(files)], "medium", "low", `${name} is exported from ${few([...new Set(files)])}. The code isn't the same.`, "Compare them. If they do the same job, keep one.", "People have to guess which one to use.", "medium", "Fine if they're for different things. A clearer name would help."), suggestion: true });

  /* Names */
  const comps = componentFiles(project).filter((m) => movable(m.path) && /\.[jt]sx$/.test(m.path));
  const files = usual(comps.map((m) => stem(m.path)));
  if (files.style) for (const m of comps) {
    const style = namingOf(stem(m.path));
    if (style !== files.style && style !== "other") out.push(issue("file-naming", "A file named differently from the rest", [m.path], "low", files.share >= 0.85 ? "high" : "medium", `${Math.round(files.share * 100)}% of component files use ${files.style}. This one uses ${style}.`, `Rename it to match.`, "People can guess the name of a file.", "low", "Nothing breaks."));
  }
  const folders = new Map<string, Set<string>>();
  for (const m of code) { const parts = m.path.split("/").slice(0, -1); parts.forEach((p, i) => { if (!/^[\[(@_]/.test(p) && !/(^|\/)app(\/|$)|(^|\/)pages(\/|$)/.test(parts.slice(0, i + 1).join("/"))) { const parent = parts.slice(0, i).join("/"); folders.set(parent, (folders.get(parent) ?? new Set()).add(p)); } }); }
  for (const [parent, set] of folders) {
    const names = usual([...set]);
    if (names.style && names.share < 1) { const odd = [...set].filter((n) => ![names.style, "other"].includes(namingOf(n))); out.push({ ...issue("folder-naming", "Folders named in different ways", odd.map((o) => (parent ? `${parent}/${o}` : o)), "low", "medium", `Most folders in ${parent || "the top folder"} use ${names.style}.`, "Use one style for new folders. Rename these only when you're working in them.", "It's easier to guess a path.", "medium", "Nothing breaks."), suggestion: true }); }
  }

  /* Shape of the folders */
  const deep = code.filter((m) => !/(^|\/)app\//.test(m.path) && !/(^|\/)pages\//.test(m.path) && m.path.split("/").length - (shape.roots.find((r) => r && m.path.startsWith(`${r}/`))?.split("/").length ?? 0) > 6);
  if (deep.length) out.push({ ...issue("deep-nesting", "Very deep folders", deep.map((m) => m.path), "low", "medium", `${deep.length} ${deep.length === 1 ? "file is" : "files are"} more than five folders deep.`, "Take out a level that holds only one folder.", "Long paths are hard to read and import.", "medium", "Nothing breaks."), suggestion: true });
  const inFolder = new Map<string, string[]>();
  for (const p of project.paths) if (!isGenerated(p)) inFolder.set(dir(p), [...(inFolder.get(dir(p)) ?? []), p]);
  const parents = new Set([...inFolder.keys()].flatMap((d) => { const parts = d.split("/"); return parts.map((_, i) => parts.slice(0, i).join("/")); }));
  const lonely = [...inFolder.entries()].filter(([d, list]) => d && list.length === 1 && project.modules.has(list[0]) && !parents.has(d) && !isSpecial(list[0]) && !isTest(list[0]) && !/^index\./.test(base(list[0])) && stem(list[0]).toLowerCase().replace(/-/g, "") === base(d).toLowerCase().replace(/-/g, ""));
  const grouped = [...inFolder.entries()].filter(([d, list]) => list.length > 1 && list.some((f) => stem(f).toLowerCase() === base(d).toLowerCase())).length;
  // A folder for each component is a convention when most of them have one.
  if (lonely.length && lonely.length + grouped < 4) out.push({ ...issue("single-file-folder", "A folder with one file in it", lonely.map(([, [f]]) => f), "low", "medium", `${few(lonely.map(([d]) => d))} ${lonely.length === 1 ? "holds" : "hold"} one file each.`, "Move the file up, unless more files are coming.", "One less folder to open.", "low", "Nothing breaks."), suggestion: true });

  /* Inside the files */
  for (const m of code) {
    const big = m.components.find((c) => c.lines > 250);
    if (big && (m.hooks >= 8 || m.components.length >= 4 || m.dataCalls >= 2)) out.push({ ...issue("large-component", "A large component that does several things", [m.path], big.lines > 500 ? "medium" : "low", "medium", `${big.name} has ${big.lines} lines, and the file calls ${m.hooks} hooks.`, "Take out the part that changes for its own reasons, such as a form or a list.", "Smaller parts are easier to change and test.", "medium", "Fine if it rarely changes."), suggestion: true });
    if (m.dataCalls >= 2 && m.jsx >= 15 && !(project.framework.startsWith("next") && !m.client)) out.push({ ...issue("logic-in-view", "Data code mixed into a view", [m.path], "low", "medium", `The file fetches data in ${m.dataCalls} places and has ${m.jsx} elements.`, "Move the requests into a hook or a service next to it.", "You can change the look without touching the data, and test each alone.", "medium", "Fine for a small page."), suggestion: true });
  }

  /* Styles */
  const vars = new Map<string, Set<string>>();
  for (const f of project.manifest.files) if (isStyle(f.path) && f.content && !isGenerated(f.path)) for (const block of f.content.matchAll(/:root\s*\{([^}]*)\}/g)) for (const v of block[1].matchAll(/(--[\w-]+)\s*:/g)) vars.set(v[1], (vars.get(v[1]) ?? new Set()).add(f.path));
  const twice = [...vars.entries()].filter(([, set]) => set.size > 1);
  if (twice.length) out.push(issue("repeated-tokens", "Design tokens defined in more than one file", [...new Set(twice.flatMap(([, set]) => [...set]))], "medium", "high", `${few(twice.map(([n]) => n))} ${twice.length === 1 ? "is" : "are"} set in several files.`, "Keep them in one file, and import it.", "Whichever file loads last wins, so a change may have no effect.", "low", "Fine if they're separate themes."));
  const styling = new Map<string, number>();
  for (const m of code) for (const s of m.styling) if (s !== "Inline styles") styling.set(s, (styling.get(s) ?? 0) + 1);
  const total = [...styling.values()].reduce((a, b) => a + b, 0), main = [...styling.entries()].filter(([, n]) => n >= 4 && n / total >= 0.2);
  if (main.length > 1) out.push({ ...issue("mixed-styling", "Several ways of styling", [], "low", "high", main.map(([s, n]) => `${s} in ${n} files`).join(", ") + ".", "Choose one for new code. Don't rewrite what works.", "People have to learn and load both.", "high", "Common while moving from one to the other."), suggestion: true });

  /* Imports */
  const aliasUsed = code.some((m) => m.imports.some((e) => e.to && !e.specifier.startsWith(".")));
  const long = code.filter((m) => m.imports.some((e) => /^(\.\.\/){3,}/.test(e.specifier)));
  if (aliasUsed && long.length >= 2) out.push({ ...issue("long-relative-imports", "Long relative imports", long.map((m) => m.path), "low", "high", `${long.length} files climb three or more folders, such as ${long[0].imports.find((e) => /^(\.\.\/){3,}/.test(e.specifier))!.specifier}.`, "Use the project's alias in these.", "Shorter, and they don't change when the file moves.", "low", "Nothing breaks."), suggestion: true });

  const looseImports = code.some((m) => project.manifest.files.find((f) => f.path === m.path)?.content?.match(/import\(\s*[`(]?[^"')\s]|import\.meta\.glob|require\.context/));
  if (!project.manifest.partial) {
    const idle = code.filter((m) => !used.has(m.path) && !isSpecial(m.path) && !pub.has(m.path) && !/^index\./.test(base(m.path)) && !/^(scripts?|bin|tools|config|e2e|public|\.\w+)\//.test(m.path) && shape.roots.some((r) => m.path.startsWith(r ? `${r}/` : "")) && m.path.includes("/"));
    if (idle.length && idle.length < code.length / 2) out.push({ ...issue("possibly-unused", "Files nothing seems to import", idle.map((m) => m.path), "low", "low", `No import of ${few(idle.map((m) => m.path))} was found.${looseImports ? " The project also loads files by a pattern, so they may be used that way." : ""}`, "Check each one by hand. Don't delete them from this alone.", "Less code to read.", "high", "They cost little. A framework, a script or another project may use them."), suggestion: true });
  }

  const rank = { high: 0, medium: 1, low: 2 };
  return out.map((d) => ({ suggestion: d.confidence === "low", ...d })).sort((a, b) => Number(a.suggestion) - Number(b.suggestion) || rank[a.severity] - rank[b.severity] || rank[a.confidence] - rank[b.confidence] || a.type.localeCompare(b.type) || (a.files[0] ?? "").localeCompare(b.files[0] ?? "")).map((d, i) => ({ id: `S${i + 1}`, ...d }) as Issue);
}

export function detectIssues(manifest: ProjectManifest, { types, limit = 20, offset = 0 }: { types?: IssueType[]; limit?: number; offset?: number } = {}) {
  const project = readProject(manifest);
  if (!project.modules.size) throw new Error("No JavaScript or TypeScript files were found to analyse.");
  const all = findIssues(project).filter((i) => !types?.length || types.includes(i.type));
  const real = all.filter((i) => !i.suggestion).length;
  const page = all.slice(offset, offset + limit).map((i) => ({ ...i, files: i.files.slice(0, 12), ...(i.files.length > 12 ? { moreFiles: i.files.length - 12 } : {}) }));
  return {
    summary: all.length ? `${real} ${real === 1 ? "thing" : "things"} to look at and ${all.length - real} ${all.length - real === 1 ? "suggestion" : "suggestions"}. Leaving them alone is an option for each one.` : "Nothing needs reorganising. The current structure is consistent, so keep it.",
    issues: page, total: all.length, ...(offset + limit < all.length ? { nextOffset: offset + limit } : {}),
    whyItWorks: all.length ? [] : analyzeStructure(manifest).strengths,
    limits: structureLimits(project), next: all.some((i) => ["misplaced-shared-component", "feature-component-in-shared", "file-naming"].includes(i.type)) ? "Call suggest_restructuring for a small plan. Nothing was changed." : "Nothing here is fixed by moving files. Nothing was changed.",
  };
}
