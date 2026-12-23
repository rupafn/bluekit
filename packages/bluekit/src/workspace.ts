import { lstatSync, readdirSync, readFileSync, realpathSync } from "node:fs";
import { homedir } from "node:os";
import { basename, delimiter, isAbsolute, join, parse, relative, resolve, sep } from "node:path";
import type { ProjectFile, ProjectManifest } from "./intelligence/architecture/types.ts";

/** The only part of the analysis that touches the disk. It lists and reads. It never writes, and it never runs anything. */
export type WorkspaceOptions = { roots: string[]; maxFiles: number; maxFileSize: number; maxTotal: number };

const number = (value: string | undefined, fallback: number) => (Number(value) > 0 ? Number(value) : fallback);
export function workspaceOptions(env: Record<string, string | undefined> = process.env, cwd = process.cwd()): WorkspaceOptions {
  return { roots: env.BLUEKIT_ROOTS ? env.BLUEKIT_ROOTS.split(delimiter).filter(Boolean).map((r) => resolve(cwd, r)) : [cwd], maxFiles: number(env.BLUEKIT_MAX_FILES, 4000), maxFileSize: number(env.BLUEKIT_MAX_FILE_KB, 300) * 1024, maxTotal: 40 * 1024 * 1024 };
}

const SKIP = new Set(["node_modules", "bower_components", "dist", "build", "out", "coverage", "storybook-static", "vendor", "__generated__", "tmp", "temp"]);
/** These are never read, and their names aren't passed on either. */
export const isSecret = (name: string) => /^\.env(\..*)?$|^\.(npmrc|netrc|pypirc|git-credentials|htpasswd)$|^id_(rsa|dsa|ecdsa|ed25519)|\.(pem|key|p12|pfx|keystore|jks|kdbx|crt|cer)$|^(credentials?|secrets?)(\.\w+)*$|(^|[-_.])(secret|credential)s?\.(json|ya?ml|toml|txt)$|service[-_]?account.*\.json$/i.test(name);
/** The only files whose contents are read. The rest are known by name. */
const isUseful = (name: string) => /\.([cm]?[jt]sx?|css|scss|less)$/.test(name) || /^(package|tsconfig(\.[\w-]+)?|jsconfig)\.json$/.test(name);

const inside = (parent: string, child: string) => { const r = relative(parent, child); return r === "" || (!r.startsWith(`..${sep}`) && r !== ".." && !isAbsolute(r)); };

/** Turns what was asked for into a real folder or file that we're allowed to read. */
export function allowed(options: WorkspaceOptions, wanted = "."): { path: string; root: string } {
  const roots = options.roots.flatMap((r) => { try { return [realpathSync(r)]; } catch { return []; } });
  if (!roots.length) throw new Error("The project folder doesn't exist. Set BLUEKIT_ROOTS to a folder that does.");
  for (const root of roots) if (root === parse(root).root || root === safeReal(homedir())) throw new Error("BlueKit won't read a whole disk or home folder. Start it in a project folder, or set BLUEKIT_ROOTS.");
  let real: string;
  // realpath follows links, so a link can't lead outside.
  try { real = realpathSync(isAbsolute(wanted) ? wanted : join(roots[0], wanted)); } catch { throw new Error(`There's nothing at ${wanted}.`); }
  const root = roots.find((r) => inside(r, real));
  if (!root) throw new Error(`${wanted} is outside the folders BlueKit may read. Allowed: ${options.roots.join(", ")}. Set BLUEKIT_ROOTS to change that.`);
  if (relative(root, real).split(sep).some((part) => isSecret(part) || part === "node_modules" || part === ".git")) throw new Error(`BlueKit doesn't read ${wanted}.`);
  return { path: real, root };
}
const safeReal = (p: string) => { try { return realpathSync(p); } catch { return p; } };

type Ignore = { at: string; test: RegExp; not: boolean; folder: boolean };
function ignoreRules(text: string, at: string): Ignore[] {
  return text.split(/\r?\n/).map((l) => l.replace(/\s+$/, "")).filter((l) => l && !l.startsWith("#")).map((line) => {
    const not = line.startsWith("!"); if (not) line = line.slice(1);
    const folder = line.endsWith("/"); if (folder) line = line.slice(0, -1);
    const fixed = line.includes("/"); if (line.startsWith("/")) line = line.slice(1);
    const body = line.replace(/[.+^${}()|\\]/g, "\\$&").replace(/\*\*\/|\/\*\*|\*|\?/g, (m) => (m === "**/" ? "(?:.*/)?" : m === "/**" ? "/.*" : m === "*" ? "[^/]*" : "[^/]"));
    return { at, not, folder, test: new RegExp(`^${fixed ? "" : "(?:.*/)?"}${body}$`) };
  });
}
const ignored = (rules: Ignore[], path: string, folder: boolean) => { let hit = false; for (const r of rules) { const local = r.at ? (path.startsWith(`${r.at}/`) ? path.slice(r.at.length + 1) : null) : path; if (local !== null && (folder || !r.folder) && r.test.test(local)) hit = !r.not; } return hit; };

