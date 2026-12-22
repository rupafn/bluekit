import { base, cycles, dir, importers, isCode, isGenerated, isSpecial, isStory, isStyle, isTest, readProject, stem, type Project } from "./project.ts";
import type { Architecture, Framework, ProjectManifest } from "./types.ts";

const FRAMEWORKS: Record<Framework, string> = { "next-app": "Next.js, App Router", "next-pages": "Next.js, Pages Router", "next-both": "Next.js, App Router and Pages Router", vite: "Vite", react: "React", unknown: "Not recognised" };
export const ARCHITECTURES: Record<Architecture, { name: string; what: string }> = {
  "feature-based": { name: "By feature", what: "Each feature keeps its components, hooks and logic together. Shared things live outside." },
  "layer-based": { name: "By layer", what: "Files are grouped by what they are: components, hooks, services and so on." },
  "route-colocation": { name: "By route", what: "Files sit next to the page that uses them." },
  "component-based": { name: "By component", what: "Most code is a library of components, each with its own files." },
  "package-based": { name: "By package", what: "Several packages in one repository, each with its own job." },
  hybrid: { name: "Mixed", what: "Two patterns are used together. That's fine when it's clear which goes where." },
  flat: { name: "Flat", what: "Few files and few folders. That suits a small app." },
};
const LAYERS = ["components", "hooks", "utils", "lib", "helpers", "services", "api", "types", "context", "contexts", "store", "stores", "constants", "styles", "views", "pages", "screens", "layouts"];

export type Shape = {
  /** "src", "" or a package's own folder. */
  roots: string[];
  /** Folder of each feature, such as src/features/billing. */
  features: string[];
  /** Shared component folders. */
  shared: string[];
  architecture: Architecture;
};
export const featureOf = (shape: Pick<Shape, "features">, path: string) => shape.features.find((f) => path.startsWith(`${f}/`)) ?? null;
export const ownCode = (project: Project) => [...project.modules.values()].filter((m) => !isGenerated(m.path) && !isTest(m.path) && !isStory(m.path));

