import { childNodes, isNode, parseModule, walk, type Node } from "../design/audit/parse.ts";
import type { Framework, ImportEdge, Module, ProjectManifest } from "./types.ts";

export const dir = (path: string) => path.split("/").slice(0, -1).join("/");
export const base = (path: string) => path.split("/").at(-1)!;
export const stem = (path: string) => base(path).replace(/\.(module\.)?(css|scss|less)$/, "").replace(/\.(test|spec|stories|story)(?=\.)/, "").replace(/(\.d)?\.[cm]?[jt]sx?$/, "");
export const join = (...parts: string[]) => { const out: string[] = []; for (const p of parts.join("/").split("/")) { if (p === "" || p === ".") continue; if (p === ".." && out.length && out.at(-1) !== "..") out.pop(); else out.push(p); } return out.join("/"); };
export function relative(fromDir: string, to: string) {
  const a = fromDir ? fromDir.split("/") : [], b = to.split("/");
  while (a.length && b.length > 1 && a[0] === b[0]) { a.shift(); b.shift(); }
  const path = [...a.map(() => ".."), ...b].join("/");
  return path.startsWith("..") ? path : `./${path}`;
}
export const isCode = (path: string) => /\.[cm]?[jt]sx?$/.test(path) && !/\.d\.ts$/.test(path);
export const isStyle = (path: string) => /\.(css|scss|sass|less)$/.test(path);
export const isTest = (path: string) => /\.(test|spec)\.[cm]?[jt]sx?$/.test(path) || /(^|\/)(__tests__|tests?|e2e|cypress)\//.test(path);
export const isStory = (path: string) => /\.(stories|story)\.[cm]?[jt]sx?$/.test(path);
export const isGenerated = (path: string) => /(^|\/)(generated|__generated__|\.next|dist|build|out|coverage|storybook-static)\//.test(path) || /\.(gen|generated)\.[jt]sx?$/.test(path) || base(path) === "next-env.d.ts";
/** Files a framework or tool finds by name. Moving them would break something. */
export const isSpecial = (path: string) =>
  /^(page|layout|template|loading|error|global-error|not-found|forbidden|unauthorized|default|route|icon|apple-icon|opengraph-image|twitter-image|sitemap|robots|manifest)\.[cm]?[jt]sx?$/.test(base(path)) && /(^|\/)app\//.test(path)
  || /(^|\/)(src\/)?pages\//.test(path) && !/(^|\/)(components|features)\//.test(path)
  || /^(middleware|proxy|instrumentation|instrumentation-client|mdx-components)\.[jt]sx?$/.test(base(path))
  || /\.config\.[cm]?[jt]s$/.test(base(path)) || /^(main|index)\.[jt]sx?$/.test(base(path)) && /^(.+\/)?(src\/)?(main|index)\.[jt]sx?$/.test(path) && !/\/(components|features|lib|utils|hooks)\//.test(path)
  || /\.d\.ts$/.test(path);

/** A short fingerprint of some text. It's for noticing changes, not for security. */
export function hash(text: string) {
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) { const c = text.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}

/** Reads JSON that may have comments and trailing commas, as tsconfig files do. */
export function readJson(text: string | undefined): any {
  if (!text) return null;
  let out = "", i = 0;
  while (i < text.length) {
    const c = text[i], next = text[i + 1];
    if (c === '"') { const start = i++; while (i < text.length && text[i] !== '"') i += text[i] === "\\" ? 2 : 1; out += text.slice(start, ++i); }
    else if (c === "/" && next === "/") while (i < text.length && text[i] !== "\n") i++;
    else if (c === "/" && next === "*") { i = text.indexOf("*/", i + 2); if (i < 0) break; i += 2; }
    else { out += c; i++; }
  }
  try { return JSON.parse(out.replace(/,(\s*[}\]])/g, "$1")); } catch { return null; }
}