/** Lists a project and reads its code. Skips links, secrets, ignored files and anything made by a build. */
export function readWorkspace(options: WorkspaceOptions, wanted?: string): ProjectManifest & { root: string } {
  const { path: top } = allowed(options, wanted);
  const files: ProjectFile[] = [], notes: string[] = [];
  let total = 0, large = 0, partial = false;
  const visit = (folder: string, local: string, rules: Ignore[]) => {
    if (partial) return;
    const entries = readdirSync(folder, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
    for (const name of [".gitignore", ".bluekitignore"]) if (entries.some((e) => e.name === name && e.isFile())) rules = [...rules, ...ignoreRules(readFileSync(join(folder, name), "utf8"), local)];
    for (const entry of entries) {
      const path = local ? `${local}/${entry.name}` : entry.name, full = join(folder, entry.name);
      if (entry.isSymbolicLink() || isSecret(entry.name)) continue;
      if (entry.isDirectory()) { if (!entry.name.startsWith(".") && !SKIP.has(entry.name) && !ignored(rules, path, true)) visit(full, path, rules); continue; }
      if (!entry.isFile() || entry.name.startsWith(".") || ignored(rules, path, false)) continue;
      if (files.length >= options.maxFiles || total > options.maxTotal) { partial = true; return; }
      if (!isUseful(entry.name)) { files.push({ path }); continue; }
      const size = lstatSync(full).size;
      if (size > options.maxFileSize || /\.min\.(js|css)$/.test(entry.name)) { large++; files.push({ path }); continue; }
      total += size;
      files.push({ path, content: readFileSync(full, "utf8") });
    }
  };
  visit(top, "", []);
  if (partial) notes.push(`The project is larger than the limit of ${options.maxFiles} files, so only part of it was read. Choose a smaller folder, or set BLUEKIT_MAX_FILES.`);
  if (large) notes.push(`${large} ${large === 1 ? "file was" : "files were"} too large to read.`);
  return { files, partial, notes, root: basename(top) };
}

const NATIVE = /from ["'](react-native|expo[-/\w]*)["']|require\(["']react-native["']\)/;
const ENDS = ["", ".ts", ".tsx", ".js", ".jsx", ".json", "/index.ts", "/index.tsx", "/index.js"];
/** "../ui/colors" or "@/ui/colors", as a path in the project. */
function resolveImport(from: string, spec: string, files: Map<string, string>): string | null {
  if (spec.startsWith(".")) { const base = join("/", from, "..", spec).split(sep).join("/").slice(1); return ENDS.map((e) => base + e).find((p) => files.has(p)) ?? null; }
  const rest = spec.match(/^[@~]\/(.+)$/)?.[1];
  if (!rest) return null;
  for (const path of files.keys()) if (ENDS.some((e) => path === rest + e || path.endsWith(`/${rest}${e}`))) return path;
  return null;
}

/** Reads the code files to audit, and the project's stylesheets so that tokens are known. */
export function readForAudit(options: WorkspaceOptions, paths: string[], max: number): { files: { path: string; content: string; lookup?: boolean }[]; skipped: number } {
  const chosen = new Map<string, string>();
  let skipped = 0;
  const roots = new Set<string>();
  for (const wanted of paths) {
    const { path, root } = allowed(options, wanted);
    roots.add(root);
    const local = relative(root, path).split(sep).join("/");
    if (lstatSync(path).isDirectory()) {
      const prefix = local ? `${local}/` : "";
      for (const f of readWorkspace(options, path).files) if (f.content !== undefined && (/\.[jt]sx$/.test(f.path) || (/\.js$/.test(f.path) && NATIVE.test(f.content) && /<[A-Z]/.test(f.content))) && !/\.(test|spec|stories)\./.test(f.path)) { if (chosen.size < max) chosen.set(prefix + f.path, f.content); else skipped++; }
    } else {
      if (!/\.([cm]?[jt]sx?|css|scss)$/.test(path)) throw new Error(`${wanted} isn't a React or CSS file.`);
      if (lstatSync(path).size > options.maxFileSize) throw new Error(`${wanted} is too large to check.`);
      chosen.set(local, readFileSync(path, "utf8"));
    }
  }
  const lookup = new Map<string, string>();
  if ([...chosen.values()].some((c) => NATIVE.test(c))) for (const root of roots) {
    // Themes and shared styles of a React Native app are in code, so follow the imports to find them.
    const all = new Map(readWorkspace(options, root).files.flatMap((f) => (f.content !== undefined && /\.([cm]?[jt]sx?|json)$/.test(f.path) ? [[f.path, f.content] as const] : [])));
    let edge = [...chosen].filter(([, c]) => NATIVE.test(c));
    for (let depth = 0; depth < 3 && edge.length; depth++) {
      const next: [string, string][] = [];
      for (const [path, content] of edge) for (const [, spec] of content.matchAll(/(?:from|require\()\s*["']([^"']+)["']/g)) {
        const hit = resolveImport(path, spec, all);
        if (hit && !chosen.has(hit) && !lookup.has(hit) && chosen.size + lookup.size < 58) { lookup.set(hit, all.get(hit)!); next.push([hit, all.get(hit)!]); }
      }
      edge = next;
    }
  }
  for (const root of roots) {
    let styles = 0;
    for (const f of readWorkspace(options, root).files) if (f.content !== undefined && /\.(css|scss)$/.test(f.path) && /--[\w-]+\s*:/.test(f.content) && !chosen.has(f.path) && styles++ < 15) chosen.set(f.path, f.content);
  }
  return { files: [...[...chosen].map(([path, content]) => ({ path, content })), ...[...lookup].map(([path, content]) => ({ path, content, lookup: true }))], skipped };
}