export function shapeOf(project: Project): Shape {
  const code = ownCode(project).filter((m) => !/\.config\.[cm]?[jt]s$/.test(m.path));
  const roots = [...new Set(["", ...project.packages.map((p) => p.path)].map((p) => (code.some((m) => m.path.startsWith(`${p ? `${p}/` : ""}src/`)) ? `${p ? `${p}/` : ""}src` : p)))];
  const features = [...new Set(code.flatMap((m) => m.path.match(/^((?:.+\/)?(?:features|modules|domains)\/[^/]+)\//)?.[1] ?? []))].sort();
  const shared = [...new Set(roots.flatMap((r) => ["components", "shared/components", "common/components", "shared", "common", "ui"].map((d) => (r ? `${r}/${d}` : d)).filter((d) => code.some((m) => m.path.startsWith(`${d}/`)))))];
  const top = (name: string) => roots.some((r) => code.some((m) => m.path.startsWith(`${r ? `${r}/` : ""}${name}/`)));
  const layers = LAYERS.filter(top);
  const beside = code.filter((m) => /(^|\/)app\/.+\//.test(m.path) && !isSpecial(m.path) && !featureOf({ features }, m.path));
  const inComponents = code.filter((m) => /(^|\/)components\//.test(m.path)).length;
  let architecture: Architecture;
  const byRoute = beside.length >= 3 && beside.length / Math.max(1, code.length) >= 0.2;
  if (project.packages.length >= 2) architecture = "package-based";
  else if (features.length >= 2) architecture = byRoute ? "hybrid" : "feature-based";
  else if (byRoute) architecture = layers.filter((l) => !["styles", "types", "pages"].includes(l)).length >= 3 && inComponents > beside.length ? "hybrid" : "route-colocation";
  else if (inComponents / Math.max(1, code.length) > 0.7 && code.length > 8) architecture = "component-based";
  else if (layers.length >= 2 || (layers.length === 1 && code.length > 12)) architecture = "layer-based";
  else architecture = "flat";
  return { roots, features, shared, architecture };
}

export type Naming = "PascalCase" | "kebab-case" | "camelCase" | "snake_case" | "other";
export const namingOf = (name: string): Naming => (/^[A-Z][A-Za-z0-9]*$/.test(name) ? "PascalCase" : /^[a-z0-9]+$/.test(name) ? "other" : /^[a-z0-9]+(-[a-z0-9]+)+$/.test(name) ? "kebab-case" : /^[a-z][A-Za-z0-9]*$/.test(name) ? "camelCase" : /^[a-z0-9]+(_[a-z0-9]+)+$/.test(name) ? "snake_case" : "other");
/** The usual style, if at least three quarters agree. One plain word, such as button, fits several styles, so it doesn't count. */
export function usual(names: string[]): { style: Naming | null; share: number; of: number } {
  const styles = names.map(namingOf).filter((s) => s !== "other");
  const count = new Map<Naming, number>();
  for (const s of styles) count.set(s, (count.get(s) ?? 0) + 1);
  const [style, n] = [...count.entries()].sort((a, b) => b[1] - a[1])[0] ?? [null, 0];
  const share = styles.length ? n / styles.length : 0;
  return { style: styles.length >= 4 && share >= 0.75 ? style : null, share, of: styles.length };
}
export const componentFiles = (project: Project) => ownCode(project).filter((m) => m.components.length && !isSpecial(m.path) && stem(m.path) !== "index" && !/^(App|app)$/.test(stem(m.path)));

export function analyzeStructure(manifest: ProjectManifest, { detail = "concise" as "concise" | "detailed" } = {}) {
  const project = readProject(manifest);
  if (!project.modules.size) throw new Error("No JavaScript or TypeScript files were found to analyse.");
  const shape = shapeOf(project), code = ownCode(project), used = importers(project);
  const comps = componentFiles(project), names = usual(comps.map((m) => stem(m.path)));
  const edges = code.flatMap((m) => m.imports).filter((e) => !e.external && e.kind !== "style");
  const aliased = edges.filter((e) => !e.specifier.startsWith(".")).length;
  const tests = [...project.paths].filter((p) => isCode(p) && isTest(p));
  const beside = tests.filter((t) => !/(^|\/)(__tests__|tests?|e2e|cypress)\//.test(t)).length;
  const styling = new Map<string, number>();
  for (const m of code) for (const s of m.styling) styling.set(s, (styling.get(s) ?? 0) + 1);
  const loops = cycles(project);
  const folders = new Map<string, number>();
  for (const p of project.paths) if (isCode(p) || isStyle(p)) { const parts = p.split("/").slice(0, -1).slice(0, shape.roots.some((r) => r.includes("/")) ? 4 : 3).join("/") || "(top)"; folders.set(parts, (folders.get(parts) ?? 0) + 1); }
  const cross = edges.filter((e) => { const a = featureOf(shape, e.from), b = e.to && featureOf(shape, e.to); return a && b && a !== b; });
  const max = detail === "detailed" ? 40 : 12;
  const kindOf = { pages: code.filter((m) => /(^|\/)(page|index|layout)\.[jt]sx?$/.test(m.path) && isSpecial(m.path) || /(^|\/)pages\//.test(m.path)), shared: comps.filter((m) => shape.shared.some((s) => m.path.startsWith(`${s}/`))), feature: comps.filter((m) => featureOf(shape, m.path)), route: comps.filter((m) => /(^|\/)app\//.test(m.path) && !featureOf(shape, m.path)) };
  const central = [...used.entries()].filter(([p]) => project.modules.has(p)).map(([path, list]) => ({ path, usedBy: new Set(list.map((e) => e.from)).size })).sort((a, b) => b.usedBy - a.usedBy).slice(0, detail === "detailed" ? 10 : 5).filter((c) => c.usedBy > 1);

  const strengths = [
    !loops.length && code.length > 4 && "No files import each other in a circle.",
    names.style && names.share >= 0.95 && `Component files are named the same way: ${names.style}.`,
    shape.features.length >= 2 && !cross.length && "Features don't reach into each other.",
    aliased > 5 && aliased / Math.max(1, edges.length) > 0.6 && "Imports use the project's own alias, so files can move without long paths.",
    shape.architecture !== "hybrid" && shape.architecture !== "flat" && `The folders follow one pattern: ${ARCHITECTURES[shape.architecture].name.toLowerCase()}.`,
    tests.length > 3 && (beside === tests.length || beside === 0) && `Tests are kept in one consistent place: ${beside ? "next to the code" : "in their own folders"}.`,
    shape.architecture === "flat" && "It's small and simple, so it doesn't need more folders.",
  ].filter((s): s is string => Boolean(s));

  return {
    framework: { id: project.framework, name: FRAMEWORKS[project.framework], language: project.typescript ? "TypeScript" : "JavaScript", monorepo: project.packages.length > 1 },
    architecture: { id: shape.architecture, ...ARCHITECTURES[shape.architecture] },
    conventions: {
      componentFiles: names.style ?? (names.of < 4 ? "Too few files to tell" : "Mixed"), imports: aliased > edges.length / 2 ? "Alias" : aliased ? "Mostly relative, with some aliases" : "Relative",
      aliases: project.aliases.filter((a) => a.prefix).map((a) => `${a.prefix}${a.suffix === "\0exact" ? "" : "*"}`).filter((a, i, all) => all.indexOf(a) === i), tests: !tests.length ? "None found" : beside === tests.length ? "Next to the code" : beside === 0 ? "In their own folders" : "Both next to the code and in folders",
      styling: [...styling.entries()].sort((a, b) => b[1] - a[1]).map(([name, files]) => ({ name, files })), indexFiles: [...project.paths].filter((p) => /(^|\/)index\.[jt]sx?$/.test(p) && project.modules.get(p)?.imports.some((e) => e.kind === "reexport")).length,
    },
    folders: [...folders.entries()].sort((a, b) => a[0].localeCompare(b[0])).slice(0, max).map(([path, files]) => ({ path, files })),
    moreFolders: Math.max(0, folders.size - max),
    components: { total: comps.length, shared: kindOf.shared.length, inFeatures: kindOf.feature.length, nextToRoutes: kindOf.route.length, client: code.filter((m) => m.client).length, features: shape.features },
    dependencies: { files: code.length, localImports: edges.length, circles: loops.length, betweenFeatures: cross.length, mostUsed: central },
    strengths,
    concerns: [loops.length && `${loops.length} ${loops.length === 1 ? "group of files imports itself" : "groups of files import themselves"} in a circle.`, cross.length && `${cross.length} imports go from one feature into another.`, !names.style && names.of >= 4 && "Component files are named in more than one way.", shape.architecture === "hybrid" && "Two ways of organising are used together."].filter((s): s is string => Boolean(s)),
    limits: structureLimits(project),
    next: "Call detect_structure_issues for the details. Nothing was changed.",
  };
}
export function structureLimits(project: Project) {
  return [
    "Only the files' names, imports and code were read. Nothing was run.",
    ...(project.manifest.partial ? ["Some files were left out, so unused files and duplicates may be wrong."] : []),
    ...(project.unread.length ? [`${project.unread.length} ${project.unread.length === 1 ? "file" : "files"} couldn't be read: ${project.unread.slice(0, 3).map((u) => u.file).join(", ")}.`] : []),
    ...([...project.paths].some((p) => isCode(p) && !project.modules.has(p) && !project.unread.some((u) => u.file === p)) ? ["Some files came without their contents, so their imports are unknown."] : []),
    ...(project.manifest.notes ?? []),
  ];
}
export { base, dir };