/** The shape of some code, without its names' positions or its formatting. */
function shape(node: Node): string {
  if (node.type === "StringLiteral" || node.type === "NumericLiteral") return `${node.type}:${node.value}`;
  if (node.type === "Identifier" || node.type === "JSXIdentifier") return node.name;
  if (node.type === "JSXText") return node.value.trim();
  if (node.type === "TemplateElement") return node.value.raw;
  return `${node.type}${node.operator ?? ""}(${childNodes(node).map(shape).join(",")})`;
}
const sizeOf = (node: Node) => { let n = 0; walk(node, () => { n++; }); return n; };
const linesOf = (node: Node) => (node.loc as any).end.line - node.loc.start.line + 1;

export type Project = {
  manifest: ProjectManifest;
  paths: Set<string>;
  modules: Map<string, Module>;
  packageJson: any;
  /** Folder of each workspace package, and its name. */
  packages: { path: string; name: string; json: any }[];
  aliases: Alias[];
  framework: Framework;
  typescript: boolean;
  unread: { file: string; reason: string }[];
};
export type Alias = { prefix: string; suffix: string; targets: string[]; scope: string };

export function readProject(manifest: ProjectManifest): Project {
  const files = manifest.files.map((f) => ({ ...f, path: join(f.path) })).filter((f) => f.path && !f.path.startsWith(".."));
  const paths = new Set(files.map((f) => f.path));
  const content = new Map(files.map((f) => [f.path, f.content]));
  const packageJson = readJson(content.get("package.json"));
  const packages = [...paths].filter((p) => base(p) === "package.json" && p !== "package.json").map((p) => ({ path: dir(p), json: readJson(content.get(p)) })).filter((p) => p.json).map((p) => ({ ...p, name: String(p.json.name ?? p.path) }));

  const aliases: Alias[] = [];
  for (const path of [...paths].filter((p) => /^(tsconfig|jsconfig)(\.\w+)?\.json$/.test(base(p)))) {
    let config = readJson(content.get(path)), at = path;
    for (let i = 0; config && !config.compilerOptions?.paths && typeof config.extends === "string" && config.extends.startsWith(".") && i < 5; i++) {
      const up = join(dir(at), config.extends.endsWith(".json") ? config.extends : `${config.extends}.json`);
      const parent = readJson(content.get(up));
      if (!parent) break;
      config = { ...parent, compilerOptions: { ...parent.compilerOptions, ...config.compilerOptions } }; at = up;
    }
    const options = config?.compilerOptions;
    if (!options) continue;
    const root = join(dir(at), options.baseUrl ?? ".");
    for (const [pattern, targets] of Object.entries(options.paths ?? {}) as [string, string[]][]) {
      const [prefix, suffix = ""] = pattern.split("*");
      if (Array.isArray(targets)) aliases.push({ prefix, suffix: pattern.includes("*") ? suffix : "\0exact", targets: targets.map((t) => join(root, t.replace("*", "\u0001"))), scope: dir(path) });
    }
    if (options.baseUrl) aliases.push({ prefix: "", suffix: "", targets: [join(root, "\u0001")], scope: dir(path) });
  }
  // Vite aliases, when they're written plainly.
  for (const path of [...paths].filter((p) => /^vite\.config\.[cm]?[jt]s$/.test(base(p)))) for (const m of (content.get(path) ?? "").matchAll(/["'](@[\w-]*|~)["']\s*:\s*[^}\n]*?["'](?:\.\/|\/)?([\w./-]+)["']/g))
    if (!aliases.some((a) => a.prefix === `${m[1]}/`)) aliases.push({ prefix: `${m[1]}/`, suffix: "", targets: [join(dir(path), m[2], "\u0001")], scope: dir(path) });

  const deps = { ...packageJson?.dependencies, ...packageJson?.devDependencies };
  for (const p of packages) Object.assign(deps, p.json.dependencies, p.json.devDependencies);
  const has = (test: RegExp) => [...paths].some((p) => test.test(p));
  const app = has(/(^|\/)app\/(.+\/)?(page|layout|route)\.[jt]sx?$/), pages = has(/(^|\/)pages\/(.+\/)?[\w[\].-]+\.[jt]sx?$/);
  const framework: Framework = deps.next ? (app && pages ? "next-both" : pages ? "next-pages" : app ? "next-app" : "react") : deps.vite || has(/(^|\/)vite\.config\./) ? "vite" : deps.react ? "react" : "unknown";

  const project: Project = { manifest, paths, modules: new Map(), packageJson, packages, aliases, framework, typescript: has(/(^|\/)tsconfig(\.\w+)?\.json$/) || has(/\.tsx?$/), unread: [] };
  for (const file of files) {
    if (!isCode(file.path) || file.content === undefined) continue;
    try { project.modules.set(file.path, readModule(file.path, file.content, project)); }
    catch (error) { project.unread.push({ file: file.path, reason: (error as Error).message.split("\n")[0] }); }
  }
  return project;
}

const EXTENSIONS = [".tsx", ".ts", ".jsx", ".js", ".mjs", ".cjs", ".mts", ".cts", ".json", ".css", ".scss"];
/** Finds the file an import points to, the way bundlers do. */
export function find(paths: Set<string>, target: string): string | null {
  if (paths.has(target)) return target;
  for (const e of EXTENSIONS) if (paths.has(target + e)) return target + e;
  // In TypeScript, ./a.js can mean ./a.ts.
  const plain = target.replace(/\.[cm]?jsx?$/, "");
  if (plain !== target) for (const e of [".ts", ".tsx", ".mts"]) if (paths.has(plain + e)) return plain + e;
  for (const e of EXTENSIONS) if (paths.has(join(target, `index${e}`))) return join(target, `index${e}`);
  return null;
}
export function resolve(project: Pick<Project, "paths" | "aliases" | "packages">, from: string, specifier: string): { to: string | null; external: boolean; alias?: Alias } {
  const clean = specifier.replace(/[?#].*$/, "");
  if (clean.startsWith(".")) return { to: find(project.paths, join(dir(from), clean)), external: false };
  const near = project.aliases.filter((a) => !a.scope || from.startsWith(`${a.scope}/`)).sort((a, b) => b.scope.length - a.scope.length || b.prefix.length - a.prefix.length);
  for (const alias of near) {
    if (alias.suffix === "\0exact") { if (clean !== alias.prefix) continue; for (const t of alias.targets) { const to = find(project.paths, t); if (to) return { to, external: false, alias }; } continue; }
    if (!clean.startsWith(alias.prefix) || !clean.endsWith(alias.suffix)) continue;
    const rest = clean.slice(alias.prefix.length, clean.length - alias.suffix.length || undefined);
    for (const t of alias.targets) { const to = find(project.paths, join(t.replace("\u0001", rest))); if (to) return { to, external: false, alias }; }
    // An alias such as @/ is never a package.
    if (/^(@|~|#)?\/$|^[@~#]\/|^[~#]/.test(alias.prefix) || alias.prefix.endsWith("/") && alias.prefix.length > 1 && !alias.prefix.startsWith("@")) return { to: null, external: false, alias };
  }
  for (const p of project.packages) if (clean === p.name || clean.startsWith(`${p.name}/`)) {
    const inner = clean.slice(p.name.length + 1);
    const main = inner || [p.json.source, p.json.module, p.json.main, "src/index", "index"].find((m) => typeof m === "string" && find(project.paths, join(p.path, m)));
    return { to: main ? find(project.paths, join(p.path, main)) ?? find(project.paths, join(p.path, "src", main)) : null, external: false };
  }
  return { to: null, external: true };
}

const DATA = /^(fetch|axios|useQuery|useMutation|useSWR|useInfiniteQuery)$/;
function readModule(path: string, source: string, project: Project): Module {
  const ast = parseModule(path, source);
  const m: Module = { path, lines: source.split("\n").length, imports: [], exports: [], components: [], functions: [], types: [], hooks: 0, dataCalls: 0, jsx: 0, client: false, server: false, styling: [] };
  const styling = new Set<string>();
  const add = (literal: Node, kind: ImportEdge["kind"], names: string[] = []) => {
    const specifier: string = literal.value;
    const { to, external } = resolve(project, path, specifier);
    if (isStyle(specifier)) { kind = "style"; if (/\.module\./.test(specifier)) styling.add("CSS modules"); else styling.add("Plain CSS"); }
    if (/^(styled-components|@emotion\/)/.test(specifier)) styling.add("CSS in JavaScript");
    m.imports.push({ from: path, specifier, to, kind, names, line: literal.loc.start.line, start: literal.start, end: literal.end, external });
  };
  const directives = ((ast.directives ?? []) as Node[]).map((d) => d.value.value);
  m.client = directives.includes("use client"); m.server = directives.includes("use server");

  const declare = (name: string, body: Node) => {
    const jsx = (() => { let found = false; walk(body, (n) => { if (n.type === "JSXElement" || n.type === "JSXFragment") found = true; return !found; }); return found; })();
    const code = hash(shape(body.body ?? body));
    if (/^[A-Z]/.test(name) && jsx) m.components.push({ name, lines: linesOf(body), hash: code });
    else m.functions.push({ name, hash: code + (body.params ? hash(body.params.map(shape).join()) : ""), size: sizeOf(body) });
  };
  for (const statement of ast.body as Node[]) {
    const d: Node | null = statement.type === "ExportNamedDeclaration" || statement.type === "ExportDefaultDeclaration" ? statement.declaration : statement;
    if (statement.type === "ImportDeclaration") add(statement.source, statement.importKind === "type" || (statement.specifiers.length > 0 && statement.specifiers.every((s: Node) => s.importKind === "type")) ? "type" : "static", statement.specifiers.map((s: Node) => (s.type === "ImportDefaultSpecifier" ? "default" : s.type === "ImportNamespaceSpecifier" ? "*" : s.imported.name ?? s.imported.value)));
    if ((statement.type === "ExportNamedDeclaration" || statement.type === "ExportAllDeclaration") && statement.source) {
      const names = statement.type === "ExportAllDeclaration" ? ["*"] : statement.specifiers.map((s: Node) => s.exported?.name ?? s.exported?.value ?? "*");
      add(statement.source, statement.exportKind === "type" ? "type" : "reexport", names); m.exports.push(...names);
    } else if (statement.type === "ExportNamedDeclaration") {
      for (const s of statement.specifiers as Node[]) m.exports.push(s.exported.name ?? s.exported.value);
      if (d?.id?.name) m.exports.push(d.id.name);
      if (d?.type === "VariableDeclaration") for (const v of d.declarations) if (v.id.name) m.exports.push(v.id.name);
    } else if (statement.type === "ExportDefaultDeclaration") m.exports.push("default");
    if (!d) continue;
    if (d.type === "FunctionDeclaration") declare(d.id?.name ?? (stem(path).match(/^[A-Z]/) ? stem(path) : "Default"), d);
    if (d.type === "VariableDeclaration") for (const v of d.declarations as Node[]) {
      const init = v.init?.type === "CallExpression" ? v.init.arguments[0] : v.init;
      if (v.id.type === "Identifier" && isNode(init) && /^(ArrowFunctionExpression|FunctionExpression)$/.test(init.type)) declare(v.id.name, init);
    }
    if (d.type === "TSTypeAliasDeclaration" || d.type === "TSInterfaceDeclaration") m.types.push({ name: d.id.name, hash: hash(shape(d.typeAnnotation ?? d.body)), size: (d.typeAnnotation?.members ?? d.body?.body ?? []).length });
  }
  walk(ast, (n) => {
    if (n.type === "JSXElement") m.jsx++;
    if (n.type === "ImportExpression" && n.source?.type === "StringLiteral") add(n.source, "dynamic");
    if (n.type === "CallExpression") {
      const name: string = n.callee.name ?? n.callee.property?.name ?? "";
      if (n.callee.type === "Import" && n.arguments[0]?.type === "StringLiteral") add(n.arguments[0], "dynamic");
      if (n.callee.name === "require" && n.arguments[0]?.type === "StringLiteral") add(n.arguments[0], "static");
      if (/^(mock|unmock|doMock)$/.test(name) && /^(jest|vi)$/.test(n.callee.object?.name ?? "") && n.arguments[0]?.type === "StringLiteral") add(n.arguments[0], "dynamic");
      if (/^use[A-Z]/.test(name)) m.hooks++;
      if (DATA.test(n.callee.name ?? "") || /^(axios|prisma|db|supabase)$/.test(n.callee.object?.name ?? "")) m.dataCalls++;
      if (n.callee.object?.name === "styled") styling.add("CSS in JavaScript");
    }
    if (n.type === "TaggedTemplateExpression" && (n.tag.object?.name === "styled" || n.tag.name === "css")) styling.add("CSS in JavaScript");
    if (n.type === "JSXAttribute" && n.name.name === "className" && n.value?.type === "StringLiteral" && /(^|\s)(flex|grid|p[xy]?-\d|m[xytb]?-\d|text-(sm|lg|xl|gray)|rounded(-\w+)?|gap-\d)(\s|$)/.test(n.value.value)) styling.add("Tailwind");
    if (n.type === "JSXAttribute" && n.name.name === "style" && n.value?.expression?.type === "ObjectExpression") styling.add("Inline styles");
  });
  m.styling = [...styling];
  return m;
}

/** Who imports each file. */
export function importers(project: Project): Map<string, ImportEdge[]> {
  const out = new Map<string, ImportEdge[]>();
  for (const m of project.modules.values()) for (const e of m.imports) if (e.to) out.set(e.to, [...(out.get(e.to) ?? []), e]);
  return out;
}
/** Groups of files that import each other in a circle. Type imports don't count, because they're gone when the code runs. */
export function cycles(project: Project): string[][] {
  const index = new Map<string, number>(), low = new Map<string, number>(), stack: string[] = [], on = new Set<string>(), out: string[][] = [];
  let n = 0;
  const next = (p: string) => [...new Set((project.modules.get(p)?.imports ?? []).filter((e) => e.to && e.kind !== "type" && e.kind !== "style" && e.kind !== "dynamic" && project.modules.has(e.to)).map((e) => e.to!))];
  for (const start of project.modules.keys()) {
    if (index.has(start)) continue;
    // Written without recursion, so a very long chain can't overflow.
    const work: { at: string; edges: string[]; i: number }[] = [];
    const open = (p: string) => { index.set(p, n); low.set(p, n++); stack.push(p); on.add(p); work.push({ at: p, edges: next(p), i: 0 }); };
    open(start);
    while (work.length) {
      const top = work.at(-1)!;
      if (top.i < top.edges.length) {
        const to = top.edges[top.i++];
        if (!index.has(to)) open(to); else if (on.has(to)) low.set(top.at, Math.min(low.get(top.at)!, index.get(to)!));
        continue;
      }
      work.pop();
      if (work.length) low.set(work.at(-1)!.at, Math.min(low.get(work.at(-1)!.at)!, low.get(top.at)!));
      if (low.get(top.at) === index.get(top.at)) {
        const group: string[] = []; let p: string;
        do { p = stack.pop()!; on.delete(p); group.push(p); } while (p !== top.at);
        if (group.length > 1 || next(top.at).includes(top.at)) out.push(group.sort());
      }
    }
  }
  return out;
}
/** Entry files of packages. Other projects may import them, so they stay where they are. */
export function publicFiles(project: Project): Set<string> {
  const out = new Set<string>();
  for (const p of [{ path: "", json: project.packageJson }, ...project.packages]) {
    if (!p.json) continue;
    const add = (v: unknown) => { if (typeof v === "string") { const f = find(project.paths, join(p.path, v)); if (f) out.add(f); } else if (v && typeof v === "object") Object.values(v).forEach(add); };
    [p.json.main, p.json.module, p.json.types, p.json.source, p.json.bin, p.json.exports].forEach(add);
  }
  return out;
}
